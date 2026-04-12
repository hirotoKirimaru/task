# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

### App (Expo) — pnpm + bun
```bash
cd app
pnpm install               # Install dependencies (初回のみ --no-frozen-lockfile)
pnpm start                 # Start Expo development server (bun runtime)
pnpm run android           # Start on Android
pnpm run ios               # Start on iOS (macOS only)
pnpm run web               # Start on web
pnpm run typecheck         # TypeScript type check
```

### Package management rules
- **パッケージマネージャー**: pnpm のみ使用（npm, yarn は使わない）
- **ランタイム**: bun を使用（scripts は bunx/bun 経由で実行）
- **サプライチェーン対策**: .npmrc で ignore-scripts=true, frozen-lockfile=true
- **新しいパッケージ追加**: `pnpm add <package>` を使用
- **install scripts が必要なパッケージ**: package.json の `pnpm.onlyBuiltDependencies` にホワイトリスト追加

## Architecture

```
/
├── app/                    # Expo (React Native + Web) - TypeScript
│   ├── App.tsx             # Entry component (tab navigation)
│   ├── src/
│   │   ├── screens/        # CameraScreen, InventoryScreen, RecipeScreen
│   │   ├── services/       # gemini.ts, supabase.ts
│   │   ├── types/          # Type definitions
│   │   └── config/         # Environment config
│   ├── .npmrc              # pnpm security settings
│   └── .env.example        # API keys template
├── docs/
│   ├── openapi.yaml        # OpenAPI 3.1 spec
│   └── supabase-schema.sql # DB schema
└── CLAUDE.md
```

- **app/**: Expo SDK 54, React Native 0.81, TypeScript, pnpm, bun
- **AI**: Gemini Flash API (client-side direct call, no backend)
- **DB/Auth**: Supabase (PostgreSQL + Auth)
