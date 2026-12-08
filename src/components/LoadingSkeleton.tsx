interface LoadingSkeletonProps {
  message: string;
  cards?: number;
}

export function LoadingSkeleton({message, cards = 3}: LoadingSkeletonProps) {
  return (
    <div className="space-y-4" role="status" aria-live="polite">
      <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50/50 px-4 py-3 text-sm text-teal-900">
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-teal-600 border-t-transparent shrink-0" />
        <span className="font-medium">{message}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({length: cards}).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 animate-pulse"
          >
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-5/6 rounded bg-slate-100" />
            <div className="h-3 w-2/3 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
