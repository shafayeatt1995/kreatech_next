import { NextResponse } from "next/server";
import { getTodos } from "@/lib/todos";
import { prisma } from "@/lib/prisma";
import {
  createTodoSchema,
  validationErrorResponse,
} from "@/lib/validations/todo";

function databaseErrorResponse(error: unknown) {
  console.error("[GET /api/todos]", error);

  const message =
    error instanceof Error ? error.message : "Database request failed";

  if (
    message.includes("denied access") ||
    message.includes("pool timeout") ||
    message.includes("ECONNREFUSED") ||
    message.includes("ENOTFOUND")
  ) {
    return NextResponse.json(
      {
        error:
          "Database connection failed. Verify DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME, then run bun run db:push.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ error: "Failed to load todos" }, { status: 500 });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number(searchParams.get("limit")) || 10),
  );

  try {
    const result = await getTodos(page, limit);
    return NextResponse.json(result);
  } catch (error) {
    return databaseErrorResponse(error);
  }
}

export async function POST(request: Request) {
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

  const parsed = createTodoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(validationErrorResponse(parsed.error), {
      status: 400,
    });
  }

  try {
    const todo = await prisma.todo.create({
      data: { title: parsed.data.title },
    });

    return NextResponse.json(
      {
        ...todo,
        createdAt: todo.createdAt.toISOString(),
        updatedAt: todo.updatedAt.toISOString(),
      },
      { status: 201 },
    );
  } catch (error) {
    return databaseErrorResponse(error);
  }
}
