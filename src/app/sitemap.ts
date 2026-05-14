import type { MetadataRoute } from "next";

const BASE = "https://emergepdf.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE, priority: 1.0, changeFrequency: "weekly" },
    { url: `${BASE}/split-pdf`, priority: 0.9, changeFrequency: "monthly" },
    { url: `${BASE}/merge-pdf`, priority: 0.9, changeFrequency: "monthly" },
    { url: `${BASE}/compress-pdf`, priority: 0.9, changeFrequency: "monthly" },
    { url: `${BASE}/pdf-to-word`, priority: 0.9, changeFrequency: "monthly" },
    { url: `${BASE}/edit-pdf`, priority: 0.9, changeFrequency: "monthly" },
  ];
}
