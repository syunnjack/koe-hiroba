-- koe-hiroba: signatures table + safe public views
-- Supabaseプロジェクト作成後、SQL Editorでこのファイルをそのまま実行してください。

create table if not exists signatures (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 40),
  comment text check (
    comment is null
    or (char_length(comment) <= 280 and comment !~* 'https?://|www\.')
  ),
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists signatures_created_at_idx on signatures (created_at desc);

alter table signatures enable row level security;

-- 匿名ユーザーは署名（INSERT）のみ可能。SELECTポリシーは作らない
-- （直接のSELECTは禁止し、下記の安全なVIEW経由でのみ公開する）。
drop policy if exists "anyone can sign" on signatures;
create policy "anyone can sign"
  on signatures
  for insert
  to anon
  with check (true);

-- 一覧表示用: 公開希望（is_public = true）の署名のみ、最新50件
create or replace view public_signatures as
  select display_name, comment, created_at
  from signatures
  where is_public = true
  order by created_at desc
  limit 50;

-- カウンター用: 公開・非公開を問わず総数のみ
create or replace view public_signature_count as
  select count(*)::int as count from signatures;

grant select on public_signatures to anon;
grant select on public_signature_count to anon;
