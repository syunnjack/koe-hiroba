import { ImageResponse } from "next/og"
import { campaign } from "./data/campaign"
import signatureData from "./data/signatures-cache.json"

export const runtime = "nodejs"
export const dynamic = "force-static"
export const alt = campaign.title
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#153c2e",
          color: "#faf9f4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#d9911b" }}>こえひろば</div>
        <div style={{ display: "flex", fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>{campaign.title}</div>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>
          {signatureData.count.toLocaleString("ja-JP")}人が賛同（目標 {campaign.goal.toLocaleString("ja-JP")}人）
        </div>
      </div>
    ),
    { ...size },
  )
}
