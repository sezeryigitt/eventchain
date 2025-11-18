import React from 'react';

export default function EventCardSkeleton() {
  return (
    <div className="group bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl shadow-lg overflow-hidden">
      {/* Image skeleton */}
      <div className="relative h-48 sm:h-56 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-600 animate-pulse">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-slate-500/20 to-transparent animate-shimmer" 
          style={{
            backgroundSize: '200% 100%',
            animation: 'shimmer 2s infinite'
          }}
        />
      </div>

      {/* Content skeleton */}
      <div className="p-4 sm:p-6 space-y-3">
        {/* Date skeleton */}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-300 dark:bg-slate-600 rounded animate-pulse" />
          <div className="h-4 bg-gray-300 dark:bg-slate-600 rounded w-36 animate-pulse" />
        </div>

        {/* Venue skeleton */}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-300 dark:bg-slate-600 rounded animate-pulse" />
          <div className="h-4 bg-gray-300 dark:bg-slate-600 rounded w-28 animate-pulse" />
        </div>

        {/* Price skeleton */}
        <div className="pt-2 border-t border-gray-200 dark:border-slate-600">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-300 dark:bg-slate-600 rounded animate-pulse" />
            <div className="h-5 bg-gray-300 dark:bg-slate-600 rounded w-24 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function EventCardSkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}
