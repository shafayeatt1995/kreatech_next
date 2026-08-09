import TodoTableSkeleton from "@/app/components/todo/todo-table-skeleton";

export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Todos</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage todos with pagination, modals, and detail view.
          </p>
        </div>
        <div className="h-10 w-32 animate-pulse rounded-lg bg-gray-200" />
      </div>

      <TodoTableSkeleton />
    </main>
  );
}
