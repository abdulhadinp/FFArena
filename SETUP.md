# FFArena — Setup Guide

This guide walks you through setting up the FFArena tournament platform from zero to running locally.

---

## Prerequisites

- Node.js 18+
- A free [Supabase](https://supabase.com) account
- npm (comes with Node)

---

## Step 1 — Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New project**, give it a name (e.g., `ffarena`), choose a region close to Nepal (e.g., Singapore), and set a strong database password
3. Wait ~1 minute for provisioning

---

## Step 2 — Run the Database Migration

1. In your Supabase project, go to **SQL Editor** (left sidebar)
2. Click **New query**
3. Open `supabase/migrations/0001_init.sql` from this project
4. Paste its entire contents into the SQL Editor
5. Click **Run**
6. Confirm you see "Success" — all tables, policies, and functions are created

> **Tip:** If you see any errors about existing objects, the migration has a safe `IF NOT EXISTS` / `CREATE OR REPLACE` pattern — just re-run after fixing any conflict.

---

## Step 3 — Set Up Environment Variables

1. Copy the example file:
   ```bash
   cp .env.local.example .env.local
   ```
2. Open `.env.local` and fill in:
   - **NEXT_PUBLIC_SUPABASE_URL** → Supabase Dashboard → Project Settings → API → Project URL
   - **NEXT_PUBLIC_SUPABASE_ANON_KEY** → Project Settings → API → `anon public` key
   - **SUPABASE_SERVICE_ROLE_KEY** → Project Settings → API → `service_role` key _(keep secret!)_
   - **NEXT_PUBLIC_APP_URL** → `http://localhost:3000` for local dev

> ⚠️ **Never commit `.env.local` to git.** It's already in `.gitignore`.

---

## Step 4 — Create the First Admin User

The first admin must be created manually. Here's how:

1. **Sign up** on the platform normally at `http://localhost:3000/signup`
   - Use your real email, a strong password, and your actual FF IGN / UID
2. After signup, go to your **Supabase Dashboard → Table Editor → profiles**
3. Find your row (match by username or email in auth.users)
4. Change the `role` column from `user` to `admin`
5. Click **Save**

You now have admin access at `http://localhost:3000/control/arena-ops`.

> **Security note:** The admin panel URL is obfuscated and returns 404 to non-admins. Never share this path publicly.

---

## Step 5 — Configure Platform Settings

Once logged in as admin:

1. Go to **Admin Panel → Settings** (`/control/arena-ops/settings`)
2. Set your **WhatsApp number** (with country code, e.g., `+9779812345678`)
3. Upload your **eSewa QR code**:
   - Supabase Dashboard → Storage → Create a **public bucket** named `public`
   - Upload your QR image
   - Copy its public URL
   - Paste it into **eSewa QR Image URL** and click Save

---

## Step 6 — Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Auth Configuration

In Supabase Dashboard → Authentication → URL Configuration:

- **Site URL**: `http://localhost:3000` (change to your Vercel URL in production)
- **Redirect URLs**: Add `http://localhost:3000/reset-password`

---

## Deploy to Vercel

1. Push the project to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add all env vars from `.env.local` in Vercel's Environment Variables settings
4. Update `NEXT_PUBLIC_APP_URL` to your Vercel URL
5. Update Supabase Auth → Site URL to your Vercel URL

---

## Notes & Defaults

| Decision | Default |
|---|---|
| Admin panel URL | `/control/arena-ops` |
| Admin panel for non-admins | Returns 404 (not login redirect) |
| Room ID/password access | Via `get_tournament_room_info()` RPC — confirmed participants only |
| Service role key | Server-side only (`SUPABASE_SERVICE_ROLE_KEY`, no `NEXT_PUBLIC_` prefix) |
| eSewa QR | Stored as URL in `admin_settings`, displayed at registration |
| Session persistence | Supabase default (7-day JWT) |
| Accent color | Emerald green (`#10b981`) |

---

## Folder Structure

```
freefire-platform/
├── src/
│   ├── app/
│   │   ├── (auth)/          # Login, signup, password reset
│   │   ├── (dashboard)/     # Dashboard, tournament detail, register, account
│   │   ├── control/
│   │   │   └── arena-ops/   # Admin CMS (role-guarded)
│   │   ├── api/             # Route handlers
│   │   └── page.tsx         # Public landing page
│   ├── components/
│   │   ├── ui/              # Button, Input, Badge, Modal, etc.
│   │   └── layout/          # Navbar, Footer, sidebars
│   ├── lib/supabase/        # Client, server, admin Supabase clients + types
│   └── middleware.ts        # Session refresh + auth guards
├── supabase/
│   └── migrations/
│       └── 0001_init.sql    # All tables, RLS, RPC, seed
├── .env.local.example
└── SETUP.md
```
