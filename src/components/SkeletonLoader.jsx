export default function SkeletonLoader() {
  return (
    <div className="space-y-4 fade-in" aria-busy="true" aria-label="Loading weather data">
      {/* Main hero skeleton */}
      <div className="flex flex-col items-center py-2 space-y-3">
        <div className="skeleton-shimmer h-6 w-40 rounded-lg" />
        <div className="flex items-center gap-3">
          <div className="skeleton-shimmer w-16 h-16 rounded-full" />
          <div className="skeleton-shimmer h-14 w-28 rounded-xl" />
        </div>
        <div className="skeleton-shimmer h-4 w-32 rounded-md" />
        <div className="skeleton-shimmer h-3 w-48 rounded-md" />
      </div>

      {/* 2x2 stats skeleton */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white/8 rounded-xl p-3 sm:p-4 border border-white/10 space-y-2"
          >
            <div className="skeleton-shimmer h-3 w-16 rounded" />
            <div className="skeleton-shimmer h-7 w-20 rounded-md" />
          </div>
        ))}
      </div>

      {/* Hourly curve skeleton */}
      <div className="bg-white/8 rounded-xl p-3 sm:p-4 border border-white/10 space-y-3">
        <div className="flex justify-between items-center">
          <div className="skeleton-shimmer h-4 w-28 rounded" />
          <div className="skeleton-shimmer h-5 w-36 rounded-full" />
        </div>
        <div className="skeleton-shimmer h-24 w-full rounded-lg" />
        <div className="flex gap-2 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-shimmer h-20 flex-1 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Forecast rows skeleton */}
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-white/8 rounded-xl px-4 py-3 border border-white/10 flex items-center justify-between gap-3"
          >
            <div className="skeleton-shimmer h-4 w-16 rounded" />
            <div className="skeleton-shimmer h-6 w-6 rounded-full" />
            <div className="skeleton-shimmer h-2 flex-1 rounded-full" />
            <div className="skeleton-shimmer h-4 w-10 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
