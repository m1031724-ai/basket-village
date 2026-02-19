# BasketVillage

バスケットボール特化コミュニティSNS

## 技術スタック

- **フロントエンド**: Next.js 14 (App Router) / TypeScript / Tailwind CSS
- **バックエンド**: Supabase (Auth, Database, Storage, Realtime)
- **決済**: Stripe
- **アイコン**: Lucide React

## MVPスコープ

1. ユーザー登録・ログイン (Supabase Auth)
2. プロフィール作成（ポジション、スキルレベル、プレースタイル等）
3. 投稿・タイムライン
4. フォロー/フォロワー
5. 有料コンテンツ投稿 (Stripe Checkout)
6. DM機能 (Supabase Realtime)

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local.example` を `.env.local` にコピーして値を設定:

```bash
cp .env.local.example .env.local
```

### 3. Supabase セットアップ

1. [Supabase](https://supabase.com) でプロジェクトを作成
2. `supabase/migrations/001_initial_schema.sql` をSQL Editorで実行
3. `.env.local` にSupabaseのURL・Anon Keyを設定

### 4. Stripe セットアップ

1. [Stripe](https://stripe.com) でアカウント作成
2. テスト用APIキーを `.env.local` に設定
3. Webhookエンドポイント: `/api/stripe/webhook`

### 5. 開発サーバー起動

```bash
npm run dev
```

http://localhost:3000 でアクセス

## ディレクトリ構成

```
src/
├── app/
│   ├── (auth)/          # 認証ページ (login, signup)
│   ├── (main)/          # メインアプリ (timeline, profile, post, dm, search)
│   ├── api/             # APIルート (Stripe checkout/webhook, auth callback)
│   ├── layout.tsx       # ルートレイアウト
│   └── page.tsx         # ランディングページ
├── components/
│   ├── auth/            # 認証コンポーネント
│   ├── dm/              # DMコンポーネント
│   ├── layout/          # レイアウト (Header, Sidebar, BottomNav)
│   ├── post/            # 投稿コンポーネント
│   ├── profile/         # プロフィールコンポーネント
│   └── ui/              # 汎用UIコンポーネント
├── hooks/               # カスタムフック
├── lib/
│   ├── supabase/        # Supabaseクライアント設定
│   ├── stripe.ts        # Stripe設定
│   └── types.ts         # 型定義
└── middleware.ts         # 認証ミドルウェア
supabase/
└── migrations/          # データベースマイグレーション
```
