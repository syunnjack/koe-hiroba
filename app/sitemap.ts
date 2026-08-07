import type { MetadataRoute } from "next"
import { campaign } from "./data/campaign"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://syunnjack.github.io/koe-hiroba"
  return [{ url: base, changeFrequency: "daily", priority: 1, lastModified: new Date(campaign.updatedAt) }]
}
