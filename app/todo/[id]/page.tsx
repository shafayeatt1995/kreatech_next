import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Circle } from "lucide-react";
import { getTodoById } from "@/lib/todos";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(value));
}

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const todo = await getTodoById(Number(id));

  if (!todo) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-8">
      <Link
        href="/todo"
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to todos
      </Link>

      <article className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
              Todo #{todo.id}
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-gray-900">
              {todo.title}
            </h1>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${
              todo.completed
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {todo.completed ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Circle className="h-4 w-4" />
            )}
            {todo.completed ? "Completed" : "Pending"}
          </span>
        </div>

        <dl className="mt-8 space-y-4 border-t border-gray-200 pt-6">
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-4 w-4 text-gray-400" />
            <div>
              <dt className="text-sm font-medium text-gray-500">Created</dt>
              <dd className="text-sm text-gray-900">{formatDate(todo.createdAt)}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-4 w-4 text-gray-400" />
            <div>
              <dt className="text-sm font-medium text-gray-500">Last updated</dt>
              <dd className="text-sm text-gray-900">{formatDate(todo.updatedAt)}</dd>
            </div>
          </div>
        </dl>
      </article>
    </main>
  );
}
