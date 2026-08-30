import type { MetadataRoute } from "next"
import { campaign } from "./data/campaign"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  // next.config.ts が trailingSlash: true なので、末尾スラッシュ無しのURLは301になる。
  // サイトマップにリダイレクトするURLを載せると「ページにリダイレクトがあります」で弾かれる。
  const base = "https://syunnjack.github.io/koe-hiroba/"
  return [{ url: base, changeFrequency: "daily", priority: 1, lastModified: new Date(campaign.updatedAt) }]
}
