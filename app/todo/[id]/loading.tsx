import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-8">
      <Link
        href="/todo"
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to todos
      </Link>

      <div className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white p-8 text-gray-500 shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading todo...
      </div>
    </main>
  );
}
