import React, { useState, useEffect } from 'react';
import { SEOProvider, useSEOContext } from './core/SEOContext';
import { seoRegistry } from './core/registry';
import { registerDefaultSEOModules } from './core/registerAllModules';
import { useApp } from '../../context/AppContext';

// Ensure standard modules are registered
registerDefaultSEOModules();

function SEOAdminPanelContent() {
  const { hasPermission } = useApp();
  const [activeTab, setActiveTab] = useState('meta-manager');
  const modules = seoRegistry.getAll();

  // Filter modules based on user RBAC permissions if defined
  const allowedModules = modules.filter(m => {
    if (!m.permission) return true;
    return hasPermission ? hasPermission(m.permission) : true;
  });

  const currentModule = allowedModules.find(m => m.id === activeTab) || allowedModules[0];
  const ActiveComponent = currentModule ? currentModule.component : null;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#05224a] to-[#071326] text-white rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-radial from-[#c9a23a]/20 to-transparent blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#c9a23a]/30 text-[#e6c565] text-xs font-semibold tracking-wider uppercase mb-3">
            <span className="material-symbols-outlined text-[15px]">travel_explore</span>
            <span>Modular Technical SEO Suite v2</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
            SEO İdarəetmə Paneli
          </h1>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            Google, Bing və digər axtarış sistemləri üçün meta teqləri, yönləndirmələri (301), XML xəritələrini və struktur məlumatları (JSON-LD) kod dəyişmədən idarə edin.
          </p>
        </div>
      </div>

      {/* Modular Navigation Tabs Bar */}
      <div className="border-b border-outline-variant/80 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 min-w-max pb-1">
          {allowedModules.map((mod) => {
            const isActive = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveTab(mod.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-secondary text-white shadow-xs font-bold'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{mod.icon}</span>
                <span>{mod.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Module Container */}
      <div className="mt-4 transition-all duration-200">
        {ActiveComponent ? (
          <ActiveComponent />
        ) : (
          <div className="p-8 text-center text-xs text-on-surface-variant bg-surface rounded-xl border border-outline-variant">
            Bu modula giriş icazəniz yoxdur və ya modul tapılmadı.
          </div>
        )}
      </div>
    </div>
  );
}

export default function SEOAdminPanel() {
  return (
    <SEOProvider>
      <SEOAdminPanelContent />
    </SEOProvider>
  );
}
