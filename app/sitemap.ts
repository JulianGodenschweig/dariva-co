import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = "https://dariva.co";
const routes = [
  "/", "/about", "/programmes", "/business", "/community-counsellor",
  "/impact", "/resources", "/partner", "/contact", "/apply", "/assessment",
  "/programmes/personal-growth", "/programmes/basic-counselling", "/programmes/leadership-development",
  "/news", "/opportunities", "/book"
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: base + route,
    lastModified: new Date(),
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/apply" || route === "/programmes" ? 0.85 : 0.7
  }));
}
