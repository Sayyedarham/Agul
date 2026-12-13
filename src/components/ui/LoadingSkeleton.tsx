import React from 'react';

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div className="space-y-3 animate-pulse">
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-24 rounded-[12px] border border-[#E5EAF0] bg-white p-5">
          <div className="h-3 w-24 rounded bg-[#E5EAF0]" />
          <div className="mt-4 h-6 w-16 rounded bg-[#E5EAF0]" />
        </div>
      ))}
    </div>
    <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 rounded bg-[#F5F7FA]" />
      ))}
    </div>
  </div>
);
