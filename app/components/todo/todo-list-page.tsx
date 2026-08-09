"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import DeleteConfirmModal from "@/app/components/todo/delete-confirm-modal";
import TodoFormModal from "@/app/components/todo/todo-form-modal";
import type { PaginatedTodos, Todo } from "@/types/todo";
import type { TodoFieldErrors } from "@/lib/validations/todo";

type ApiErrorResponse = {
  error?: string;
  fieldErrors?: TodoFieldErrors;
};

async function parseApiFieldErrors(response: Response) {
  const data = (await response.json().catch(() => ({}))) as ApiErrorResponse;
  return data.fieldErrors;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

type TodoListPageProps = {
  initialData: PaginatedTodos;
};

export default function TodoListPage({ initialData }: TodoListPageProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState<Todo | null>(null);

  const { data: todos, pagination } = initialData;
  const { page, totalPages, total } = pagination;

  function openCreateModal() {
    setFormMode("create");
    setSelectedTodo(null);
    setFormOpen(true);
  }

  function openEditModal(todo: Todo) {
    setFormMode("edit");
    setSelectedTodo(todo);
    setFormOpen(true);
  }

  function openDeleteModal(todo: Todo) {
    setTodoToDelete(todo);
    setDeleteOpen(true);
  }

  async function handleFormSubmit(values: {
    title: string;
    completed?: boolean;
  }): Promise<TodoFieldErrors | void> {
    setSubmitting(true);
    setError(null);

    try {
      if (formMode === "create") {
        const response = await fetch("/api/todos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: values.title }),
        });

        if (!response.ok) {
          const fieldErrors = await parseApiFieldErrors(response);
          if (fieldErrors) {
            return fieldErrors;
          }

          throw new Error("Failed to create todo");
        }

        setFormOpen(false);
        setSelectedTodo(null);
        router.push("/todo?page=1");
        router.refresh();
        return;
      }

      if (selectedTodo) {
        const response = await fetch(`/api/todos/${selectedTodo.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: values.title,
            completed: values.completed ?? false,
          }),
        });

        if (!response.ok) {
          const fieldErrors = await parseApiFieldErrors(response);
          if (fieldErrors) {
            return fieldErrors;
          }

          throw new Error("Failed to update todo");
        }

        setFormOpen(false);
        setSelectedTodo(null);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!todoToDelete) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/todos/${todoToDelete.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete todo");
      }

      setDeleteOpen(false);
      setTodoToDelete(null);

      const nextPage = todos.length === 1 && page > 1 ? page - 1 : page;
      router.push(nextPage > 1 ? `/todo?page=${nextPage}` : "/todo");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Todos</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage todos with pagination, modals, and detail view.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Create Todo
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {todos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-sm text-gray-500">
                    No todos found. Create your first todo.
                  </td>
                </tr>
              ) : (
                todos.map((todo) => (
                  <tr key={todo.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {todo.title}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          todo.completed
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {todo.completed ? "Completed" : "Pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(todo.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/todo/${todo.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(todo)}
                          className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDeleteModal(todo)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">
            Showing page {page} of {totalPages} ({total} total)
          </p>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Link
                href={page - 1 > 1 ? `/todo?page=${page - 1}` : "/todo"}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-400 opacity-50">
                <ChevronLeft className="h-4 w-4" />
                Previous
              </span>
            )}
            {page < totalPages ? (
              <Link
                href={`/todo?page=${page + 1}`}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-400 opacity-50">
                Next
                <ChevronRight className="h-4 w-4" />
              </span>
            )}
          </div>
        </div>
      </div>

      <TodoFormModal
        open={formOpen}
        mode={formMode}
        todo={selectedTodo}
        submitting={submitting}
        onClose={() => {
          setFormOpen(false);
          setSelectedTodo(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmModal
        open={deleteOpen}
        todo={todoToDelete}
        submitting={submitting}
        onClose={() => {
          setDeleteOpen(false);
          setTodoToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
      />
    </main>
  );
}
