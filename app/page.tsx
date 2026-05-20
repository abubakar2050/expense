import type { Expense } from "@/lib/db";
import { getExpenses } from "@/lib/db";
import ExpenseDashboard from "./components/expense-dashboard";

export default function Home() {
  const initialExpenses: Expense[] = getExpenses();

  return (
    <main className="page-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Expense Tracker</p>
          <h1>Personal spending dashboard</h1>
          <p className="lead">
            Track your expenses in a single page app with a Server Component for the initial list, raw SQLite persistence, and optimistic delete behavior.
          </p>
        </div>
      </section>

      <ExpenseDashboard initialExpenses={initialExpenses} />
    </main>
  );
}
