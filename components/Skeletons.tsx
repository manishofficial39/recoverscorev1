'use client';

/**
 * Reusable loading skeleton patterns for RecoverScore pages.
 * Uses rs-skeleton class from globals.css for shimmer animation.
 */

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="rs-skeleton h-6 w-32 rounded" />
          <div className="rs-skeleton h-4 w-48 rounded mt-2" />
        </div>
        <div className="flex gap-2">
          <div className="rs-skeleton h-9 w-24 rounded-[var(--radius-md)]" />
          <div className="rs-skeleton h-9 w-32 rounded-[var(--radius-md)]" />
        </div>
      </div>

      {/* Hero row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-3 rs-card p-6 flex flex-col items-center">
          <div className="rs-skeleton h-3 w-20 rounded mb-4" />
          <div className="rs-skeleton h-24 w-24 rounded-2xl" />
          <div className="rs-skeleton h-3 w-16 rounded mt-4" />
        </div>
        <div className="lg:col-span-2 flex flex-col gap-3">
          {[1,2,3].map((i) => (
            <div key={i} className="rs-card p-4 flex-1">
              <div className="rs-skeleton h-3 w-16 rounded" />
              <div className="rs-skeleton h-8 w-12 rounded mt-2" />
              <div className="rs-skeleton h-3 w-20 rounded mt-2" />
            </div>
          ))}
        </div>
        <div className="lg:col-span-7 rs-card p-5">
          <div className="rs-skeleton h-3 w-24 rounded" />
          <div className="rs-skeleton h-[200px] w-full rounded mt-3" />
        </div>
      </div>

      {/* Radar + domains */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rs-card p-5">
          <div className="rs-skeleton h-3 w-28 rounded" />
          <div className="rs-skeleton h-[240px] w-full rounded mt-3" />
        </div>
        <div className="space-y-2">
          {[1,2,3,4,5].map((i) => (
            <div key={i} className="rs-card p-3 flex items-center gap-3">
              <div className="rs-skeleton h-8 w-8 rounded-[var(--radius-sm)]" />
              <div className="flex-1">
                <div className="rs-skeleton h-3 w-32 rounded" />
                <div className="rs-skeleton h-2 w-full rounded mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="rs-skeleton h-6 w-48 rounded" />
      <div className="rs-skeleton h-4 w-72 rounded" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="rs-card p-4">
            <div className="flex items-center gap-3">
              <div className="rs-skeleton h-8 w-8 rounded-full" />
              <div className="flex-1">
                <div className="rs-skeleton h-4 w-3/4 rounded" />
                <div className="rs-skeleton h-3 w-1/2 rounded mt-2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rs-card p-5" aria-busy="true">
      <div className="rs-skeleton h-4 w-3/4 rounded" />
      <div className="rs-skeleton h-3 w-1/2 rounded mt-3" />
      <div className="rs-skeleton h-3 w-2/3 rounded mt-2" />
    </div>
  );
}
