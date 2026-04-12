-- FridgeSnap: Supabase テーブル定義
-- Supabase Dashboard > SQL Editor で実行してください

-- 食材在庫テーブル
create table food_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  quantity numeric not null default 1,
  unit text not null default '個',
  category text not null default 'other'
    check (category in ('vegetable','fruit','meat','fish','dairy','seasoning','drink','other')),
  expiry_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- スキャン履歴テーブル
create table scan_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  image_url text,
  detected_items jsonb not null default '[]',
  scanned_at timestamptz default now()
);

-- RLS (Row Level Security) を有効化
alter table food_items enable row level security;
alter table scan_history enable row level security;

-- ユーザーは自分のデータのみアクセス可能
create policy "Users can manage own food items"
  on food_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage own scan history"
  on scan_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- インデックス
create index idx_food_items_user on food_items(user_id);
create index idx_food_items_category on food_items(category);
create index idx_scan_history_user on scan_history(user_id);
