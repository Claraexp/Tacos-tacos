# MEMORY ARCHIVE

A graph-based personal memory archive with retro-futuristic aesthetics. Navigate your memories through an interactive knowledge graph where tags form nodes and shared memories create connections.

![Memory Archive](https://img.shields.io/badge/status-active-cyan)
![License](https://img.shields.io/badge/license-MIT-cyan)

## 🎨 Features

- **Interactive Graph Visualization** - Explore memories through a force-directed graph
- **Multi-Media Support** - Images, videos, audio, and text notes
- **Tag-Based Organization** - Flexible categorization with custom categories
- **Retro-Futuristic UI** - Minimal design with neon cyan aesthetics, terminal-inspired typography
- **Real-Time Updates** - Powered by Supabase for instant synchronization
- **Privacy-Ready** - Row-level security for multi-user support

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom retro-futuristic theme
- **State Management**: Zustand
- **Routing**: React Router v6
- **Graph Visualization**: react-force-graph-2d
- **Backend**: Supabase (PostgreSQL + PostGIS)
- **Forms**: React Hook Form + Zod validation

## 📋 Prerequisites

1. **Node.js** 18+ and npm
2. **Supabase Account** - Sign up at [supabase.com](https://supabase.com)

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

#### Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be provisioned

#### Run Database Migration
1. Open the Supabase SQL Editor
2. Copy the contents of `supabase/migrations/001_initial_schema.sql`
3. Paste and execute in the SQL Editor

This creates:
- Tables: `profiles`, `categories`, `tags`, `memories`, `memory_tags`
- Row Level Security policies
- Automatic triggers for tag usage counts
- Full-text search indexes

#### Create Storage Bucket
1. Go to Storage in Supabase Dashboard
2. Create a new bucket named `memories`
3. Set it to **Public**
4. The bucket will store images, videos, and audio files

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

   Find these in Supabase Dashboard → Settings → API

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## 📖 Usage

### First Time Setup

1. **Create Account**: Click "Create New Account" on the login page
2. **System Categories**: System categories will be available:
   - 🧑 People (blue)
   - 🗺️ Places (green)
   - 📅 Events (amber)
   - 🕐 Time Periods (purple)

### Creating Memories

1. Click **"+ Memory"** in the graph view
2. **Upload Media** (optional):
   - Drag and drop file
   - Or click to select
   - Supports: images, videos, audio
   - Or check "Text-only memory"
3. **Fill Details**:
   - Title (required)
   - Description
   - Date
4. **Add Tags** (required):
   - Search existing tags
   - Or create new tags in categories
5. Click **"Save Memory"**

### Navigating the Graph

- **Click a tag node** → View all memories with that tag
- **Zoom & Pan** → Mouse wheel and drag
- **Filter by category** → Use the category buttons in the controls
- **View memory details** → Click a memory card in the sidebar

## 🏗️ Project Structure

```
src/
├── components/
│   ├── graph/           # Graph visualization
│   ├── memory/          # Memory components
│   ├── tags/            # Tag management
│   ├── ui/              # Base UI components
│   └── layout/          # Layout components
├── hooks/               # Custom React hooks
├── stores/              # Zustand state stores
├── lib/                 # Core utilities
├── utils/               # Business logic
├── pages/               # Route pages
└── App.tsx              # Main app with routing
```

## 🎨 Retro-Futuristic Design System

### Typography
- **Font**: JetBrains Mono (monospace)
- **Style**: Uppercase tracking, terminal-inspired

### Color Palette
- **Primary**: Cyan (#06B6D4)
- **Background**: Black (#000000)
- **Text**: Cyan variations (#D1FAE5, #6EE7B7)
- **Borders**: Cyan with transparency

### Visual Effects
- Grid pattern background
- Glow effects on interactive elements
- Scan line overlay (CRT aesthetic)
- Backdrop blur on cards

## 🔮 Future Enhancements

- [ ] Gallery and timeline views
- [ ] Bulk memory import
- [ ] Memory sharing via links
- [ ] Tag hierarchies (parent/child)
- [ ] Advanced search and filters
- [ ] Export as JSON/ZIP
- [ ] AI-powered auto-tagging
- [ ] Location-based features (using PostGIS)
- [ ] 3D graph visualization

## 📄 License

MIT License - Feel free to use this as a template for your own projects

---

**Built with** Vite + React + TypeScript + Supabase
**Design Inspired by** 80s/90s sci-fi, terminal interfaces, and knowledge graphs
