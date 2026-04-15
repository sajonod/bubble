# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Bubble Rescue (Mobile App)
- **Path**: `artifacts/bubble-rescue/`
- **Type**: Expo (React Native) — iOS & Android
- **Stack**: Expo Router, React Native, AsyncStorage, expo-linear-gradient, expo-haptics
- **Screens**:
  - `app/index.tsx` — Home screen with Play button, High Score, Collection link
  - `app/game.tsx` — Main gameplay: floating bubbles, combo system, scoring, timer
  - `app/collection.tsx` — Creature collection gallery
- **Context**: `context/GameContext.tsx` — Game state, high score, creature unlocking
- **Components**: `Bubble`, `PopEffect`, `ComboIndicator`, `StarField`
- **Assets**: AI-generated creature images (butterfly, fairy, dragon, cat, spirit, firefly, bird)
- **Creatures**:
  - Common: Flutter (butterfly), Fairy, Drako (dragon), Chirpy (bird), Glow (firefly)
  - Rare: Luna (cat), Moon Spirit

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/bubble-rescue run dev` — run Expo dev server

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
