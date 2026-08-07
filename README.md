# こえひろば

地域の困りごとに賛同・署名を集める、単一キャンペーン向けの署名サイトのMVPです。
voice.charity/campaign を参考に、SEO・AIO（回答エンジン最適化）・LLMO（LLM引用最適化）と、
署名者コメント（UGC）を軸に構成しています。

## 構成

- Next.js（App Router）+ TypeScript、`output: "export"` の静的サイト
- 署名の保存・カウントはSupabaseに委譲（`app/lib/supabase.ts`）
- 署名フォーム・署名者一覧は `app/components/SignatureBoard.tsx`
- キャンペーンの内容（タイトル・本文・FAQなど）はすべて `app/data/campaign.ts` に集約。
  実際のキャンペーンに差し替える際はこの1ファイルを書き換えるだけで済みます

## セットアップ

### 1. Supabaseプロジェクトを作成

1. https://supabase.com でプロジェクトを作成
2. SQL Editorで `supabase/schema.sql` の内容を実行
3. プロジェクト設定から `Project URL` と `anon public key` を控える

### 2. ローカル開発

```bash
cp .env.local.example .env.local
# .env.local に Supabase の値を入力
npm install
npm run dev
```

### 3. デプロイ（GitHub Pages）

GitHub リポジトリの Settings → Secrets and variables → Actions → Variables に以下を登録してください。

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`（任意）
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`（任意）
- `CUSTOM_DOMAIN`（独自ドメインを使う場合のみ）

`main` ブランチへのpush、または `.github/workflows/refresh.yml`（30分おきに署名数を再取得）が
差分を検知した際に自動でビルド・デプロイされます。

## 既知の制約（MVP）

- スパム対策はハニーポット入力欄とDBの文字数・URL禁止制約のみです。荒らしが増えた場合は
  Cloudflare Turnstileなどのbot対策を追加することを推奨します。
- 不適切なコメントの削除は、Supabaseのテーブルから手動で行う運用です。
