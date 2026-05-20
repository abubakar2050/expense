# Expense Tracker Assessment

A small full stack expense tracker built with Next.js App Router, TypeScript, and SQLite.

## Features

- Server Component renders the initial expense list
- API routes for `GET`, `POST`, and `DELETE` operations
- SQLite persistence using `better-sqlite3` and raw SQL
- Category filter and total spend calculation
- Optimistic UI for delete actions
- Client-side form submission without full page reload

## Setup

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Database

The app uses a local SQLite database at `data/expenses.db`.
The database file is created automatically when the app starts.

## Project structure

- `app/page.tsx` — server-rendered homepage and initial expense load
- `app/components/expense-dashboard.tsx` — interactive client dashboard
- `app/api/expenses/route.ts` — GET and POST expense API
- `app/api/expenses/[id]/route.ts` — DELETE expense API
- `lib/db.ts` — SQLite initialization and raw SQL helpers

## Notes and trade-offs

- I chose a minimal server/client split: the page is a Server Component and the dashboard is a Client Component for interactive filtering, adding, and deleting.
- The expense form sends raw JSON to the API and refreshes the visible list from the database after a successful add.
- The delete action is optimistic: the UI removes the row immediately and restores it if the backend fails.
- With more time I would add a small category totals chart and stronger UI validation messaging.
