import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const todoId = Number(id);

  if (Number.isNaN(todoId)) {
    return NextResponse.json({ error: "Invalid todo id" }, { status: 400 });
  }

  const body = await request.json();
  const data: { title?: string; completed?: boolean } = {};

  if (typeof body.title === "string") {
    const title = body.title.trim();
    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    data.title = title;
  }

  if (typeof body.completed === "boolean") {
    data.completed = body.completed;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  try {
    const todo = await prisma.todo.update({
      where: { id: todoId },
      data,
    });

    return NextResponse.json(todo);
  } catch {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const todoId = Number(id);

  if (Number.isNaN(todoId)) {
    return NextResponse.json({ error: "Invalid todo id" }, { status: 400 });
  }

  try {
    await prisma.todo.delete({
      where: { id: todoId },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }
}
