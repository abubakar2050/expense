import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import { join } from "path";

export const categories = ["food", "transport", "utilities", "other"] as const;
export type ExpenseCategory = (typeof categories)[number];

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  createdAt: string;
}

const dataDir = join(process.cwd(), "data");
mkdirSync(dataDir, { recursive: true });

const db = new Database(join(dataDir, "expenses.db"), {
  fileMustExist: false,
});

const schema = `
CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  amount REAL NOT NULL CHECK (amount > 0),
  category TEXT NOT NULL,
  date TEXT NOT NULL,
  createdAt TEXT NOT NULL
);
`;

db.exec(schema);

function isValidCategory(value: unknown): value is ExpenseCategory {
  return typeof value === "string" && categories.includes(value as ExpenseCategory);
}

function isValidIsoDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    !Number.isNaN(Date.parse(value)) &&
    /^\\d{4}-\\d{2}-\\d{2}$/.test(value)
  );
}

export function getExpenses(category?: ExpenseCategory): Expense[] {
  if (category) {
    return db
      .prepare("SELECT * FROM expenses WHERE category = ? ORDER BY date DESC, createdAt DESC")
      .all(category) as Expense[];
  }

  return db
    .prepare("SELECT * FROM expenses ORDER BY date DESC, createdAt DESC")
    .all() as Expense[];
}

export function getExpenseById(id: string): Expense | undefined {
  return db.prepare("SELECT * FROM expenses WHERE id = ?").get(id) as Expense | undefined;
}

export function createExpense(payload: {
  title: unknown;
  amount: unknown;
  category: unknown;
  date: unknown;
}): Expense {
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const amount = Number(payload.amount);
  const category = payload.category;
  const date = typeof payload.date === "string" ? payload.date : "";

  if (!title) {
    throw new Error("Title is required.");
  }

  if (Number.isNaN(amount) || amount <= 0) {
    throw new Error("Amount must be a positive number.");
  }

  if (!isValidCategory(category)) {
    throw new Error("Category must be one of food, transport, utilities, or other.");
  }

  if (!isValidIsoDate(date)) {
    throw new Error("Date must be a valid YYYY-MM-DD value.");
  }

  const expense: Expense = {
    id: crypto.randomUUID(),
    title,
    amount,
    category,
    date,
    createdAt: new Date().toISOString(),
  };

  db.prepare(
    "INSERT INTO expenses (id, title, amount, category, date, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(expense.id, expense.title, expense.amount, expense.category, expense.date, expense.createdAt);

  return expense;
}

export function deleteExpense(id: string): boolean {
  const result = db.prepare("DELETE FROM expenses WHERE id = ?").run(id);
  return result.changes > 0;
}
