import React from 'react';

export default function CharCounter({
  current = 0,
  min = 0,
  max = 60,
  label = 'Simvol'
}) {
  const isTooShort = current > 0 && current < min;
  const isOptimal = current >= min && current <= max;
  const isTooLong = current > max;

  let colorClass = 'text-outline';
  let badgeText = 'Boşdur';

  if (current > 0) {
    if (isOptimal) {
      colorClass = 'text-emerald-600 bg-emerald-50 border-emerald-200';
      badgeText = 'Optimal';
    } else if (isTooShort) {
      colorClass = 'text-amber-600 bg-amber-50 border-amber-200';
      badgeText = 'Qısadır';
    } else if (isTooLong) {
      colorClass = 'text-rose-600 bg-rose-50 border-rose-200';
      badgeText = `+${current - max} Çox uzun`;
    }
  }

  return (
    <div className="flex items-center gap-2 text-xs font-mono">
      <span className={`px-2 py-0.5 rounded-full border text-[11px] font-medium transition-colors ${colorClass}`}>
        {current}/{max} {label} ({badgeText})
      </span>
      <div className="w-16 h-1.5 bg-surface-container rounded-full overflow-hidden hidden sm:block">
        <div
          className={`h-full transition-all duration-300 ${
            isOptimal ? 'bg-emerald-500' : isTooLong ? 'bg-rose-500' : 'bg-amber-400'
          }`}
          style={{ width: `${Math.min(100, (current / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}
