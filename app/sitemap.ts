import type { MetadataRoute } from "next";
import { sitemapPages } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPages();
}
