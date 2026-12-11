# 🍽️ Restaurant Management System

A complete, professional restaurant management website — with separate dashboards for the admin/developer, owner, and staff, plus a cinematic customer menu with online ordering and table booking.

**Stack:** Frontend **React + TypeScript (Vite)** • Backend **Node.js + TypeScript (Express)** • Demo data (in-memory store, no database needed to try it)

## 🌐 Live Demo

**[restaurant-management-system-bice-eight.vercel.app](https://restaurant-management-system-bice-eight.vercel.app)** — the frontend is live on Vercel and runs on built-in demo data (the backend is not deployed yet).

## 📸 Screenshots

**Role picker** — choose Admin / Developer, Owner, Employee / Staff or Customer.

![Role picker](screenshots/01-role-picker.svg)

**Customer menu** — premium steaks first, with Deshi, Seafood, Biryani, Chinese, Indian, European and more.

![Customer menu](screenshots/02-customer-menu.svg)

**Dish 3D view — Kala Bhuna** — click any dish and it comes forward large with rising steam.

![Kala Bhuna dish 3D overlay](screenshots/03-dish-3d-overlay.svg)

**Owner dashboard** — view-only profit/loss, sales, orders and kitchen stock.

![Owner dashboard](screenshots/04-owner-dashboard.svg)

**Admin / Developer dashboard** — full control of settings, users, menu, staff, resellers and system.

![Admin dashboard](screenshots/05-admin-dashboard.svg)

**Staff dashboard** — live orders moving from new to preparing, ready and served.

![Staff dashboard](screenshots/06-staff-dashboard.svg)

## ✨ Features

| Who | What they get |
|---|---|
| 🛠️ **Admin / Developer** | Full control — site settings, users & roles, menu, staff, resellers, inventory, tables, bookings, system + CCTV placeholder |
| 👑 **Owner** | View-only accounts — profit/loss, today's sales, total orders, kitchen stock, total stock value, revenue vs expense |
| 🧑‍🍳 **Employee / Staff** | Live orders (new → preparing → ready → served), who ordered what, quantities, table status board (free / new guests / new order / eating / needs cleaning), advance seat bookings |
| 🍽️ **Customer** | Large scrollable menu (55 items), click any dish to open it large in a 3D-style view with realistic rising steam, reviews, Google Maps location, cart & ordering, advance seat/table booking |

More highlights:

- Full-screen layout with a slide-in left menu and profile/role switcher
- Premium steaks, seafood, chingri and beef curry featured first in the All menu
- Deshi, Biryani, Chinese, Indian, European, Burger, Pizza, Dessert and Drinks categories
- Realistic animated steam on hot dishes; steak sizzle sound (WebAudio, no audio file)
- Customer reviews and an embedded Google Map with directions
- Fully customizable restaurant name, logo, address, map, colors and photos
- Reseller commission tracking, orders with printable invoices, inventory with low-stock alerts
- All menu photos are stored locally in the project, so they always load
- Footer: Restaurant Management System © [Munjurul](https://munjurul.vercel.app)

## 🚀 How to run

### 1. Backend (port 5000)

```bash
cd backend
npm install
npm run build
npm start
# test: http://localhost:5000/api/health
```

### 2. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
# open http://localhost:5173
```

The frontend talks to the backend at `http://localhost:5000` by default. To change it, create `frontend/.env` with:

```text
VITE_API_URL=http://localhost:5000
```

If the backend is not running, the site still works with built-in demo data.

### 3. Build for production

```bash
cd frontend && npm run build   # outputs to frontend/dist/
```

## 📁 Folder structure

```text
restaurant-management-system/
├── frontend/                 # React + TypeScript (Vite)
│   ├── public/menu/          # Local food photos (always load)
│   └── src/
│       ├── data/seed.ts      # Types, demo data + API helper (with backend fallback)
│       ├── context/         # Customization settings (localStorage)
│       ├── components/      # Shared UI components
│       ├── pages/
│       │   ├── dashboards.tsx  # Admin, Owner (view-only), Staff dashboards
│       │   ├── customer.tsx    # Menu, 3D food view, cart, booking, map, reviews
│       │   └── manage.tsx      # Menu, inventory, orders/billing, staff, resellers, settings
│       ├── App.tsx           # Role picker + full-screen layout + left slide navigation
│       └── index.css         # All styling, including 3D transforms
├── backend/                  # Node.js + TypeScript (Express)
│   ├── Procfile              # Start command for Railway/Heroku-style hosts
│   ├── .env.example          # PORT, FRONTEND_ORIGINS
│   └── src/
│       ├── index.ts          # Entry point (reads PORT, starts server)
│       ├── app.ts            # Express app: CORS + JSON + route mounting
│       ├── types/index.ts    # Shared TypeScript interfaces
│       ├── data/store.ts     # In-memory demo store
│       └── routes/           # One file per resource (menu, orders, inventory, ...)
├── render.yaml               # Render blueprint for the backend
└── README.md
```

## 🔌 API endpoints (backend)

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/health` | Server status |
| GET/POST/PUT/DELETE | `/api/menu` | Menu items |
| GET/POST | `/api/orders` | Orders (+ PATCH `/api/orders/:id/status`) |
| GET/PATCH | `/api/inventory` | Stock |
| GET/POST | `/api/staff` | Staff |
| GET/POST/DELETE | `/api/resellers` | Resellers |
| GET/PATCH | `/api/tables` | Table status |
| GET/POST | `/api/bookings` | Seat bookings |
| GET | `/api/stats` | Revenue, top sellers, low stock, staff performance |
| GET/POST | `/api/reviews` | Customer reviews with validation |

## 🌐 Deploy (go live)

1. **Backend on Render** — New → Blueprint → select this repo (`render.yaml` is included), or create a Web Service with root directory `backend`, build `npm install && npm run build`, start `npm start`. Set `FRONTEND_ORIGINS` to your frontend URL. Health check: `/api/health`.
2. **Frontend on Vercel** — import the repo, set **Root Directory** to `frontend`, framework Vite, and add env var `VITE_API_URL` = your backend URL (no trailing slash, no `/api`).
3. Redeploy the frontend after setting the env var. CORS already allows `localhost:5173` and `https://*.vercel.app`.

## 📱 Mobile app

The frontend is a responsive web app. It can be wrapped with **Capacitor** (`npm i @capacitor/core @capacitor/cli @capacitor/android`, `npx cap init`, `npx cap add android`, `npx cap sync`) to produce an Android APK. No separate app code is needed.

## ⚠️ Honest limitations

- **Demo data only** — the backend keeps data in memory; restarting it resets orders/bookings to the seed data. For real use, add a database (MongoDB/PostgreSQL).
- **No real login/auth** — the role picker is a demo switcher. Add JWT auth before selling to real restaurants.
- **No real payments** — billing shows cash/card/bKash labels only; no payment gateway is connected.
- **CCTV is a placeholder** — the section exists in the Admin dashboard; real camera stream URLs must be added later.

## 📄 License

This project is licensed under the [MIT License](LICENSE).

----

Built by [Munjurul](https://munjurul.vercel.app)
