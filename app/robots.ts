import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/portal", "/review"]
    },
    sitemap: "https://www.dariva.co/sitemap.xml"
  };
}
