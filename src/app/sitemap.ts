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
    { url: `${BASE}/guides`, priority: 0.7, changeFrequency: "monthly" },
    { url: `${BASE}/guides/how-to-reduce-pdf-file-size`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${BASE}/guides/how-to-sign-a-pdf-free`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${BASE}/guides/how-to-convert-pdf-to-word`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${BASE}/guides/how-to-split-a-pdf`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${BASE}/guides/free-pdf-compressor`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${BASE}/guides/merge-pdf-free`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${BASE}/guides/free-pdf-editor-online`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${BASE}/about`, priority: 0.5, changeFrequency: "yearly" },
    { url: `${BASE}/privacy`, priority: 0.3, changeFrequency: "yearly" },
    { url: `${BASE}/terms`, priority: 0.3, changeFrequency: "yearly" },
  ];
}
