"use client"

import { useEffect, useState, type FormEvent } from "react"
import { supabase, type SignatureEntry } from "../lib/supabase"

const URL_PATTERN = /https?:\/\/|www\./i

function formatRelativeDate(iso: string) {
  const date = new Date(iso)
  return new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium" }).format(date)
}

export default function SignatureBoard({
  goal,
  initialCount,
  initialSignatures,
}: {
  goal: number
  initialCount: number
  initialSignatures: SignatureEntry[]
}) {
  const [count, setCount] = useState(initialCount)
  const [signatures, setSignatures] = useState(initialSignatures)
  const [displayName, setDisplayName] = useState("")
  const [comment, setComment] = useState("")
  const [isPublic, setIsPublic] = useState(true)
  const [website, setWebsite] = useState("")
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!supabase) return
    let cancelled = false

    async function refresh() {
      const [{ data: countRow }, { data: recentRows }] = await Promise.all([
        supabase!.from("public_signature_count").select("count").single(),
        supabase!
          .from("public_signatures")
          .select("display_name, comment, created_at")
          .order("created_at", { ascending: false })
          .limit(20),
      ])
      if (cancelled) return
      if (typeof countRow?.count === "number") setCount(countRow.count)
      if (recentRows) setSignatures(recentRows as SignatureEntry[])
    }

    refresh()
    return () => {
      cancelled = true
    }
  }, [])

  const progress = Math.min(100, Math.round((count / goal) * 100))

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    if (website.trim()) {
      // ハニーポット: bot対策。実際には送信せず、成功したように見せる。
      setStatus("done")
      setMessage("署名ありがとうございます。")
      return
    }

    const trimmedName = displayName.trim()
    const trimmedComment = comment.trim()

    if (!trimmedName || trimmedName.length > 40) {
      setStatus("error")
      setMessage("お名前を1〜40文字で入力してください。")
      return
    }
    if (trimmedComment.length > 280) {
      setStatus("error")
      setMessage("コメントは280文字以内でお願いします。")
      return
    }
    if (URL_PATTERN.test(trimmedComment)) {
      setStatus("error")
      setMessage("コメントにURLは含められません。")
      return
    }
    if (!supabase) {
      setStatus("error")
      setMessage("現在この機能は準備中です。しばらくしてから再度お試しください。")
      return
    }

    setStatus("submitting")
    const { error } = await supabase.from("signatures").insert({
      display_name: trimmedName,
      comment: trimmedComment || null,
      is_public: isPublic,
    })

    if (error) {
      setStatus("error")
      setMessage("送信できませんでした。時間をおいて再度お試しください。")
      return
    }

    setStatus("done")
    setMessage("署名ありがとうございます。あなたの声が届きました。")
    setCount((current) => current + 1)
    if (isPublic) {
      setSignatures((current) => [
        { display_name: trimmedName, comment: trimmedComment || null, created_at: new Date().toISOString() },
        ...current,
      ])
    }
    setDisplayName("")
    setComment("")
  }

  return (
    <div className="signature-board">
      <div className="signature-progress" aria-label="署名の進捗">
        <div className="signature-progress-numbers">
          <strong>{count.toLocaleString("ja-JP")}人</strong>
          <span>が賛同しています（目標 {goal.toLocaleString("ja-JP")}人）</span>
        </div>
        <div className="signature-progress-bar">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <form className="signature-form" onSubmit={handleSubmit}>
        <h2>署名する</h2>
        <label>
          お名前（ニックネーム可）
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            maxLength={40}
            required
            placeholder="例: 公園の近くに住む親"
          />
        </label>
        <label>
          ひとことコメント（任意）
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            maxLength={280}
            placeholder="賛同する理由や、公園への思いなど"
          />
        </label>
        <label className="signature-checkbox">
          <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} />
          お名前とコメントをこのページに公開する
        </label>
        <div className="signature-honeypot" aria-hidden="true">
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </label>
        </div>
        <button type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "送信中..." : "署名する"}
        </button>
        {message && (
          <p className={`signature-message ${status}`} role="status">
            {message}
          </p>
        )}
      </form>

      <div className="signature-list" aria-label="賛同のコメント">
        <h2>賛同のコメント（{signatures.length}件表示）</h2>
        {signatures.length === 0 && <p className="signature-empty">まだ公開コメントはありません。最初の声を届けてみませんか。</p>}
        <ul>
          {signatures.map((entry, index) => (
            <li key={`${entry.display_name}-${entry.created_at}-${index}`}>
              <div className="signature-entry-head">
                <strong>{entry.display_name}</strong>
                <time>{formatRelativeDate(entry.created_at)}</time>
              </div>
              {entry.comment && <p>{entry.comment}</p>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
