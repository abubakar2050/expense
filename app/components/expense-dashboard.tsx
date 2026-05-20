"use client";

import { useMemo, useState } from "react";
import type { Expense, ExpenseCategory } from "@/lib/db";

const categories: Array<ExpenseCategory | "all"> = ["all", "food", "transport", "utilities", "other"];

type DashboardProps = {
  initialExpenses: Expense[];
};

export default function ExpenseDashboard({ initialExpenses }: DashboardProps) {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [filter, setFilter] = useState<ExpenseCategory | "all">("all");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    title: "",
    amount: "",
    category: "food",
    date: new Date().toISOString().slice(0, 10),
  });

  const total = useMemo(
    () => expenses.reduce((sum, expense) => sum + expense.amount, 0),
    [expenses],
  );

  const visibleExpenses = filter === "all" ? expenses : expenses.filter((expense) => expense.category === filter);

  const fetchExpenses = async (category: ExpenseCategory | "all") => {
    const query = category === "all" ? "" : `?category=${encodeURIComponent(category)}`;
    const response = await fetch(`/api/expenses${query}`, { cache: "no-store" });

    if (!response.ok) {
      throw new Error("Unable to load expenses.");
    }

    return (await response.json()) as Expense[];
  };

  const handleFilterChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextFilter = event.target.value as ExpenseCategory | "all";
    setFilter(nextFilter);
    setErrorMessage(null);

    try {
      const nextExpenses = await fetchExpenses(nextFilter);
      setExpenses(nextExpenses);
    } catch (error) {
      setErrorMessage("Failed to apply filter. Please try again.");
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formState.title,
          amount: Number(formState.amount),
          category: formState.category,
          date: formState.date,
        }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload?.error ?? "Unable to save expense.");
      }

      const savedExpense = (await response.json()) as Expense;
      const nextExpenses = await fetchExpenses(filter);
      setExpenses(nextExpenses);
      setFormState((current) => ({ ...current, title: "", amount: "" }));
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unexpected error.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMessage(null);
    const previous = expenses;
    setExpenses((current) => current.filter((expense) => expense.id !== id));

    const response = await fetch(`/api/expenses/${encodeURIComponent(id)}`, { method: "DELETE" });

    if (!response.ok) {
      setExpenses(previous);
      setErrorMessage("Could not delete expense. Please try again.");
    }
  };

  return (
    <div className="dashboard">
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="panel-title">Total spend</p>
            <p className="total-value">${total.toFixed(2)}</p>
          </div>
          <div className="filter-row">
            <label htmlFor="category-filter">Filter by category</label>
            <select id="category-filter" value={filter} onChange={handleFilterChange}>
              {categories.map((categoryOption) => (
                <option key={categoryOption} value={categoryOption}>
                  {categoryOption === "all" ? "All categories" : categoryOption}
                </option>
              ))}
            </select>
          </div>
        </div>

        <form className="card" onSubmit={handleSubmit}>
          <div className="card-row">
            <div className="field">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                type="text"
                value={formState.title}
                onChange={handleInputChange}
                placeholder="Lunch, taxi, electricity"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="amount">Amount</label>
              <input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                min="0"
                value={formState.amount}
                onChange={handleInputChange}
                placeholder="12.50"
                required
              />
            </div>
          </div>

          <div className="card-row">
            <div className="field">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={formState.category} onChange={handleInputChange}>
                <option value="food">Food</option>
                <option value="transport">Transport</option>
                <option value="utilities">Utilities</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="date">Date</label>
              <input id="date" name="date" type="date" value={formState.date} onChange={handleInputChange} required />
            </div>
          </div>

          <div className="actions">
            <button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Add expense"}
            </button>
            <p className="small-text">New expenses are persisted to SQLite and displayed immediately.</p>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="panel-title">Expense history</p>
            <p className="small-text">Rows are updated optimistically when deleted.</p>
          </div>
        </div>

        {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

        {visibleExpenses.length === 0 ? (
          <div className="empty-state">
            <p>No expenses found for the selected filter.</p>
            <p className="small-text">Add your first expense to get started.</p>
          </div>
        ) : (
          <table className="expense-list">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Date</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visibleExpenses.map((expense) => (
                <tr key={expense.id} className="expense-row">
                  <td>{expense.title}</td>
                  <td>
                    <span className="tag">{expense.category}</span>
                  </td>
                  <td className="expense-amount">${expense.amount.toFixed(2)}</td>
                  <td>{expense.date}</td>
                  <td>
                    <button type="button" onClick={() => handleDelete(expense.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
