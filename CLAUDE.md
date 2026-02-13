# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Memory Archive — a graph-based personal memory archive with retro-futuristic aesthetics. Users organize memories through an interactive knowledge graph where tags form nodes and shared memories create edges between them. Built with React 19 + TypeScript + Vite, backed by Supabase (PostgreSQL + PostGIS).

## Commands

- `npm run dev` — Start Vite dev server (localhost:5173)
- `npm run build` — TypeScript compile + Vite build (`tsc -b && vite build`)
- `npm run lint` — ESLint (flat config, ESLint 9)
- `npm run preview` — Preview production build

No test framework is configured.

## Environment

Requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (see `.env.example`). The `GITHUB_PAGES=true` env var adjusts the base path for deployment.

## Architecture

### Data Flow

Supabase DB → Custom hooks (`useMemories`, `useTags`, `useCategories`, `useGraphData`) → Zustand stores → React components.

Each data domain follows the same pattern: a custom hook in `src/hooks/` handles all CRUD operations against Supabase and writes results into a corresponding Zustand store in `src/stores/`. Components read from stores and call hook methods for mutations.

### Zustand Stores (`src/stores/`)

- `authStore` — user session, auth state
- `memoryStore` — memories collection, selected memory
- `graphStore` — graph nodes/links, filters, selected nodes, zoom
- `uiStore` — view mode (graph/gallery/timeline), modals, sidebar

Stores use simple `set()` updates with actions colocated in the store definition.

### Graph System

Tags become graph nodes (sized by `usage_count`). When two tags appear on the same memory, a link is created between them weighted by the number of shared memories. Core algorithms live in `src/utils/graphAlgorithms.ts` — graph building, filtering, subgraph extraction, search, and stats. Visualization uses `react-force-graph-2d`.

### Routing & Auth

React Router with three routes: `/login` (public), `/` (protected — main graph page), `/setup` (shown when Supabase is unconfigured). Protected routes use a `<ProtectedRoute>` wrapper that redirects unauthenticated users. Auth is email+password via Supabase Auth.

### Database Schema

Five tables with Row Level Security: `profiles`, `categories`, `tags`, `memories`, `memory_tags` (join table). Migrations live in `supabase/migrations/`. Tag `usage_count` is denormalized and maintained via DB triggers on `memory_tags`. Storage bucket `memories` (public) stores media files at `{type}/{user_id}/{memory_id}/`.

### Forms & Validation

React Hook Form + Zod schemas. Validation schemas are defined inline in form components (e.g., `MemoryForm.tsx`).

### Types

All domain types, form input types, graph types, and constants are centralized in `src/lib/types.ts`.

## Styling Conventions

- Tailwind CSS 3 with custom `cyber` color palette (cyan, blue, purple, pink) defined in `tailwind.config.js`
- Font: JetBrains Mono monospace throughout
- Black background, cyan accents, glow/scanline CRT effects
- UI components in `src/components/ui/` use `cn()` (clsx-based) for conditional classes and accept `className` prop for composition
- Button variants: `primary`, `secondary`, `ghost`, `danger`; sizes: `sm`, `md`, `lg`
- Custom CSS utilities in `src/index.css`: `.glow`, `.glow-strong`, `.scanlines`

## Key Conventions

- TypeScript strict mode with `noUnusedLocals` and `noUnusedParameters`
- Props interfaces named `{Component}Props`
- UI components use `forwardRef`
- Hooks use `useCallback` for memoized action methods and `useEffect` for initialization
- Media uploads: max 50MB, supports image/video/audio/text, drag-and-drop via `react-dropzone`

## Deployment

GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and deploys to GitHub Pages on push to main. Manual deployment via `deploy.sh` script pushes to `gh-pages` branch.
