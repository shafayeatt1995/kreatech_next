"use client";

import { useState } from "react";
import { Loader2, Plus, Save, X } from "lucide-react";
import type { Todo } from "@/types/todo";
import {
  createTodoFormSchema,
  editTodoFormSchema,
  formatZodErrors,
  type TodoFieldErrors,
} from "@/lib/validations/todo";

type TodoFormModalProps = {
  open: boolean;
  mode: "create" | "edit";
  todo: Todo | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    title: string;
    completed?: boolean;
  }) => Promise<TodoFieldErrors | void>;
};

type TodoFormModalFormProps = Omit<TodoFormModalProps, "open">;

function TodoFormModalForm({
  mode,
  todo,
  submitting,
  onClose,
  onSubmit,
}: TodoFormModalFormProps) {
  const [title, setTitle] = useState(todo?.title ?? "");
  const [completed, setCompleted] = useState(todo?.completed ?? false);
  const [fieldErrors, setFieldErrors] = useState<TodoFieldErrors>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const schema = mode === "create" ? createTodoFormSchema : editTodoFormSchema;
    const parsed = schema.safeParse({ title, completed });

    if (!parsed.success) {
      setFieldErrors(formatZodErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    const serverErrors = await onSubmit(parsed.data);

    if (serverErrors) {
      setFieldErrors(serverErrors);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {mode === "create" ? "Create Todo" : "Edit Todo"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="todo-title"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Title
            </label>
            <input
              id="todo-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((current) => ({ ...current, title: undefined }));
                }
              }}
              placeholder="Enter todo title"
              className={`w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500 ${
                fieldErrors.title ? "border-red-500" : "border-gray-300"
              }`}
              autoFocus
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? "todo-title-error" : undefined}
            />
            {fieldErrors.title && (
              <p id="todo-title-error" className="mt-1 text-sm text-red-600">
                {fieldErrors.title}
              </p>
            )}
          </div>

          {mode === "edit" && (
            <div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={completed}
                  onChange={(event) => {
                    setCompleted(event.target.checked);
                    if (fieldErrors.completed) {
                      setFieldErrors((current) => ({
                        ...current,
                        completed: undefined,
                      }));
                    }
                  }}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Mark as completed
              </label>
              {fieldErrors.completed && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.completed}</p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === "create" ? (
                <Plus className="h-4 w-4" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {submitting ? "Saving..." : mode === "create" ? "Create" : "Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TodoFormModal({
  open,
  mode,
  todo,
  submitting,
  onClose,
  onSubmit,
}: TodoFormModalProps) {
  if (!open) {
    return null;
  }

  const formKey = mode === "edit" && todo ? `edit-${todo.id}` : "create";

  return (
    <TodoFormModalForm
      key={formKey}
      mode={mode}
      todo={todo}
      submitting={submitting}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}
