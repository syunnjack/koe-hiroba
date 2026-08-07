import { readFile, writeFile } from "node:fs/promises"

const CACHE_PATH = new URL("../app/data/signatures-cache.json", import.meta.url)

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

async function main() {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.log("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY が未設定のため、既存のキャッシュを維持します。")
    return
  }

  const headers = {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${supabaseAnonKey}`,
  }

  const [countRes, recentRes] = await Promise.all([
    fetch(`${supabaseUrl}/rest/v1/public_signature_count?select=count`, { headers }),
    fetch(
      `${supabaseUrl}/rest/v1/public_signatures?select=display_name,comment,created_at&order=created_at.desc&limit=20`,
      { headers },
    ),
  ])

  if (!countRes.ok || !recentRes.ok) {
    console.error("Supabaseからの取得に失敗しました。既存のキャッシュを維持します。", countRes.status, recentRes.status)
    return
  }

  const countRows = await countRes.json()
  const recentRows = await recentRes.json()

  const next = {
    count: countRows?.[0]?.count ?? 0,
    generatedAt: new Date().toISOString(),
    recent: recentRows.map((row) => ({
      display_name: row.display_name,
      comment: row.comment,
      created_at: row.created_at,
    })),
  }

  const current = JSON.parse(await readFile(CACHE_PATH, "utf-8"))
  if (JSON.stringify({ ...current, generatedAt: undefined }) === JSON.stringify({ ...next, generatedAt: undefined })) {
    console.log("変更なし。")
    return
  }

  await writeFile(CACHE_PATH, `${JSON.stringify(next, null, 2)}\n`)
  console.log(`更新しました: ${next.count}件`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
