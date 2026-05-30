# BuildAI — No-Code App Builder

A full-stack no-code platform powered by Claude AI, Supabase, and Next.js 14.

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
Copy `.env.local` and fill in your keys:
```bash
cp .env.local .env.local.example
```

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project → Settings → API |
| `ANTHROPIC_API_KEY` | console.anthropic.com → API Keys |
| `LIVEBLOCKS_SECRET_KEY` | liveblocks.io → dashboard |

### 3. Set up the database
```bash
# Option A: Supabase CLI
npx supabase init
npx supabase db push

# Option B: Copy-paste the SQL
# Open supabase/migrations/001_initial.sql in the Supabase SQL editor and run it
```

### 4. Run the dev server
```bash
npm run dev
# → http://localhost:3000
```

---

## 🏗️ Project Structure

```
buildai/
├── app/
│   ├── api/
│   │   ├── ai/generate/       ← Claude AI endpoint
│   │   └── projects/          ← CRUD projects
│   ├── auth/                  ← Login / signup pages
│   ├── builder/[id]/          ← Main builder page
│   ├── dashboard/             ← Projects list
│   └── templates/             ← Template gallery
├── components/
│   └── builder/
│       ├── Canvas.tsx          ← Drag-and-drop canvas (react-grid-layout)
│       ├── ComponentRenderer.tsx ← Renders each component type
│       ├── ComponentPanel.tsx  ← Left sidebar — add components
│       ├── PropertiesPanel.tsx ← Right sidebar — edit properties
│       ├── Toolbar.tsx         ← Top bar (device, undo, publish)
│       └── AIBar.tsx           ← AI chat bar at the bottom
├── lib/
│   ├── claude/generate.ts     ← Claude API integration
│   ├── hooks/useBuilder.ts    ← Zustand global state
│   └── supabase/              ← Supabase client helpers
├── types/index.ts             ← All TypeScript types
└── supabase/migrations/       ← SQL schema
```

---

## 🧩 How to Add a New Component Type

1. Add the type to `types/index.ts` → `ComponentType`
2. Add a render case in `components/builder/ComponentRenderer.tsx`
3. Add it to the panel in `components/builder/ComponentPanel.tsx`
4. Add default props in `getDefaultProps()`
5. Tell the AI about it in `lib/claude/generate.ts` → system prompt

---

## 🤖 How the AI Works

The AI bar sends the user's message + the current page state to `/api/ai/generate`.
Claude reads the canvas, decides what to do, and returns a JSON action:

```json
{
  "action": "add",
  "message": "Added a hero section with a heading and CTA button",
  "components": [
    { "id": "uuid", "type": "heading", "props": { "text": "Welcome" }, "x": 0, "y": 0, "w": 12, "h": 2 }
  ]
}
```

The frontend applies the changes directly to the canvas via Zustand.

---

## 🚢 Deploy to Vercel

```bash
npm install -g vercel
vercel
# Follow the prompts, add env vars in Vercel dashboard
```

---

## 📋 Next Features to Build

- [ ] Auth pages (login/signup with Supabase Auth UI)
- [ ] Template gallery with one-click clone
- [ ] Realtime collaboration (Liveblocks)
- [ ] Database table builder
- [ ] Preview mode (full-screen, no editing UI)
- [ ] Custom domain publishing
- [ ] Logic builder (if/then actions)
- [ ] API connector (REST/GraphQL)
