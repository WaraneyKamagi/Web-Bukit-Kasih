import React, { useState, useEffect } from 'react';
import { destinationService, activityService, tourismInfoService, uploadService } from '../../services/api';
import { resolveImageUrl } from '../../utils/imageHelper';

const DEFAULT_TOURISM_INFO = {
  operationalDays: 'Setiap Hari',
  operationalHours: '08:00 - 18:00 WITA',
  ticketPrice: 'Rp 5.000 / orang',
  ticketNote: '(Belum termasuk parkir)',
  parkingMotor: 'Motor: Rp 3.000',
  parkingCar: 'Mobil: Rp 5.000',
  locationName: 'Kanonang, Kawangkoan',
  locationRegion: 'Kab. Minahasa, Sulut',
  tip1Title: 'Gunakan Sepatu yang Nyaman',
  tip1Desc: 'Anda akan mendaki sekitar 2.400 anak tangga. Hindari sandal tipis atau sepatu hak tinggi.',
  tip2Title: 'Bawa Pakaian Hangat',
  tip2Desc: 'Lokasi bukit berada di ketinggian ~800 mdpl. Cuaca bisa menjadi dingin dan berkabut terutama di sore hari.',
  tip3Title: 'Bawa Botol Minum',
  tip3Desc: 'Jaga hidrasi Anda selama pendakian. Tersedia warung kecil di sepanjang jalan, namun membawa air minum sendiri sangat disarankan.',
};

const ContentManagementTab = () => {
  const [destinations, setDestinations] = useState([]);
  const [activities, setActivities] = useState([]);
  const [tourismInfo, setTourismInfo] = useState(DEFAULT_TOURISM_INFO);
  const [facilities, setFacilities] = useState([]);
  const [activeSubTab, setActiveSubTab] = useState('destinations');
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [infoStatusMsg, setInfoStatusMsg] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const [destData, actData, infoData, facData] = await Promise.all([
        destinationService.getAll(),
        activityService.getAll(),
        tourismInfoService.get().catch(() => DEFAULT_TOURISM_INFO),
        tourismInfoService.getFacilities().catch(() => []),
      ]);
      setDestinations(destData || []);
      setActivities(actData || []);
      if (infoData) setTourismInfo({ ...DEFAULT_TOURISM_INFO, ...infoData });
      setFacilities(facData || []);
    } catch (error) {
      console.error('Error fetching content:', error);
      setFetchError(error.message || 'Gagal memuat data konten');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDest = async (id) => {
    if (!window.confirm('Yakin ingin menghapus destinasi ini?')) return;
    try {
      await destinationService.delete(id);
      fetchData();
    } catch (error) {
      alert(error.message || 'Gagal menghapus destinasi');
    }
  };

  const handleDeleteAct = async (id) => {
    if (!window.confirm('Yakin ingin menghapus aktivitas ini?')) return;
    try {
      await activityService.delete(id);
      fetchData();
    } catch (error) {
      alert(error.message || 'Gagal menghapus aktivitas');
    }
  };

  const handleDeleteFacility = async (id) => {
    if (!window.confirm('Yakin ingin menghapus fasilitas/kuliner ini?')) return;
    try {
      await tourismInfoService.deleteFacility(id);
      fetchData();
    } catch (error) {
      alert(error.message || 'Gagal menghapus fasilitas');
    }
  };

  const openAddModal = () => {
    setIsEditing(false);
    if (activeSubTab === 'destinations') {
      setFormData({
        title: '', image: '', altText: '', detailsTitle: '', detailsText: '', detailsTips: '', detailsHours: '', detailsDifficulty: ''
      });
    } else if (activeSubTab === 'activities') {
      setFormData({
        id: `act${Date.now()}`, title: '', location: '', description: '', image: '', categories: 'Ziarah', hours: '', meta: '', isFav: false, difficulty: '', tips: ''
      });
    } else if (activeSubTab === 'tourism_info') {
      setFormData({
        title: '', description: '', image: '', badge: '', colSpan: 'small'
      });
    }
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setIsEditing(true);
    if (activeSubTab === 'activities') {
      setFormData({
        ...item,
        categories: Array.isArray(item.categories) ? item.categories.join(', ') : (item.categories || '')
      });
    } else {
      setFormData(item);
    }
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTourismInfoChange = (e) => {
    const { name, value } = e.target;
    setTourismInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveTourismInfo = async (e) => {
    e.preventDefault();
    setInfoStatusMsg('');
    try {
      const updated = await tourismInfoService.update(tourismInfo);
      setTourismInfo(prev => ({ ...prev, ...updated }));
      setInfoStatusMsg('✅ Informasi wisata berhasil disimpan dan diperbarui di halaman Informasi Pengunjung!');
      setTimeout(() => setInfoStatusMsg(''), 5000);
    } catch (error) {
      alert(error.message || 'Gagal memperbarui informasi wisata');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      const data = await uploadService.uploadImage(file);
      setFormData(prev => ({
        ...prev,
        image: data.url
      }));
    } catch (error) {
      alert(error.message || 'Gagal mengunggah gambar');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeSubTab === 'destinations') {
        const targetId = formData.id || formData.ID;
        if (isEditing) {
          await destinationService.update(targetId, formData);
        } else {
          await destinationService.create(formData);
        }
      } else if (activeSubTab === 'activities') {
        const targetId = formData.id || formData.ID;
        const payload = {
          ...formData,
          categories: Array.isArray(formData.categories)
            ? formData.categories
            : String(formData.categories || '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean),
        };
        if (isEditing) {
          await activityService.update(targetId, payload);
        } else {
          await activityService.create(payload);
        }
      } else if (activeSubTab === 'tourism_info') {
        const targetId = formData.id || formData.ID;
        if (isEditing) {
          await tourismInfoService.updateFacility(targetId, formData);
        } else {
          await tourismInfoService.createFacility(formData);
        }
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      alert(error.message || 'Terjadi kesalahan saat menyimpan data.');
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center p-20 bg-slate-50 dark:bg-white/5 rounded-24">
      <span className="material-symbols-outlined text-[48px] text-primary mb-2 animate-spin">refresh</span>
      <p className="text-subtext dark:text-slate-400">Memuat data konten...</p>
    </div>
  );

  if (fetchError) return (
    <div className="flex flex-col items-center justify-center p-20 bg-red-50 dark:bg-red-500/10 rounded-24">
      <span className="material-symbols-outlined text-[48px] text-red-500 mb-2">error</span>
      <p className="text-red-500">{fetchError}</p>
    </div>
  );

  return (
    <div className="text-on-surface text-left">
      <h3 className="text-xl font-bold mb-4">Manajemen Konten (Destinasi, Aktivitas, & Informasi Wisata)</h3>
      
      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-outline-variant/30 mb-6">
        <button
          type="button"
          className={`pb-2.5 px-4 transition-colors cursor-pointer ${activeSubTab === 'destinations' ? 'border-b-2 border-primary text-primary font-semibold dark:border-secondary-fixed dark:text-secondary-fixed' : 'text-subtext hover:text-on-surface'}`}
          onClick={() => setActiveSubTab('destinations')}
        >
          Destinasi Landmark
        </button>
        <button
          type="button"
          className={`pb-2.5 px-4 transition-colors cursor-pointer ${activeSubTab === 'activities' ? 'border-b-2 border-primary text-primary font-semibold dark:border-secondary-fixed dark:text-secondary-fixed' : 'text-subtext hover:text-on-surface'}`}
          onClick={() => setActiveSubTab('activities')}
        >
          Aktivitas & Ziarah
        </button>
        <button
          type="button"
          className={`pb-2.5 px-4 transition-colors cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'tourism_info' ? 'border-b-2 border-primary text-primary font-semibold dark:border-secondary-fixed dark:text-secondary-fixed' : 'text-subtext hover:text-on-surface'}`}
          onClick={() => setActiveSubTab('tourism_info')}
        >
          <span className="material-symbols-outlined text-[18px]">info</span>
          <span>Informasi Wisata</span>
        </button>
      </div>

      {/* SUB-TAB 1: Destinations List */}
      {activeSubTab === 'destinations' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-semibold text-on-surface">Daftar Destinasi Landmark</h4>
            <button type="button" onClick={openAddModal} className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer">
              + Tambah Destinasi
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {destinations.map(d => {
              const itemId = d.id || d.ID;
              return (
                <div key={itemId} className="glass-panel-light dark:glass-panel border border-outline-variant/30 rounded-2xl p-4 shadow-sm flex items-start space-x-4">
                  <img src={resolveImageUrl(d.image)} alt={d.title} className="w-24 h-24 object-cover rounded-xl bg-surface/50 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-base text-on-surface">{d.title}</h5>
                    <p className="text-xs text-subtext line-clamp-2 mt-1">{d.detailsText}</p>
                    <div className="mt-3 flex space-x-3">
                      <button type="button" onClick={() => openEditModal(d)} className="text-primary dark:text-secondary-fixed hover:underline text-xs font-bold cursor-pointer">Edit</button>
                      <button type="button" onClick={() => handleDeleteDest(itemId)} className="text-red-500 hover:underline text-xs font-bold cursor-pointer">Hapus</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: Activities List */}
      {activeSubTab === 'activities' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-semibold text-on-surface">Daftar Aktivitas Wisata</h4>
            <button type="button" onClick={openAddModal} className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer">
              + Tambah Aktivitas
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activities.map(a => {
              const itemId = a.id || a.ID;
              return (
                <div key={itemId} className="glass-panel-light dark:glass-panel border border-outline-variant/30 rounded-2xl p-4 shadow-sm flex items-start space-x-4">
                  <img src={resolveImageUrl(a.image)} alt={a.title} className="w-24 h-24 object-cover rounded-xl bg-surface/50 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-base text-on-surface">{a.title}</h5>
                    <p className="text-xs font-semibold text-primary/80 dark:text-secondary-fixed/80 uppercase">{a.location}</p>
                    <p className="text-xs text-subtext line-clamp-2 mt-1">{a.description}</p>
                    <div className="mt-3 flex space-x-3">
                      <button type="button" onClick={() => openEditModal(a)} className="text-primary dark:text-secondary-fixed hover:underline text-xs font-bold cursor-pointer">Edit</button>
                      <button type="button" onClick={() => handleDeleteAct(itemId)} className="text-red-500 hover:underline text-xs font-bold cursor-pointer">Hapus</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: Manajemen Informasi Wisata & Fasilitas */}
      {activeSubTab === 'tourism_info' && (
        <div className="space-y-10">
          {/* Bagian A: Form Informasi Pengunjung (Jam, Tiket, Parkir, Lokasi, Tips) */}
          <form onSubmit={handleSaveTourismInfo} className="glass-panel-light dark:glass-panel border border-outline-variant/30 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/20 pb-4">
              <div>
                <h4 className="font-bold text-lg text-on-surface">Pengaturan Informasi Umum & Tips Kunjungan</h4>
                <p className="text-xs text-subtext">Kelola jam operasional, harga tiket masuk, tarif parkir, lokasi, dan tips pendakian yang tampil di halaman Informasi Wisata.</p>
              </div>
              <button type="submit" className="bg-primary text-white px-6 py-2.5 rounded-full text-xs font-bold hover:bg-primary/90 shadow-md transition-all cursor-pointer shrink-0">
                Simpan Informasi Wisata
              </button>
            </div>

            {infoStatusMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                {infoStatusMsg}
              </div>
            )}

            {/* 4 Kartu Info Utama */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-surface-variant/30 dark:bg-white/5 border border-outline-variant/20 space-y-2">
                <span className="text-xs font-bold text-primary dark:text-secondary-fixed uppercase block">1. Jam Operasional</span>
                <div>
                  <label className="text-[11px] text-subtext block mb-1">Hari Buka</label>
                  <input type="text" name="operationalDays" value={tourismInfo.operationalDays || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
                <div>
                  <label className="text-[11px] text-subtext block mb-1">Jam Buka</label>
                  <input type="text" name="operationalHours" value={tourismInfo.operationalHours || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface-variant/30 dark:bg-white/5 border border-outline-variant/20 space-y-2">
                <span className="text-xs font-bold text-primary dark:text-secondary-fixed uppercase block">2. Tiket Masuk</span>
                <div>
                  <label className="text-[11px] text-subtext block mb-1">Harga Tiket</label>
                  <input type="text" name="ticketPrice" value={tourismInfo.ticketPrice || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
                <div>
                  <label className="text-[11px] text-subtext block mb-1">Keterangan Tambahan</label>
                  <input type="text" name="ticketNote" value={tourismInfo.ticketNote || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface-variant/30 dark:bg-white/5 border border-outline-variant/20 space-y-2">
                <span className="text-xs font-bold text-primary dark:text-secondary-fixed uppercase block">3. Biaya Parkir</span>
                <div>
                  <label className="text-[11px] text-subtext block mb-1">Tarif Parkir Motor</label>
                  <input type="text" name="parkingMotor" value={tourismInfo.parkingMotor || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
                <div>
                  <label className="text-[11px] text-subtext block mb-1">Tarif Parkir Mobil</label>
                  <input type="text" name="parkingCar" value={tourismInfo.parkingCar || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface-variant/30 dark:bg-white/5 border border-outline-variant/20 space-y-2">
                <span className="text-xs font-bold text-primary dark:text-secondary-fixed uppercase block">4. Lokasi Utama</span>
                <div>
                  <label className="text-[11px] text-subtext block mb-1">Desa / Kecamatan</label>
                  <input type="text" name="locationName" value={tourismInfo.locationName || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
                <div>
                  <label className="text-[11px] text-subtext block mb-1">Kabupaten / Provinsi</label>
                  <input type="text" name="locationRegion" value={tourismInfo.locationRegion || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
              </div>
            </div>

            {/* 3 Tips Kunjungan */}
            <div className="pt-4 border-t border-outline-variant/20">
              <h5 className="font-bold text-sm text-on-surface mb-3">Panduan & Tips Persiapan Sebelum Mendaki</h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-surface-variant/20 dark:bg-white/5 border border-outline-variant/20 space-y-2">
                  <label className="text-[11px] font-bold text-primary block">Judul Tips 1</label>
                  <input type="text" name="tip1Title" value={tourismInfo.tip1Title || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface font-semibold" />
                  <label className="text-[11px] text-subtext block">Penjelasan Tips 1</label>
                  <textarea rows="2" name="tip1Desc" value={tourismInfo.tip1Desc || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
                <div className="p-4 rounded-2xl bg-surface-variant/20 dark:bg-white/5 border border-outline-variant/20 space-y-2">
                  <label className="text-[11px] font-bold text-primary block">Judul Tips 2</label>
                  <input type="text" name="tip2Title" value={tourismInfo.tip2Title || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface font-semibold" />
                  <label className="text-[11px] text-subtext block">Penjelasan Tips 2</label>
                  <textarea rows="2" name="tip2Desc" value={tourismInfo.tip2Desc || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
                <div className="p-4 rounded-2xl bg-surface-variant/20 dark:bg-white/5 border border-outline-variant/20 space-y-2">
                  <label className="text-[11px] font-bold text-primary block">Judul Tips 3</label>
                  <input type="text" name="tip3Title" value={tourismInfo.tip3Title || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface font-semibold" />
                  <label className="text-[11px] text-subtext block">Penjelasan Tips 3</label>
                  <textarea rows="2" name="tip3Desc" value={tourismInfo.tip3Desc || ''} onChange={handleTourismInfoChange} className="w-full p-2 rounded-lg border border-outline-variant/30 bg-white dark:bg-black/20 text-xs text-on-surface" />
                </div>
              </div>
            </div>
          </form>

          {/* Bagian B: CRUD Daftar Fasilitas & Kuliner Sekitar */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h4 className="font-bold text-lg text-on-surface">Daftar Kartu Fasilitas & Kuliner Sekitar</h4>
                <p className="text-xs text-subtext">Kelola kartu fasilitas dan kuliner yang tampil pada Bento Grid halaman Informasi Wisata.</p>
              </div>
              <button type="button" onClick={openAddModal} className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer">
                + Tambah Fasilitas / Kuliner
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {facilities.map(f => {
                const itemId = f.id || f.ID;
                return (
                  <div key={itemId} className="glass-panel-light dark:glass-panel border border-outline-variant/30 rounded-2xl p-4 shadow-sm flex items-start space-x-4">
                    <img src={resolveImageUrl(f.image)} alt={f.title} className="w-24 h-24 object-cover rounded-xl bg-surface/50 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h5 className="font-bold text-base text-on-surface truncate">{f.title}</h5>
                        {f.badge && (
                          <span className="bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {f.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-subtext line-clamp-2 mt-1">{f.description}</p>
                      <div className="mt-3 flex space-x-3">
                        <button type="button" onClick={() => openEditModal(f)} className="text-primary dark:text-secondary-fixed hover:underline text-xs font-bold cursor-pointer">Edit</button>
                        <button type="button" onClick={() => handleDeleteFacility(itemId)} className="text-red-500 hover:underline text-xs font-bold cursor-pointer">Hapus</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal Form (Untuk Destinasi, Aktivitas, maupun Fasilitas Wisata) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface dark:bg-[#1A1A1A] border border-outline-variant/30 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-display font-bold text-on-surface">
                {isEditing ? 'Edit' : 'Tambah'}{' '}
                {activeSubTab === 'destinations' ? 'Destinasi' : activeSubTab === 'activities' ? 'Aktivitas' : 'Fasilitas & Kuliner'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-subtext hover:text-on-surface text-3xl leading-none cursor-pointer">&times;</button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1">Judul</label>
                <input required type="text" name="title" value={formData.title || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1">Gambar (Unggah File / Tulis URL)</label>
                <div className="flex flex-col md:flex-row gap-3">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full md:w-1/3 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-2 text-on-surface outline-none transition-colors" />
                  <input required type="text" name="image" value={formData.image || ''} onChange={handleInputChange} className="w-full md:w-2/3 bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" placeholder="/src/assets/belerang.png atau URL gambar..." />
                </div>
              </div>

              {activeSubTab === 'destinations' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-on-surface mb-1">Deskripsi Singkat (AltText)</label>
                    <input type="text" name="altText" value={formData.altText || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-on-surface mb-1">Judul Detail</label>
                    <input type="text" name="detailsTitle" value={formData.detailsTitle || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-on-surface mb-1">Teks Detail</label>
                    <textarea rows="3" name="detailsText" value={formData.detailsText || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-on-surface mb-1">Tips Berkunjung</label>
                    <textarea rows="2" name="detailsTips" value={formData.detailsTips || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-on-surface mb-1">Jam Operasional</label>
                      <input type="text" name="detailsHours" value={formData.detailsHours || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-on-surface mb-1">Tingkat Kesulitan</label>
                      <input type="text" name="detailsDifficulty" value={formData.detailsDifficulty || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                    </div>
                  </div>
                </>
              )}

              {activeSubTab === 'activities' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-on-surface mb-1">Lokasi</label>
                    <input type="text" name="location" value={formData.location || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-on-surface mb-1">Deskripsi</label>
                    <textarea rows="3" name="description" value={formData.description || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-on-surface mb-1">Tips Berkunjung</label>
                    <textarea rows="2" name="tips" value={formData.tips || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-on-surface mb-1">Kategori (Pisahkan Koma)</label>
                      <input type="text" name="categories" value={formData.categories || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-on-surface mb-1">Jam Operasional</label>
                      <input type="text" name="hours" value={formData.hours || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-on-surface mb-1">Tingkat Kesulitan</label>
                      <input type="text" name="difficulty" value={formData.difficulty || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                    </div>
                    <div className="flex items-center space-x-3 pt-6">
                      <input type="checkbox" id="isFav" name="isFav" checked={formData.isFav || false} onChange={handleInputChange} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                      <label htmlFor="isFav" className="text-sm font-semibold text-on-surface cursor-pointer">Tandai Favorit Utama</label>
                    </div>
                  </div>
                </>
              )}

              {activeSubTab === 'tourism_info' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-on-surface mb-1">Deskripsi Fasilitas / Kuliner</label>
                    <textarea required rows="3" name="description" value={formData.description || ''} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-on-surface mb-1">Label Badge (Opsional)</label>
                      <input type="text" name="badge" value={formData.badge || ''} onChange={handleInputChange} placeholder="Contoh: Wajib Coba" className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-on-surface mb-1">Ukuran Kartu di Grid</label>
                      <select name="colSpan" value={formData.colSpan || 'small'} onChange={handleInputChange} className="w-full bg-surface-variant/50 dark:bg-white/5 border border-outline-variant/30 rounded-xl p-3 text-on-surface outline-none focus:border-primary transition-colors">
                        <option value="large">Lebar (8 Kolom)</option>
                        <option value="small">Ringkas (4 Kolom)</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-3 pt-6 mt-4 border-t border-outline-variant/20">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-full border border-outline-variant/50 hover:bg-surface-variant/50 text-sm font-bold text-on-surface transition-colors cursor-pointer">Batal</button>
                <button type="submit" className="px-6 py-2.5 bg-primary text-white rounded-full hover:bg-primary/90 text-sm font-bold shadow-md shadow-primary/20 transition-all cursor-pointer">Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentManagementTab;
