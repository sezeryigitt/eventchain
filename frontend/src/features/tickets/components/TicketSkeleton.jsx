import React from 'react';

const TicketSkeleton = () => {
  return (
    <div className="mb-8">
      {/* Section Title Skeleton */}
      <div className="mb-3 flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-gray-200 animate-pulse"></div>
        <div className="h-5 w-32 bg-gray-200 rounded animate-pulse"></div>
      </div>
      
      {/* Ticket Card Skeleton */}
      <div className="space-y-5">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-gray-200 bg-white p-4 animate-pulse"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex-1 space-y-3">
                {/* Event Title */}
                <div className="h-7 bg-gray-200 rounded w-3/4"></div>
                
                {/* Date & Location */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-48"></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-40"></div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-3">
                {/* Status Chip */}
                <div className="h-7 w-24 bg-gray-200 rounded-full"></div>
                {/* Button */}
                <div className="h-10 w-40 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
            
            {/* Ticket Type Row */}
            <div className="rounded-xl border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="h-5 bg-gray-200 rounded w-32 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-48"></div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-11 w-36 bg-gray-200 rounded-lg"></div>
                  <div className="h-10 w-10 bg-gray-200 rounded-lg"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TicketSkeleton;
