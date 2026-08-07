"use client"

import { useState } from "react"

export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`
  const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="share-buttons">
      <a href={xUrl} target="_blank" rel="noreferrer">Xでシェア</a>
      <a href={lineUrl} target="_blank" rel="noreferrer">LINEでシェア</a>
      <button type="button" onClick={copyLink}>{copied ? "コピーしました" : "リンクをコピー"}</button>
    </div>
  )
}
