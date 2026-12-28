import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/portal", "/review"]
    },
    sitemap: "https://dariva.co/sitemap.xml"
  };
}
