import React, { useState } from 'react';
import { useSEOContext } from '../../core/SEOContext';

export default function RedirectManagerModule() {
  const { seoRedirects, saveRedirect, deleteRedirect, loading } = useSEOContext();

  const [sourceUrl, setSourceUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [statusCode, setStatusCode] = useState(301);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    if (!sourceUrl || !targetUrl) return;

    const ok = await saveRedirect({
      id: editingId,
      source_url: sourceUrl.trim(),
      target_url: targetUrl.trim(),
      status_code: statusCode,
      is_active: 1
    });

    if (ok) {
      setSourceUrl('');
      setTargetUrl('');
      setStatusCode(301);
      setEditingId(null);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setSourceUrl(item.source_url);
    setTargetUrl(item.target_url);
    setStatusCode(item.status_code || 301);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setSourceUrl('');
    setTargetUrl('');
    setStatusCode(301);
  };

  // CSV Export
  const handleExportCSV = () => {
    if (!seoRedirects || seoRedirects.length === 0) return;
    const header = ['ID', 'Source URL', 'Target URL', 'Status Code', 'Active'];
    const rows = seoRedirects.map(r => [
      r.id,
      `"${r.source_url.replace(/"/g, '""')}"`,
      `"${r.target_url.replace(/"/g, '""')}"`,
      r.status_code,
      r.is_active
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [header.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `monodoxia_redirects_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Import
  const handleImportCSV = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target.result;
      const lines = text.split(/\r\n|\n/).filter(line => line.trim().length > 0);
      if (lines.length <= 1) return;

      // Skip header
      let importedCount = 0;
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.trim().replace(/^"|"$/g, ''));
        if (parts.length >= 2) {
          const src = parts[1] || parts[0];
          const tgt = parts[2] || parts[1];
          const code = parseInt(parts[3], 10) === 302 ? 302 : 301;
          if (src && tgt) {
            await saveRedirect({
              source_url: src,
              target_url: tgt,
              status_code: code,
              is_active: 1
            });
            importedCount++;
          }
        }
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const filteredList = (seoRedirects || []).filter(r =>
    (r.source_url || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.target_url || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">alt_route</span>
            <span>URL Yönləndirmələri İdarəetməsi (301 / 302 Redirects)</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Köhnə və ya dəyişdirilmiş linkləri yeni URL-lərə avtomatik yönləndirin, 404 xətalarını və SEO xallarının itirilməsini önləyin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-xs font-semibold text-primary flex items-center gap-1.5 transition-all cursor-pointer"
            title="Bütün yönləndirmələri CSV faylı olaraq endir"
          >
            <span className="material-symbols-outlined text-[16px] text-secondary">download</span>
            <span>CSV İxrac</span>
          </button>

          <label className="px-3.5 py-2 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-xs font-semibold text-primary flex items-center gap-1.5 transition-all cursor-pointer">
            <span className="material-symbols-outlined text-[16px] text-secondary">upload</span>
            <span>CSV İdxal</span>
            <input
              type="file"
              accept=".csv"
              onChange={handleImportCSV}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Add / Edit Form */}
      <form onSubmit={handleSave} className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-secondary mb-4 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">
            {editingId ? 'edit' : 'add_circle'}
          </span>
          <span>{editingId ? 'Yönləndirməni Redaktə Et' : 'Yeni Yönləndirmə Əlavə Et'}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5">
            <label className="text-xs font-semibold text-primary mb-1 block">
              Mənbə URL (Köhnə yol)
            </label>
            <input
              type="text"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="/kohne-link və ya /old-page"
              className="w-full px-3.5 py-2 rounded-lg border border-outline-variant bg-surface text-sm text-primary focus:border-secondary outline-none"
              required
            />
          </div>

          <div className="md:col-span-4">
            <label className="text-xs font-semibold text-primary mb-1 block">
              Hədəf URL (Yeni yol)
            </label>
            <input
              type="text"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="/yeni-link və ya https://..."
              className="w-full px-3.5 py-2 rounded-lg border border-outline-variant bg-surface text-sm text-primary focus:border-secondary outline-none"
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-xs font-semibold text-primary mb-1 block">
              Status Kodu
            </label>
            <select
              value={statusCode}
              onChange={(e) => setStatusCode(parseInt(e.target.value, 10))}
              className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs font-medium text-primary focus:border-secondary outline-none cursor-pointer"
            >
              <option value={301}>301 — Daimi Yönləndirmə (Tövsiyə olunan)</option>
              <option value={302}>302 — Müvəqqəti Yönləndirmə</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="px-4 py-2 rounded-lg border border-outline-variant text-xs font-semibold text-on-surface-variant hover:bg-surface-container transition-all cursor-pointer"
            >
              Ləğv et
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[16px]">save</span>
            <span>{editingId ? 'Yenilə' : 'Əlavə Et'}</span>
          </button>
        </div>
      </form>

      {/* Redirects Table */}
      <div className="bg-surface rounded-xl border border-outline-variant overflow-hidden shadow-xs">
        <div className="p-4 border-b border-outline-variant flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-primary uppercase tracking-wider">
              Yönləndirmələr Siyahısı ({filteredList.length})
            </span>
          </div>
          <div className="w-64 max-w-full">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="URL axtar..."
              className="w-full px-3 py-1.5 rounded-lg border border-outline-variant text-xs text-primary outline-none focus:border-secondary"
            />
          </div>
        </div>

        {filteredList.length === 0 ? (
          <div className="p-8 text-center text-xs text-on-surface-variant">
            Heç bir yönləndirmə tapılmadı. Yuxarıdakı form vasitəsilə əlavə edə bilərsiniz.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
                  <th className="py-2.5 px-4 font-semibold">Mənbə URL</th>
                  <th className="py-2.5 px-4 font-semibold">Hədəf URL</th>
                  <th className="py-2.5 px-4 font-semibold text-center">Status</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {filteredList.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-primary font-medium max-w-xs truncate">
                      {item.source_url}
                    </td>
                    <td className="py-3 px-4 font-mono text-secondary max-w-xs truncate">
                      {item.target_url}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status_code === 301
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {item.status_code}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="text-secondary hover:text-secondary/80 p-1 rounded-md hover:bg-surface-container cursor-pointer transition-colors"
                        title="Redaktə et"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Bu yönləndirməni silmək istədiyinizdən əminsiniz?')) {
                            deleteRedirect(item.id);
                          }
                        }}
                        className="text-rose-600 hover:text-rose-700 p-1 rounded-md hover:bg-rose-50 cursor-pointer transition-colors"
                        title="Sil"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
