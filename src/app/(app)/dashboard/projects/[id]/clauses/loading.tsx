export default function ClausesLoading() {
  return (
    <div className="max-w-6xl space-y-6 animate-pulse">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-6 w-64 bg-slate-200 rounded" />
        <div className="h-4 w-96 bg-slate-100 rounded" />
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6">
        {/* Clause list skeleton */}
        <div className="rounded-lg border divide-y max-h-[70vh] overflow-y-auto">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="p-4 space-y-2">
              <div className="flex justify-between">
                <div className="h-4 w-48 bg-slate-200 rounded" />
                <div className="h-3 w-8 bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>

        {/* Detail panel skeleton */}
        <div className="rounded-lg border p-4 space-y-4 h-[70vh]">
          <div className="h-5 w-64 bg-slate-200 rounded" />
          <div className="h-3 w-32 bg-slate-100 rounded" />

          <div className="space-y-2 pt-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-4 w-full bg-slate-100 rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
