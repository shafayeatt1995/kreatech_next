const SKELETON_ROWS = 10;

const titleWidths = ["w-48", "w-56", "w-40", "w-52", "w-44", "w-36", "w-64", "w-48", "w-44", "w-40"];

export default function TodoTableSkeleton() {
  return (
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
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <tr key={index} className="animate-pulse">
                <td className="px-6 py-4">
                  <div className={`h-4 rounded bg-gray-200 ${titleWidths[index]}`} />
                </td>
                <td className="px-6 py-4">
                  <div className="h-6 w-20 rounded-full bg-gray-200" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-4 w-32 rounded bg-gray-200" />
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <div className="h-7 w-16 rounded-lg bg-gray-200" />
                    <div className="h-7 w-14 rounded-lg bg-gray-200" />
                    <div className="h-7 w-16 rounded-lg bg-gray-200" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-gray-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-4 w-56 animate-pulse rounded bg-gray-200" />
        <div className="flex items-center gap-2">
          <div className="h-9 w-24 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-9 w-20 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
