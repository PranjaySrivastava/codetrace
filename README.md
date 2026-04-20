# ⬡ CodeTrace — Problem-Solving Practice Tracker

> A production-ready React application for competitive programmers who want to grow **systematically**, not just grind randomly.

---

## Problem Statement

Competitive programmers and interview preppers often solve dozens of problems on platforms like LeetCode, HackerRank, and Codeforces — but rarely track *why* they struggle. Without a structured journal, patterns in mistakes go unnoticed, weak topics never improve, and revision is ad-hoc.

**CodeTrace** solves this by providing a Personal Problem Journal with analytics-driven insights: track every solve, spot your weak areas automatically, and get a smart revision queue that tells you exactly what to practice next.

---

## ✦ Features

| Feature | Description |
|---|---|
| **Auth** | Firebase Email/Password + Google OAuth with persistent sessions |
| **Dashboard** | KPI cards, 14-day activity chart, difficulty pie, weak area preview |
| **Problem Logger** | Log title, URL, difficulty, tags, time taken, and markdown key learnings |
| **Problem Journal** | Full CRUD table with search, filter by difficulty/tag, inline edit, expand for learnings |
| **Analytics** | Topic frequency bar chart, speed radar, avg-time ranking, cumulative growth line chart |
| **Revision Queue** | Intelligent priority queue scored by weakness + staleness + difficulty |

---

## 🏗 Architecture

```
src/
├── components/         # Reusable UI: Sidebar, StatCard, ProblemForm, Skeletons, ErrorBoundary
├── context/            # AuthContext (Firebase auth state), ProblemsContext (global problem store)
├── hooks/              # useFirestore (generic data hook), useAnalytics (memoised computations)
├── pages/              # LoginPage, DashboardPage, LogPage, ProblemsPage, AnalyticsPage, RevisionPage
├── services/           # firebase.js — all Firebase SDK calls centralised here
└── index.css           # Tailwind + custom design tokens, skeleton animation
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+
- A [Firebase project](https://console.firebase.google.com) with **Authentication** and **Firestore** enabled

### 1. Clone & install

```bash
git clone https://github.com/your-username/codetrace.git
cd codetrace
npm install
```

### 2. Configure Firebase

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in your Firebase credentials:

```env
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_AUTH_DOMAIN=...
REACT_APP_FIREBASE_PROJECT_ID=...
REACT_APP_FIREBASE_STORAGE_BUCKET=...
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=...
REACT_APP_FIREBASE_APP_ID=...
```

### 3. Enable Firebase services

In the Firebase Console:
1. **Authentication** → Sign-in methods → Enable **Email/Password** and **Google**
2. **Firestore Database** → Create database in **production mode**
3. Add this Firestore security rule:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/problems/{problemId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 4. Run

```bash
npm start        # Development server at http://localhost:3000
npm run build    # Production build
```

---

## ⚙️ Advanced React Decisions (Viva Notes)

### Performance
- **`useMemo`** — All analytics computations (`useAnalytics.js`) are memoised. They only recalculate when the `problems` array reference changes, not on every render.
- **`useCallback`** — All event handlers passed as props (form submit, delete, toggle) are wrapped in `useCallback` to prevent unnecessary child re-renders.
- **`React.memo`** — `ProblemRow` in the journal is memoised so expanding one row doesn't re-render its siblings.

### Code Splitting
- **`React.lazy` + `Suspense`** — Every page component is lazily loaded. The initial JS bundle contains only the shell; page chunks are fetched on first navigation. This dramatically improves Time-To-Interactive.

### Hooks
- **`useRef`** — The `ProblemForm` uses `useRef` on the title input to auto-focus it on mount, enabling fast keyboard-first entry.
- **`useFirestore`** — A generic hook that wraps any async fetcher, tracking `loading`, `data`, and `error` state uniformly.
- **`useAnalytics`** — Custom hook that derives 6 analytics outputs from the raw problems array, all memoised.

### State Architecture
- **Context API** (not Redux) — The app has two orthogonal concerns: auth state and problem data. Two separate contexts (`AuthContext`, `ProblemsContext`) keep these independent and avoid a monolithic store.
- **Single source of truth** — `ProblemsContext` holds the canonical problem array in memory. All pages read from it, preventing duplicate Firestore fetches. The `fetched` flag ensures load-once behaviour.

### UX
- **Loading skeletons** — Shimmer placeholders match the layout of the real content, reducing perceived load time.
- **Error boundary** — Catches render-phase errors in the subtree and shows a recoverable fallback without crashing the whole app.
- **Toast notifications** — `react-hot-toast` provides non-blocking feedback for all CRUD actions.
- **Responsive design** — Mobile-first Tailwind layout with a hamburger drawer on small screens and a sticky sidebar on desktop.

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 (Functional Components) |
| Routing | React Router v6 |
| State | Context API + useReducer patterns |
| Backend | Firebase Auth + Firestore |
| UI | Tailwind CSS (dark mode) |
| Charts | Recharts |
| Notifications | react-hot-toast |
| Markdown | react-markdown |
| Date utils | date-fns |

---

## 📄 License

MIT — feel free to fork, extend, and make it your own.
