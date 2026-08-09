import { NextResponse } from "next/server";
import { getTodoById } from "@/lib/todos";
import { prisma } from "@/lib/prisma";
import {
  updateTodoSchema,
  validationErrorResponse,
} from "@/lib/validations/todo";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const todo = await getTodoById(Number(id));

  if (!todo) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }

  return NextResponse.json(todo);
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const todoId = Number(id);

  if (Number.isNaN(todoId)) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: { title: "Invalid todo id" },
      },
      { status: 400 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: { title: "Invalid request body" },
      },
      { status: 400 },
    );
  }

  const parsed = updateTodoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(validationErrorResponse(parsed.error), {
      status: 400,
    });
  }

  try {
    const todo = await prisma.todo.update({
      where: { id: todoId },
      data: parsed.data,
    });

    return NextResponse.json({
      ...todo,
      createdAt: todo.createdAt.toISOString(),
      updatedAt: todo.updatedAt.toISOString(),
    });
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
