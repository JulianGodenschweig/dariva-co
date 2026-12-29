// Cross-browser smoke coverage for the public site and portal entry flows.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { chromium, webkit } from "playwright";

const root = resolve("out");
const screenshots = resolve("artifacts/screenshots", process.env.SCREENSHOT_SET || "default");
await mkdir(screenshots, { recursive: true });
const baseURL = (process.env.DARIVA_BASE_URL || "http://127.0.0.1:4173/dariva-co").replace(/\/+$/, "");
const seenTitles = new Map();
const routes = [
  "/", "/about/", "/assessment/", "/business/", "/community-counsellor/",
  "/apply/", "/book/", "/contact/", "/impact/", "/news/", "/opportunities/",
  "/partner/", "/portal/", "/programmes/", "/resources/",
  "/programmes/personal-growth/", "/programmes/basic-counselling/",
  "/programmes/leadership-development/", "/review/",
];
const viewports = [
  { width: 320, height: 640 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/dariva-co") pathname = "/";
    else if (pathname.startsWith("/dariva-co/")) pathname = pathname.slice("/dariva-co".length);
    let file = resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    try {
      const info = await stat(file);
      if (info.isDirectory()) file = resolve(file, "index.html");
    } catch {
      if (!file.split("/").at(-1).includes(".")) file = resolve(file, "index.html");
    }
    const body = await readFile(file);
    const type = file.endsWith(".html") ? "text/html; charset=utf-8"
      : file.endsWith(".css") ? "text/css; charset=utf-8"
      : file.endsWith(".js") ? "text/javascript; charset=utf-8"
      : file.endsWith(".json") ? "application/json"
      : file.endsWith(".svg") ? "image/svg+xml"
      : file.endsWith(".png") ? "image/png"
      : file.endsWith(".jpg") || file.endsWith(".jpeg") ? "image/jpeg"
      : file.endsWith(".webp") ? "image/webp"
      : file.endsWith(".woff2") ? "font/woff2"
      : file.endsWith(".woff") ? "font/woff"
      : file.endsWith(".ico") ? "image/x-icon"
      : "application/octet-stream";
    res.writeHead(200, { "content-type": type });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
});


await new Promise((done) => server.listen(4173, "127.0.0.1", done));
let previewReady = false;
for (let attempt = 0; attempt < 30; attempt++) {
  try {
    const response = await fetch(`${baseURL}/`);
    if (response.ok) { previewReady = true; break; }
  } catch {}
  await new Promise(resolve => setTimeout(resolve, 5000));
}
assert.ok(previewReady, `Dariva test target did not become available: ${baseURL}`);
for (const path of ["/robots.txt", "/sitemap.xml"]) {
  const response = await fetch(`${baseURL}${path}`);
  assert.equal(response.status, 200, `${path} must be available`);
}

const engines = [
  { name: "Chromium", type: chromium, sizes: viewports },
  { name: "WebKit (Safari engine)", type: webkit, sizes: viewports.filter(v => v.width <= 768) },
];

let checks = 0;
try {
  for (const engine of engines) {
    const engineName = engine.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    const browser = await engine.type.launch({ headless: true });
    try {
      for (const viewport of engine.sizes) {
        const context = await browser.newContext({ viewport, reducedMotion: "no-preference" });
        const page = await context.newPage();
        const pageErrors = [];
        page.on("pageerror", error => pageErrors.push(error.message));
        page.on("console", message => { if (message.type() === "error" && !message.text().includes("app.netlify.com/cdp")) pageErrors.push(message.text()); });
        page.on("requestfailed", request => { if (!request.url().includes("app.netlify.com/cdp")) pageErrors.push(`${request.url()}: ${request.failure()?.errorText ?? "request failed"}`); });
        page.on("response", response => {
          const url = response.url();
          if (url.startsWith(baseURL) && response.status() >= 400) pageErrors.push(`${response.status()} ${url}`);
        });

        for (const route of routes) {
          const response = await page.goto(`${baseURL}${route}`, { waitUntil: "networkidle" });
          assert.equal(response?.status(), 200, `${engine.name} ${viewport.width}px ${route}: route did not load`);
          await page.locator("main").first().waitFor();
          const result = await page.evaluate(() => {
            const root = document.documentElement;
            const candidates = [...document.querySelectorAll("main h1, main h2, main h3, main p, main button, main a, main label, main input, main select, main textarea, header nav > a, header nav > ul, header nav > div, header nav li, header button, footer h2, footer p, footer a, footer button")];
            const groups = new Map();
            for (const el of candidates) {
              const style = getComputedStyle(el);
              const rect = el.getBoundingClientRect();
              if (rect.width < 1 || rect.height < 1 || style.display === "none" || style.visibility === "hidden") continue;
              if (["absolute", "fixed", "sticky"].includes(style.position)) continue;
              if (style.display === "inline" || style.display === "contents") continue;
              const parent = el.parentElement;
              if (!parent) continue;
              if (!groups.has(parent)) groups.set(parent, []);
              groups.get(parent).push({ tag: el.tagName, text: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 70), rect });
            }
            const overlaps = [];
            for (const siblings of groups.values()) {
              for (let i = 0; i < siblings.length; i++) {
                for (let j = i + 1; j < siblings.length; j++) {
                  const a = siblings[i].rect, b = siblings[j].rect;
                  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                  if (width > 2 && height > 2) overlaps.push({ first: siblings[i].tag + ": " + siblings[i].text, second: siblings[j].tag + ": " + siblings[j].text });
                }
              }
            }
            return {
              width: window.innerWidth,
              documentWidth: root.scrollWidth,
              navFitsContent: (() => { const nav = document.querySelector("header nav"); if (!nav) return true; const box = nav.getBoundingClientRect(); const style = getComputedStyle(nav); const left = box.left + parseFloat(style.paddingLeft); const right = box.right - parseFloat(style.paddingRight); return [...nav.children].every(child => { const rect = child.getBoundingClientRect(); return rect.width === 0 || (rect.left >= left - 1 && rect.right <= right + 1); }); })(),
              hasMainText: (document.querySelector("main")?.innerText || "").trim().length > 0,
              brokenImages: [...document.images].filter(image => image.complete && image.naturalWidth === 0).map(image => image.currentSrc || image.src),
              footerHasCurrentYear: !document.querySelector("footer") || document.querySelector("footer").innerText.includes(String(new Date().getFullYear())),
              heroImageCoversStage: (() => { const stage = document.querySelector('main section[aria-label="Introduction"] .sticky'); const image = stage?.querySelector("img"); return !stage || Boolean(image && image.getBoundingClientRect().height >= stage.getBoundingClientRect().height - 2); })(),
              overlaps,
            };
          });
          const routeName = route.replace(/^\/+|\/+$/g, "").replaceAll("/", "-") || "home";
          await page.screenshot({
            path: resolve(screenshots, `${engineName}-${viewport.width}-${routeName}.png`),
            fullPage: true,
          });
          const metadata = await page.evaluate(() => ({
            title: document.title,
            description: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
            canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
          }));
          assert.ok(metadata.title.trim().length > 0, `Missing title on ${route}`);
          assert.ok(metadata.description.trim().length > 10, `Missing description on ${route}`);
          assert.ok(metadata.canonical, `Missing canonical URL on ${route}`);
          assert.equal(new URL(metadata.canonical).origin, "https://dariva.co", `Canonical host must match the Dariva primary domain on ${route}`);
          const canonicalPath = new URL(metadata.canonical).pathname.replace(/\/+$/, "") || "/";
          const expectedPath = route.replace(/\/+$/, "") || "/";
          assert.equal(canonicalPath, expectedPath, `Wrong canonical URL on ${route}`);
          const duplicateRoute = seenTitles.get(metadata.title);
          assert.ok(!duplicateRoute || duplicateRoute === route, `Duplicate page title: ${metadata.title}`);
          seenTitles.set(metadata.title, route);
          assert.ok(result.hasMainText, `${engine.name} ${viewport.width}px ${route}: empty main content`);
          assert.deepEqual(result.brokenImages, [], `${engine.name} ${viewport.width}px ${route}: broken images: ${result.brokenImages.join(", ")}`);
          assert.ok(result.footerHasCurrentYear, `${engine.name} ${viewport.width}px ${route}: footer year is not current`);
          assert.ok(result.heroImageCoversStage, `${engine.name} ${viewport.width}px ${route}: hero image does not fill its viewport stage`);
          assert.ok(result.documentWidth <= result.width + 1, `${engine.name} ${viewport.width}px ${route}: horizontal overflow ${result.documentWidth}px > ${result.width}px`);
          assert.ok(result.navFitsContent, `${engine.name} ${viewport.width}px ${route}: navigation items exceed the header content width`);
          assert.equal(result.overlaps.length, 0, `${engine.name} ${viewport.width}px ${route}: text/control overlap: ${JSON.stringify(result.overlaps)}`);
          assert.deepEqual(pageErrors, [], `${engine.name} ${viewport.width}px ${route}: browser errors: ${pageErrors.join("; ")}`);
          const internalLinks = await page.locator("a[href]").evaluateAll(anchors =>
            [...new Set(anchors.map(anchor => {
              const url = new URL(anchor.href, location.href);
              return url.origin === location.origin ? url.href : null;
            }).filter(Boolean))]
          );
          for (const href of internalLinks) {
            const response = await page.request.get(href);
            assert.equal(response.status(), 200, `${engine.name} ${viewport.width}px ${route}: broken internal link ${href}`);
          }
          checks++;
        }

        await page.goto(`${baseURL}/portal/`, { waitUntil: "networkidle" });
        await page.screenshot({ path: resolve(screenshots, `${engineName}-${viewport.width}-portal-login.png`), fullPage: true });
        assert.ok(await page.locator(".dp-auth-head a").first().evaluate(el => new URL(el.href).pathname.endsWith("/dariva-co/") || new URL(el.href).pathname === "/"), "Portal logo must return home");
        assert.ok(await page.locator(".dp-auth-head a").nth(1).evaluate(el => new URL(el.href).pathname.endsWith("/dariva-co/") || new URL(el.href).pathname === "/"), "Portal website link must return home");
        await page.getByRole("button", { name: "Forgot password?" }).click();
        await page.getByRole("heading", { name: "Reset your password." }).waitFor();
        await page.screenshot({ path: resolve(screenshots, `${engineName}-${viewport.width}-portal-reset.png`), fullPage: true });
        await page.getByRole("button", { name: "Back to sign in" }).click();
        await page.getByRole("button", { name: "Create account" }).click();
        await page.getByLabel("Full name").waitFor();
        await page.screenshot({ path: resolve(screenshots, `${engineName}-${viewport.width}-portal-signup.png`), fullPage: true });

        await page.evaluate(() => localStorage.clear());
        await page.goto(`${baseURL}/portal/?error=access_denied&error_code=otp_expired&error_description=Email%20link%20expired`, { waitUntil: "networkidle" });
        await page.getByRole("alert").filter({ hasText: "This password reset link has expired." }).waitFor();
        await page.screenshot({ path: resolve(screenshots, `${engineName}-${viewport.width}-portal-expired-link.png`), fullPage: true });
        checks += 6;

        await page.goto(`${baseURL}/contact/`, { waitUntil: "networkidle" });
        const applyLinks = await page.locator('a[href*="apply"]').count();
        assert.ok(applyLinks > 0, "Contact page must provide a working route to programme applications");
        checks++;

        if (viewport.width <= 390) {
          await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
          await page.getByRole("button", { name: "Open menu" }).click();
          await page.getByRole("navigation", { name: "Mobile navigation" }).waitFor({ state: "visible" });
          await page.screenshot({ path: resolve(screenshots, `${engineName}-${viewport.width}-mobile-menu.png`), fullPage: true });
          const menuMetrics = await page.getByRole("navigation", { name: "Mobile navigation" }).evaluate(el => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
          assert.ok(menuMetrics.scrollWidth <= menuMetrics.clientWidth + 1, `${engine.name}: mobile menu horizontal overflow`);
          checks++;
        }
        await context.close();
      }

      const calm = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
      const calmPage = await calm.newPage();
      await calmPage.goto(`${baseURL}/`, { waitUntil: "networkidle" });
      assert.ok(await calmPage.locator("main h1").first().isVisible(), `${engine.name}: reduced-motion hero heading is not visible`);
      checks++;
      await calm.close();
    } finally {
      await browser.close();
    }
  }
  console.log(`Responsive smoke tests passed: ${checks} route/viewport/interaction checks across Chromium and WebKit.`);
} finally {
  await new Promise((done, reject) => server.close(error => error ? reject(error) : done()));
}
