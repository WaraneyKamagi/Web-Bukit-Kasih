import { useState, useEffect, useMemo } from 'react';
import { adminService } from '../../services/api';

export default function UsersTab({ showToast }) {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('Semua');

  // State Konfigurasi Token API Groq
  const [aiConfig, setAiConfig] = useState({
    maskedApiKey: 'Memuat...',
    model: 'llama-3.3-70b-versatile',
    isConfigured: true,
  });
  const [newApiKey, setNewApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('llama-3.3-70b-versatile');
  const [isSavingKey, setIsSavingKey] = useState(false);

  const fetchUsersAndAIConfig = async () => {
    setIsLoading(true);
    try {
      const [usersData, aiData] = await Promise.all([
        adminService.getUsers().catch(() => []),
        adminService.getAIConfig().catch(() => null),
      ]);
      if (Array.isArray(usersData)) {
        setUsers(usersData);
      }
      if (aiData) {
        setAiConfig(aiData);
        if (aiData.model) setSelectedModel(aiData.model);
      }
    } catch (err) {
      console.error('Gagal memuat data pengguna & konfigurasi AI:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndAIConfig();
  }, []);

  const handleSaveGroqConfig = async (e) => {
    e.preventDefault();
    if (!newApiKey.trim() && !selectedModel) {
      if (showToast) showToast('Masukkan Token API Groq baru atau pilih model.', 'error');
      return;
    }

    setIsSavingKey(true);
    try {
      const res = await adminService.updateAIConfig({
        apiKey: newApiKey.trim(),
        model: selectedModel,
      });
      if (res?.config) {
        setAiConfig(res.config);
      }
      setNewApiKey('');
      if (showToast) {
        showToast(res?.message || 'Token API Groq berhasil diperbarui!', 'success');
      }
    } catch (err) {
      if (showToast) {
        showToast(err.message || 'Gagal memperbarui Token API Groq', 'error');
      }
    } finally {
      setIsSavingKey(false);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchRole = roleFilter === 'Semua' || u.role === roleFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [users, roleFilter, searchQuery]);

  const totalWisatawan = users.filter((u) => u.role === 'Wisatawan').length;
  const totalPengelola = users.filter((u) => u.role === 'Pengelola').length;

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* BAGIAN 1: Panel Manajemen Token API Groq */}
      <div className="glass-panel-light dark:glass-panel rounded-3xl p-6 md:p-8 border border-outline-variant/30 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/20 pb-5 mb-6">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 dark:bg-secondary/15 text-primary dark:text-secondary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">key</span>
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-lg font-bold text-on-surface">Manajemen Token API Groq (LLM Chatbot RAG)</h3>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                    aiConfig.isConfigured
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {aiConfig.isConfigured ? 'Token Aktif' : 'Mode Fallback'}
                </span>
              </div>
              <p className="text-xs text-subtext mt-1">
                Apabila kuota Token API Groq habis atau kedaluwarsa, Pengelola dapat langsung mengganti Token API baru di sini tanpa harus mengubah kode atau merestart server.
              </p>
            </div>
          </div>
          <div className="bg-surface-variant/40 dark:bg-white/5 px-4 py-2.5 rounded-2xl border border-outline-variant/20 text-xs shrink-0">
            <span className="text-[10px] text-subtext block uppercase font-semibold">Token Saat Ini (Tersamar):</span>
            <code className="font-mono font-bold text-primary dark:text-secondary-fixed">
              {aiConfig.maskedApiKey}
            </code>
          </div>
        </div>

        <form onSubmit={handleSaveGroqConfig} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6">
            <label className="block text-xs font-bold text-on-surface mb-1.5">
              Token API Groq Baru (<code className="text-primary">gsk_...</code>)
            </label>
            <input
              type="password"
              value={newApiKey}
              onChange={(e) => setNewApiKey(e.target.value)}
              placeholder="Tempel Token API Groq baru di sini (misal: gsk_xxxxxxxxxxxx)..."
              className="w-full p-3 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/25 text-xs text-on-surface focus:outline-none focus:border-primary"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-on-surface mb-1.5">Model LLM Groq</label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full p-3 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/25 text-xs text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Utama)</option>
              <option value="llama-3.1-8b-instant">llama-3.1-8b-instant (Cepat & Hemat Kuota)</option>
              <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={isSavingKey}
              className="w-full bg-primary hover:bg-primary/90 text-white py-3 px-5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              <span>{isSavingKey ? 'Menyimpan...' : 'Simpan Token API'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* BAGIAN 2: Ringkasan Statistik Pengguna */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel-light dark:glass-panel p-6 rounded-24 border border-outline-variant/20 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-subtext uppercase tracking-wider">Total Pengguna Terdaftar</span>
            <span className="material-symbols-outlined text-primary dark:text-secondary-fixed text-2xl">group</span>
          </div>
          <span className="text-3xl font-extrabold text-on-surface">{users.length}</span>
          <span className="block text-xs text-subtext mt-1">Akun tersimpan di database Supabase</span>
        </div>

        <div className="glass-panel-light dark:glass-panel p-6 rounded-24 border border-outline-variant/20 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-subtext uppercase tracking-wider">Akun Wisatawan</span>
            <span className="material-symbols-outlined text-emerald-500 text-2xl">hiking</span>
          </div>
          <span className="text-3xl font-extrabold text-on-surface">{totalWisatawan}</span>
          <span className="block text-xs text-emerald-600 dark:text-emerald-400 mt-1">Pengunjung & Peziarah</span>
        </div>

        <div className="glass-panel-light dark:glass-panel p-6 rounded-24 border border-outline-variant/20 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-subtext uppercase tracking-wider">Akun Pengelola (Admin)</span>
            <span className="material-symbols-outlined text-amber-500 text-2xl">admin_panel_settings</span>
          </div>
          <span className="text-3xl font-extrabold text-on-surface">{totalPengelola}</span>
          <span className="block text-xs text-amber-600 dark:text-amber-400 mt-1">Administrator Sistem</span>
        </div>
      </div>

      {/* BAGIAN 3: Tabel Daftar Pengguna Sistem (View Pengguna) */}
      <div className="glass-panel-light dark:glass-panel rounded-3xl p-6 md:p-8 border border-outline-variant/30 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-on-surface">Daftar Pengguna Sistem (Users View)</h3>
            <p className="text-xs text-subtext">
              Menampilkan data akun Wisatawan dan Pengelola yang terdaftar di portal Bukit Kasih Kanonang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-subtext text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau email..."
                className="pl-9 pr-4 py-2 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/20 text-xs text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            {/* Filter Role */}
            <div className="flex gap-1.5 bg-surface-variant/40 dark:bg-white/5 p-1 rounded-xl border border-outline-variant/20">
              {['Semua', 'Wisatawan', 'Pengelola'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    roleFilter === role
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-subtext hover:text-on-surface'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-subtext text-xs">Memuat daftar pengguna...</div>
        ) : filteredUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/30 text-[11px] font-bold uppercase text-subtext tracking-wider">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Nama Lengkap</th>
                  <th className="py-3.5 px-4">Alamat Email</th>
                  <th className="py-3.5 px-4">Peran (Role)</th>
                  <th className="py-3.5 px-4">Tanggal Terdaftar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/15 text-xs">
                {filteredUsers.map((u) => {
                  const isAdmin = u.role === 'Pengelola';
                  const createdDate = u.createdAt
                    ? new Date(u.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '-';
                  return (
                    <tr key={u.id || u.email} className="hover:bg-primary/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-subtext">#{u.id}</td>
                      <td className="py-3.5 px-4 font-bold text-on-surface flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/10 dark:bg-white/10 text-primary dark:text-secondary-fixed flex items-center justify-center font-bold text-xs shrink-0">
                          {(u.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <span>{u.name}</span>
                      </td>
                      <td className="py-3.5 px-4 text-subtext">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            isAdmin
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {isAdmin ? 'shield_person' : 'person'}
                          </span>
                          <span>{u.role}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-subtext">{createdDate}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center border-2 border-dashed border-outline-variant/30 rounded-2xl">
            <span className="material-symbols-outlined text-3xl text-subtext/50 mb-2">person_off</span>
            <p className="text-xs text-subtext">Tidak ada pengguna yang cocok dengan filter pencarian.</p>
          </div>
        )}
      </div>
    </div>
  );
}
