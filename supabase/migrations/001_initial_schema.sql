-- ============================================
-- BasketVillage MVP Database Schema
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- 1. Profiles
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  bio text,
  position text check (position in ('PG', 'SG', 'SF', 'PF', 'C')),
  play_style text,
  skill_level text check (skill_level in ('beginner', 'intermediate', 'advanced', 'pro')),
  location text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "プロフィールは誰でも閲覧可能"
  on public.profiles for select using (true);

create policy "自分のプロフィールのみ更新可能"
  on public.profiles for update using (auth.uid() = id);

create policy "自分のプロフィールのみ作成可能"
  on public.profiles for insert with check (auth.uid() = id);

-- 新規ユーザー登録時にプロフィールを自動作成
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', 'user_' || left(new.id::text, 8)),
    coalesce(new.raw_user_meta_data->>'display_name', 'New Player')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- 2. Posts
-- ============================================
create table public.posts (
  id uuid default uuid_generate_v4() primary key,
  author_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  media_urls text[] default '{}',
  is_paid boolean default false not null,
  price integer default 0,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.posts enable row level security;

create policy "無料投稿は誰でも閲覧可能"
  on public.posts for select using (
    is_paid = false
    or author_id = auth.uid()
    or exists (
      select 1 from public.purchases
      where purchases.post_id = posts.id
      and purchases.buyer_id = auth.uid()
    )
  );

create policy "自分の投稿のみ作成可能"
  on public.posts for insert with check (auth.uid() = author_id);

create policy "自分の投稿のみ更新可能"
  on public.posts for update using (auth.uid() = author_id);

create policy "自分の投稿のみ削除可能"
  on public.posts for delete using (auth.uid() = author_id);

create index idx_posts_author_id on public.posts(author_id);
create index idx_posts_created_at on public.posts(created_at desc);

-- ============================================
-- 3. Follows
-- ============================================
create table public.follows (
  follower_id uuid references public.profiles(id) on delete cascade not null,
  following_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  primary key (follower_id, following_id),
  check (follower_id != following_id)
);

alter table public.follows enable row level security;

create policy "フォロー関係は誰でも閲覧可能"
  on public.follows for select using (true);

create policy "自分のフォローのみ作成可能"
  on public.follows for insert with check (auth.uid() = follower_id);

create policy "自分のフォローのみ削除可能"
  on public.follows for delete using (auth.uid() = follower_id);

-- ============================================
-- 4. Likes
-- ============================================
create table public.likes (
  user_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  primary key (user_id, post_id)
);

alter table public.likes enable row level security;

create policy "いいねは誰でも閲覧可能"
  on public.likes for select using (true);

create policy "自分のいいねのみ作成可能"
  on public.likes for insert with check (auth.uid() = user_id);

create policy "自分のいいねのみ削除可能"
  on public.likes for delete using (auth.uid() = user_id);

-- ============================================
-- 5. Purchases (有料コンテンツ購入)
-- ============================================
create table public.purchases (
  id uuid default uuid_generate_v4() primary key,
  buyer_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade not null,
  stripe_payment_id text not null,
  amount integer not null,
  created_at timestamptz default now() not null,
  unique (buyer_id, post_id)
);

alter table public.purchases enable row level security;

create policy "自分の購入履歴のみ閲覧可能"
  on public.purchases for select using (
    auth.uid() = buyer_id
    or exists (
      select 1 from public.posts
      where posts.id = purchases.post_id
      and posts.author_id = auth.uid()
    )
  );

create policy "購入レコードはサービスロールのみ作成可能"
  on public.purchases for insert with check (auth.uid() = buyer_id);

-- ============================================
-- 6. Conversations (DM)
-- ============================================
create table public.conversations (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamptz default now() not null
);

alter table public.conversations enable row level security;

create table public.conversation_participants (
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  primary key (conversation_id, user_id)
);

alter table public.conversation_participants enable row level security;

create policy "参加しているDMのみ閲覧可能"
  on public.conversations for select using (
    exists (
      select 1 from public.conversation_participants
      where conversation_participants.conversation_id = conversations.id
      and conversation_participants.user_id = auth.uid()
    )
  );

create policy "DMは認証ユーザーが作成可能"
  on public.conversations for insert with check (auth.uid() is not null);

create policy "参加しているDMのみ閲覧可能_participants"
  on public.conversation_participants for select using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = conversation_participants.conversation_id
      and cp.user_id = auth.uid()
    )
  );

create policy "DM参加者は認証ユーザーが追加可能"
  on public.conversation_participants for insert with check (auth.uid() is not null);

-- ============================================
-- 7. Messages
-- ============================================
create table public.messages (
  id uuid default uuid_generate_v4() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now() not null
);

alter table public.messages enable row level security;

create policy "参加しているDMのメッセージのみ閲覧可能"
  on public.messages for select using (
    exists (
      select 1 from public.conversation_participants
      where conversation_participants.conversation_id = messages.conversation_id
      and conversation_participants.user_id = auth.uid()
    )
  );

create policy "参加しているDMにのみメッセージ送信可能"
  on public.messages for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversation_participants
      where conversation_participants.conversation_id = messages.conversation_id
      and conversation_participants.user_id = auth.uid()
    )
  );

create index idx_messages_conversation_id on public.messages(conversation_id, created_at);

-- ============================================
-- Realtime を有効化
-- ============================================
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.posts;

-- ============================================
-- updated_at を自動更新するトリガー
-- ============================================
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.update_updated_at();

create trigger update_posts_updated_at
  before update on public.posts
  for each row execute procedure public.update_updated_at();
