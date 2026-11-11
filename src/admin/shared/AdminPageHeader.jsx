import React from 'react';

/**
 * Standardized page header bar across admin tabs.
 */
export default function AdminPageHeader({ title, subtitle, actions = null }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 pb-3 border-b border-slate-200">
      <div>
        <h3 className="text-[18px] font-bold text-[#070f1e] font-serif m-0">{title}</h3>
        {subtitle && <p className="text-[12px] text-slate-500 mt-0.5 mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

