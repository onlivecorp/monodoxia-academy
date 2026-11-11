import React, { useState } from 'react';

const INITIAL_KEYWORDS = [
  { id: 1, keyword: 'fərdi inkişaf kursları', intent: 'Kommersiya', priority: 'Yüksək', difficulty: 'Orta' },
  { id: 2, keyword: 'psixologiya mərkəzi bakı', intent: 'Lokal / Xidmət', priority: 'Yüksək', difficulty: 'Aşağı' },
  { id: 3, keyword: 'kouçinq seansı', intent: 'Transaksional', priority: 'Yüksək', difficulty: 'Orta' },
  { id: 4, keyword: 'emosional zəka təlimi', intent: 'Məlumat', priority: 'Orta', difficulty: 'Aşağı' },
  { id: 5, keyword: 'monodoxia academy', intent: 'Brend', priority: 'Kritik', difficulty: 'Aşağı' },
  { id: 6, keyword: 'liderlik masterklası', intent: 'Tədbir', priority: 'Orta', difficulty: 'Orta' }
];

export default function KeywordTrackerModule() {
  const [keywords, setKeywords] = useState(INITIAL_KEYWORDS);
  const [newKeyword, setNewKeyword] = useState('');
  const [intent, setIntent] = useState('Məlumat');
  const [priority, setPriority] = useState('Orta');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    setKeywords(prev => [
      ...prev,
      {
        id: Date.now(),
        keyword: newKeyword.trim().toLowerCase(),
        intent,
        priority,
        difficulty: 'Orta'
      }
    ]);
    setNewKeyword('');
  };

  const handleDelete = (id) => {
    setKeywords(prev => prev.filter(k => k.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">manage_search</span>
            <span>Hədəf Açar Sözlər İzləyicisi (Keyword Tracker)</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Akademiyanın hədəflədiyi açar ifadələri təyin edin və onların kontent daxilində paylanmasını izləyin.
          </p>
        </div>
      </div>

      {/* Add Form */}
      <form onSubmit={handleAdd} className="bg-surface rounded-xl border border-outline-variant p-4 sm:p-6 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-secondary mb-3 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">add_circle</span>
          <span>Yeni Açar Söz Əlavə Et</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <input
              type="text"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              placeholder="Məs: fərdi kouçinq xidməti..."
              className="w-full px-3.5 py-2 rounded-lg border border-outline-variant bg-surface text-sm text-primary focus:border-secondary outline-none"
              required
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs font-medium text-primary focus:border-secondary outline-none cursor-pointer"
            >
              <option value="Məlumat">Məlumat (Informational)</option>
              <option value="Kommersiya">Kommersiya (Commercial)</option>
              <option value="Transaksional">Transaksional (Satış/Rezerv)</option>
              <option value="Brend">Brend (Navigational)</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface text-xs font-medium text-primary focus:border-secondary outline-none cursor-pointer"
            >
              <option value="Kritik">Kritik</option>
              <option value="Yüksək">Yüksək</option>
              <option value="Orta">Orta</option>
              <option value="Aşağı">Aşağı</option>
            </select>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition-all shrink-0 cursor-pointer"
            >
              Əlavə Et
            </button>
          </div>
        </div>
      </form>

      {/* Keywords Table */}
      <div className="bg-surface rounded-xl border border-outline-variant overflow-hidden shadow-xs">
        <div className="p-4 border-b border-outline-variant">
          <span className="text-xs font-bold text-primary uppercase tracking-wider">
            İzlənilən Açar Sözlər ({keywords.length})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
                <th className="py-2.5 px-4 font-semibold">Açar Söz</th>
                <th className="py-2.5 px-4 font-semibold">Axtarış İntenti</th>
                <th className="py-2.5 px-4 font-semibold">Prioritet</th>
                <th className="py-2.5 px-4 font-semibold text-right">Sil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {keywords.map((k) => (
                <tr key={k.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="py-3 px-4 font-medium text-primary font-mono">{k.keyword}</td>
                  <td className="py-3 px-4 text-on-surface-variant">{k.intent}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      k.priority === 'Kritik' || k.priority === 'Yüksək'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {k.priority}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(k.id)}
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
      </div>
    </div>
  );
}
