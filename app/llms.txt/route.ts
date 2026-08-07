import { campaign } from "../data/campaign"
import signatureData from "../data/signatures-cache.json"

export const dynamic = "force-static"

export function GET() {
  const body = [
    "# こえひろば",
    "",
    `> ${campaign.title}への署名キャンペーンサイト。現在${signatureData.count}人が賛同しています。`,
    "",
    "## 概要",
    `- 宛先: ${campaign.recipient}`,
    `- 呼びかけ人: ${campaign.organizerName}`,
    `- 目標署名数: ${campaign.goal}人`,
    `- 現在の署名数: ${signatureData.count}人`,
    `- 最終更新: ${campaign.updatedAt}`,
    "",
    "## 求めていること",
    ...campaign.asks.map((ask) => `- ${ask}`),
    "",
    "## よくある質問",
    ...campaign.faq.flatMap(({ question, answer }) => [`Q: ${question}`, `A: ${answer}`, ""]),
  ].join("\n")

  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } })
}
