import { NextResponse } from "next/server";
import { deleteExpense } from "@/lib/db";

interface Params {
  params: {
    id: string;
  };
}

export async function DELETE(_request: Request, { params }: Params) {
  const deleted = deleteExpense(params.id);

  if (!deleted) {
    return NextResponse.json({ error: "Expense not found." }, { status: 404 });
  }

  return NextResponse.json({});
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
