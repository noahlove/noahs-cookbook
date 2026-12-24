import type { MetadataRoute } from "next";
import { recipes } from "@/recipes";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://noahscookbook.com";
  return [base, `${base}/notation`, ...recipes.map(r => `${base}/recipes/${r.slug}`)].map(url => ({ url }));
}
