# FinanceOS — React Frontend

Finance dashboard frontend built with React + Vite + Tailwind CSS.
Connects to the Spring Boot backend running on `http://localhost:8080`.

---

## Tech Stack
- React 18
- Vite 5
- Tailwind CSS 3
- React Router v6
- Axios
- Recharts (charts)
- Lucide React (icons)

---

## Setup & Run

### 1. Install dependencies
```bash
npm install
```

### 2. Start the backend first
Make sure your Spring Boot app is running on port 8080.

### 3. Start the frontend
```bash
npm run dev
```

Opens at: http://localhost:3000

The Vite dev server proxies all `/api` requests to `http://localhost:8080`
so there are no CORS issues during development.

---

## Pages & Role Access

| Page | VIEWER | ANALYST | ADMIN |
|---|:---:|:---:|:---:|
| Login | ✓ | ✓ | ✓ |
| Dashboard (summary, charts) | ✓ | ✓ | ✓ |
| Recent transactions widget | ✗ | ✓ | ✓ |
| Transactions list + filters | ✗ | ✓ | ✓ |
| Create / Edit / Delete transactions | ✗ | ✗ | ✓ |
| Users management | ✗ | ✗ | ✓ |

---

## Build for Production

```bash
npm run build
```

Output goes to `dist/`. Deploy that folder to any static host
(Netlify, Vercel, Nginx, etc.).

For production, update `vite.config.js` proxy target OR set
`VITE_API_BASE_URL` to point to your deployed backend URL.

---

## Test Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@finance.com | password |
| Analyst | analyst@finance.com | password |
| Viewer | viewer@finance.com | password |
