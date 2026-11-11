import React from 'react';

/**
 * Shared empty state display for admin tables and filtered lists.
 */
export default function AdminEmptyState({
  icon = 'inbox',
  title = 'Məlumat tapılmadı',
  description = '',
  action = null
}) {
  return (
    <div className="admin-card p-10 text-center flex flex-col items-center justify-center gap-2.5">
      <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
        <span className="material-symbols-outlined text-[22px]">{icon}</span>
      </div>
      <div className="text-[14px] font-semibold text-slate-800">{title}</div>
      {description && (
        <p className="text-[12px] text-slate-500 max-w-md m-0">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

