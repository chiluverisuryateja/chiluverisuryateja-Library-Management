# Athenaeum — Library Management React Frontend

A clean, responsive React + Vite frontend integrated directly with the live Django REST Framework backend on Render:

- **Live API:** `https://chiluverisuryateja-library-management.onrender.com`

## Features

- **Authentication**: Register, Login, Logout, and session persistence via DRF `TokenAuthentication` (`Authorization: Token <key>`).
- **Role-Based Access**: Dedicated member and admin navigation & route guards matching backend `user` / `admin` roles.
- **Book Catalog**: Real-time debounced search (title, author, ISBN), availability filters, grid/table toggle, detailed book view, and one-click borrow/return.
- **My Borrows**: Active loans with quick return actions and complete borrowing history.
- **Admin Console**: Overview metrics, add/edit/delete books (with modal validation & automatic availability preview), all registered users directory, and full borrow records ledger.
- **Responsive Design**: Collapsible mobile drawer navigation, crisp typography, accessible forms, toast notifications, and clean empty/loading states.

## Local Setup

> Requires **Node.js 18+** (install via `winget install OpenJS.NodeJS.LTS` on Windows).

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. Requests connect directly to `https://chiluverisuryateja-library-management.onrender.com` (and `/api` is also proxied via `vite.config.js`).

## Deploy on Vercel

1. Go to https://vercel.com and import **`chiluverisuryateja/chiluverisuryateja-Library-Management`**.
2. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build` (default)
   - **Output Directory:** `dist` (default)
3. Add Environment Variable (optional, already set as the default fallback in `src/api/client.js`):
   ```env
   VITE_API_BASE_URL=https://chiluverisuryateja-library-management.onrender.com
   ```
4. Click **Deploy**. SPA routing rewrites are handled automatically by `vercel.json`.
