import React from "react";

export default function PageSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-24 animate-pulse">
      {/* Header Skeleton */}
      <div className="h-8 bg-slate-200 rounded-md w-1/3 mb-6"></div>
      <div className="h-4 bg-slate-200 rounded-md w-1/2 mb-10"></div>

      {/* Grid Skeleton Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="flex flex-col space-y-3">
            <div className="h-48 bg-slate-200 rounded-2xl w-full"></div>
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    </div>
  );
}