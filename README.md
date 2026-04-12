# FridgeSnap

冷蔵庫の写真を撮るだけで食材を自動認識し、在庫管理とレシピ提案を行うモバイルアプリ。

## 技術スタック

| レイヤー | 技術 | 備考 |
|---------|------|------|
| フロントエンド | Expo (React Native) + TypeScript | iOS / Android / Web 対応 |
| AI / 画像認識 | Google Gemini Flash API | クライアントから直接呼出（バックエンド不要） |
| DB / Auth | Supabase (PostgreSQL) | 無料枠で運用可能 |
| パッケージ管理 | pnpm | サプライチェーン攻撃対策済み |
| ランタイム | bun | 高速な JS/TS 実行環境 |

## セットアップ

### 前提条件

- [Node.js](https://nodejs.org/) v18+
- [pnpm](https://pnpm.io/) v10+
- [bun](https://bun.sh/) v1+
- [Expo Go](https://expo.dev/go) アプリ（スマホにインストール）

### 1. 依存関係のインストール

```bash
cd app
pnpm install --no-frozen-lockfile
```

### 2. 外部サービスの準備

#### Gemini API キー（無料）

1. [Google AI Studio](https://aistudio.google.com/apikey) にアクセス
2. API キーを作成（Gemini Flash は無料枠あり: 15 RPM / 100万トークン/日）

#### Supabase プロジェクト（無料）

1. [Supabase](https://supabase.com/) でプロジェクトを作成
2. SQL Editor で `docs/supabase-schema.sql` を実行してテーブルを作成
3. Project Settings > API から URL と anon key を取得

### 3. 環境変数の設定

```bash
cd app
cp .env.example .env
```

`.env` を編集:

```
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. 起動

```bash
cd app
pnpm start
```

表示される QR コードを Expo Go アプリでスキャンするとスマホで起動します。

```bash
# プラットフォーム指定で起動する場合
pnpm run android    # Android
pnpm run ios        # iOS (macOS のみ)
pnpm run web        # ブラウザ
```

## 使い方

1. **スキャン** タブで冷蔵庫の写真を撮影（またはライブラリから選択）
2. AI が食材を自動認識 → 結果を確認して「在庫に追加」
3. **在庫** タブで食材の数量を増減・削除
4. **レシピ** タブで「レシピを提案してもらう」→ 在庫食材から3つのレシピを提案

## プロジェクト構成

```
app/
├── App.tsx                     # エントリ（タブナビゲーション）
├── src/
│   ├── screens/
│   │   ├── CameraScreen.tsx    # 冷蔵庫撮影 → 食材認識
│   │   ├── InventoryScreen.tsx # 在庫一覧・管理
│   │   └── RecipeScreen.tsx    # レシピ提案
│   ├── services/
│   │   ├── gemini.ts           # Gemini Flash API クライアント
│   │   └── supabase.ts        # Supabase CRUD
│   ├── types/index.ts          # 型定義
│   └── config/index.ts         # 環境変数
├── .npmrc                      # pnpm セキュリティ設定
├── .env.example                # 環境変数テンプレート
├── package.json
└── pnpm-lock.yaml
docs/
├── openapi.yaml                # OpenAPI 3.1 仕様書
└── supabase-schema.sql         # DB スキーマ定義
```

## セキュリティ（サプライチェーン攻撃対策）

pnpm + `.npmrc` で以下の対策を実施:

- **`ignore-scripts=true`** — install script の自動実行をブロック
- **`frozen-lockfile=true`** — lockfile との不整合時にインストール失敗
- **`node-linker=isolated`** — 非フラット node_modules で phantom dependency を防止
- **`pnpm.onlyBuiltDependencies=[]`** — install script を許可するパッケージのホワイトリスト（空 = 全ブロック）

## 開発コマンド

```bash
cd app
pnpm start              # Expo 開発サーバー起動
pnpm run typecheck      # TypeScript 型チェック
```

## API 仕様

`docs/openapi.yaml` に OpenAPI 3.1 形式で定義しています。

## ライセンス

MIT
