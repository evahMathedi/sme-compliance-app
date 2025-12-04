export default function RegulationLoading() {
  return (
    <div className="max-w-3xl space-y-6 animate-pulse">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-6 w-64 bg-slate-200 rounded" />
        <div className="h-4 w-80 bg-slate-100 rounded" />
      </div>

      {/* Card */}
      <div className="rounded-lg border p-4 space-y-4">
        <div className="h-4 w-32 bg-slate-200 rounded" />
        <div className="h-6 w-64 bg-slate-200 rounded" />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="h-3 w-20 bg-slate-100 rounded mb-2" />
            <div className="h-4 w-32 bg-slate-200 rounded" />
          </div>

          <div>
            <div className="h-3 w-20 bg-slate-100 rounded mb-2" />
            <div className="h-4 w-32 bg-slate-200 rounded" />
          </div>

          <div>
            <div className="h-3 w-28 bg-slate-100 rounded mb-2" />
            <div className="h-4 w-40 bg-slate-200 rounded" />
          </div>
        </div>

        {/* Button skeleton */}
        <div className="pt-4">
          <div className="h-10 w-40 bg-slate-200 rounded" />
        </div>
      </div>
    </div>
  );
}
