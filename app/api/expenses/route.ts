import { NextResponse } from "next/server";
import { categories, createExpense, getExpenses } from "@/lib/db";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");

  if (category && !categories.includes(category as typeof categories[number])) {
    return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  }

  const expenses = getExpenses(category as typeof categories[number] | undefined);
  return NextResponse.json(expenses);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  try {
    const expense = createExpense(body as {
      title: unknown;
      amount: unknown;
      category: unknown;
      date: unknown;
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Validation failed." }, { status: 400 });
  }
}

export async function PUT() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
