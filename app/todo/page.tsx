import { getTodos } from "@/lib/todos";
import TodoListPage from "@/app/components/todo/todo-list-page";

type PageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  try {
    const initialData = await getTodos(page, 10);
    return <TodoListPage key={page} initialData={initialData} />;
  } catch (error) {
    console.error("[/todo]", error);

    return (
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-8">
        <h1 className="text-3xl font-semibold text-gray-900">Todos</h1>
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          Database connection failed. Verify `DB_HOST`, `DB_PORT`, `DB_USER`,
          `DB_PASSWORD`, and `DB_NAME`, then run `bun run db:push`.
        </p>
      </main>
    );
  }
}
