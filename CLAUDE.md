# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

### App (Expo)
```bash
cd app
npm start          # Start Expo development server
npm run android    # Start on Android
npm run ios        # Start on iOS (macOS only)
npm run web        # Start on web
```

### Backend (FastAPI)
```bash
cd backend
uv venv && uv pip install -e ".[dev]"  # Setup
uv run uvicorn app.main:app --reload   # Run dev server
uv run pytest                          # Run tests
uv run ruff check .                    # Lint
uv run ruff format .                   # Format
```

## Architecture

```
/
├── app/           # Expo (React Native + Web) - TypeScript
│   └── App.tsx    # Entry component
├── backend/       # FastAPI - Python
│   └── app/
│       └── main.py
└── CLAUDE.md
```

- **app/**: Expo SDK 54, React Native 0.81, TypeScript
- **backend/**: FastAPI, Python 3.11+, uv for package management
