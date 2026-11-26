import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { knowledgeService, adminService } from '../../services/api';

export default function KnowledgeBaseTab({ showToast }) {
  const { token, user } = useAuth();
  
  const [knowledgeDocs, setKnowledgeDocs] = useState([]);
  const [showKnowledgeForm, setShowKnowledgeForm] = useState(false);
  const [editingDocId, setEditingDocId] = useState(null);
  
  const [kTitle, setKTitle] = useState('');
  const [kCategory, setKCategory] = useState('');
  const [kContent, setKContent] = useState('');
  const [kKeywords, setKKeywords] = useState('');

  // State Konfigurasi Token API Groq di Tab Kelola Pengetahuan (Chatbot RAG)
  const [aiConfig, setAiConfig] = useState({
    maskedApiKey: 'Memuat...',
    model: 'llama-3.3-70b-versatile',
    isConfigured: true,
  });
  const [newApiKey, setNewApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('llama-3.3-70b-versatile');
  const [isSavingKey, setIsSavingKey] = useState(false);

  const fetchAIConfig = async () => {
    try {
      const data = await adminService.getAIConfig();
      if (data) {
        setAiConfig(data);
        if (data.model) setSelectedModel(data.model);
      }
    } catch (error) {
      console.error('Gagal mengambil konfigurasi AI:', error);
    }
  };

  const handleSaveGroqConfig = async (e) => {
    e.preventDefault();
    if (!newApiKey.trim() && !selectedModel) {
      showToast('Masukkan Token API Groq baru atau pilih model AI.', 'error');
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
      showToast(res?.message || 'Token API Groq berhasil diperbarui!', 'success');
    } catch (err) {
      showToast('Gagal menyimpan Token API Groq: ' + err.message, 'error');
    } finally {
      setIsSavingKey(false);
    }
  };

  const fetchKnowledgeDocs = async () => {
    try {
      const data = await knowledgeService.getAll();
      if (Array.isArray(data)) {
        setKnowledgeDocs(data);
      }
    } catch (error) {
      console.error("Gagal mengambil data knowledge base:", error);
    }
  };

  useEffect(() => {
    if (user && user.role === 'Pengelola') {
      fetchKnowledgeDocs();
      fetchAIConfig();
    }
  }, [user, token]);

  const handleSaveKnowledge = async (e) => {
    e.preventDefault();
    const payload = { title: kTitle, category: kCategory, content: kContent, keywords: kKeywords };

    try {
      if (editingDocId) {
        await knowledgeService.update(editingDocId, payload);
      } else {
        await knowledgeService.create(payload);
      }
      showToast(`Artikel berhasil ${editingDocId ? 'diperbarui' : 'ditambahkan'}.`, 'success');
      setShowKnowledgeForm(false);
      setEditingDocId(null);
      setKTitle(''); setKCategory(''); setKContent(''); setKKeywords('');
      fetchKnowledgeDocs();
    } catch (error) {
      showToast('Gagal menyimpan artikel: ' + error.message, 'error');
    }
  };

  const handleDeleteKnowledge = async (id, title) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus dokumen "${title}"?`)) return;

    try {
      await knowledgeService.delete(id);
      showToast(`Artikel "${title}" berhasil dihapus.`, 'info');
      fetchKnowledgeDocs();
    } catch (error) {
      showToast('Gagal menghapus artikel.', 'error');
    }
  };

  const openEditForm = (doc) => {
    setEditingDocId(doc.ID);
    setKTitle(doc.title);
    setKCategory(doc.category);
    setKContent(doc.content);
    setKKeywords(doc.keywords || '');
    setShowKnowledgeForm(true);
  };

  const openAddForm = () => {
    setEditingDocId(null);
    setKTitle(''); setKCategory(''); setKContent(''); setKKeywords('');
    setShowKnowledgeForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Kartu Pengaturan Token API Groq */}
      <div className="glass-panel-light dark:glass-panel rounded-24 p-6 border border-outline-variant/20 text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary dark:text-secondary-fixed">key</span>
              <h3 className="text-base font-bold text-on-surface">Pengaturan Token API Groq (LLM Chatbot Kawan Kasih)</h3>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${aiConfig.isConfigured ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600'}`}>
                {aiConfig.isConfigured ? 'Aktif' : 'Fallback'}
              </span>
            </div>
            <p className="text-xs text-subtext mt-1">
              Perbarui Token API Groq secara langsung apabila kuota token lama sudah habis. Token Saat Ini: <code className="font-mono font-bold text-primary dark:text-secondary-fixed">{aiConfig.maskedApiKey}</code>
            </p>
          </div>
        </div>
        <form onSubmit={handleSaveGroqConfig} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <label className="block text-xs font-semibold mb-1">Token API Groq Baru</label>
            <input
              type="password"
              value={newApiKey}
              onChange={(e) => setNewApiKey(e.target.value)}
              placeholder="Masukkan Token API Groq baru (gsk_...)"
              className="w-full p-2.5 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/40 text-xs text-on-surface"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold mb-1">Model AI</label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/40 text-xs text-on-surface"
            >
              <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile</option>
              <option value="llama-3.1-8b-instant">llama-3.1-8b-instant</option>
              <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={isSavingKey}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-xs transition-colors cursor-pointer"
            >
              {isSavingKey ? 'Menyimpan...' : 'Simpan Token API'}
            </button>
          </div>
        </form>
      </div>

      <div className="glass-panel-light dark:glass-panel rounded-24 p-6 border border-outline-variant/20">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-on-surface mb-1">Kelola Basis Pengetahuan (Context Injection)</h3>
          <p className="text-xs text-subtext">Sumber Pengetahuan Kontekstual untuk Chatbot Kawan Kasih.</p>
        </div>
        {!showKnowledgeForm && (
          <button
            onClick={openAddForm}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-full font-body-md text-xs font-bold cursor-pointer transition-colors shadow-md"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Tambah Artikel
          </button>
        )}
      </div>

      {showKnowledgeForm ? (
        <div className="bg-surface/50 dark:bg-black/20 p-6 rounded-2xl border border-outline-variant/30 animate-fade-in">
          <h4 className="text-md font-bold mb-4">{editingDocId ? 'Edit Artikel' : 'Tambah Artikel Baru'}</h4>
          <form onSubmit={handleSaveKnowledge} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Judul Artikel</label>
                <input
                  type="text"
                  required
                  value={kTitle}
                  onChange={(e) => setKTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/40 focus:ring-1 focus:ring-primary focus:border-primary text-sm text-on-surface"
                  placeholder="Misal: Harga Tiket Masuk"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Kategori</label>
                <input
                  type="text"
                  required
                  value={kCategory}
                  onChange={(e) => setKCategory(e.target.value)}
                  className="w-full p-3 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/40 focus:ring-1 focus:ring-primary focus:border-primary text-sm text-on-surface"
                  placeholder="Misal: Informasi Umum"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Konten / Isi Artikel</label>
              <textarea
                rows="5"
                required
                value={kContent}
                onChange={(e) => setKContent(e.target.value)}
                className="w-full p-3 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/40 focus:ring-1 focus:ring-primary focus:border-primary text-sm text-on-surface"
                placeholder="Masukkan informasi detail di sini..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Kata Kunci (Pisahkan dengan koma)</label>
              <input
                type="text"
                value={kKeywords}
                onChange={(e) => setKKeywords(e.target.value)}
                className="w-full p-3 rounded-xl border border-outline-variant/40 bg-white dark:bg-black/40 focus:ring-1 focus:ring-primary focus:border-primary text-sm text-on-surface"
                placeholder="Misal: tiket, harga, biaya, masuk"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="px-6 py-2 bg-primary text-white rounded-full font-bold text-xs hover:bg-primary/90 transition-colors"
              >
                Simpan Artikel
              </button>
              <button
                type="button"
                onClick={() => setShowKnowledgeForm(false)}
                className="px-6 py-2 border border-outline-variant/50 text-subtext rounded-full font-bold text-xs hover:bg-surface/50 transition-colors"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          {knowledgeDocs.length > 0 ? (
            knowledgeDocs.map((doc) => (
              <div key={doc.ID} className="p-4 border border-outline-variant/20 rounded-xl hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-1 text-left flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-md bg-primary/10 text-primary dark:bg-white/10 dark:text-slate-300 font-semibold">{doc.category}</span>
                    <h5 className="font-bold text-sm text-on-surface">{doc.title}</h5>
                  </div>
                  <p className="text-xs text-subtext line-clamp-2 leading-relaxed">{doc.content}</p>
                  {doc.keywords && <p className="text-[10px] text-subtext italic mt-1">Keywords: {doc.keywords}</p>}
                </div>
                <div className="flex gap-2 shrink-0 items-start">
                  <button
                    onClick={() => openEditForm(doc)}
                    className="p-1.5 border border-[#229ED9]/20 text-[#229ED9] hover:bg-[#229ED9]/10 rounded-lg transition-colors"
                    title="Edit Artikel"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteKnowledge(doc.ID, doc.title)}
                    className="p-1.5 border border-red-500/20 text-red-600 hover:bg-red-500/10 rounded-lg transition-colors"
                    title="Hapus Artikel"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center border-2 border-dashed border-outline-variant/30 rounded-xl">
              <p className="text-xs text-subtext">Belum ada dokumen pengetahuan.</p>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
