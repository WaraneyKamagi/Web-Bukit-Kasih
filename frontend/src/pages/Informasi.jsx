import { useState, useEffect } from 'react';
import { useFeedback } from '../context/FeedbackContext';
import { tourismInfoService } from '../services/api';
import { resolveImageUrl } from '../utils/imageHelper';
import Toast from '../components/Toast';
import InteractiveMapSection from '../components/InteractiveMapSection';
import heroBg from '../assets/informasi_pengunjung.webp';
import belerangImg from '../assets/belerang.png';
import ibadahImg from '../assets/ibadah.png';
import reliefImg from '../assets/relief.png';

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

const DEFAULT_FACILITIES = [
  {
    id: 1,
    title: 'Kuliner & Kopi Kawangkoan',
    description: 'Nikmati Kopi Kawangkoan legendaris berpadu dengan Biapong (Bakpao khas Minahasa) hangat dan kacang garing Kawangkoan di warung tradisional sekitar bukit.',
    image: heroBg,
    badge: 'Wajib Coba',
    colSpan: 'large',
  },
  {
    id: 2,
    title: 'Rebus Telur Belerang',
    description: 'Rasakan keunikan merebus telur mentah secara langsung di dalam air kawah belerang yang mendidih alami.',
    image: belerangImg,
    badge: '',
    colSpan: 'small',
  },
  {
    id: 3,
    title: 'Oleh-oleh & Souvenir',
    description: 'Temukan aneka kerajinan tangan khas dari kayu, tempurung kelapa, serta anyaman tradisional Minahasa di lapak souvenir.',
    image: reliefImg,
    badge: '',
    colSpan: 'small',
  },
  {
    id: 4,
    title: 'Penyewaan Baju Adat & Jasa Foto',
    description: 'Kenakan pakaian adat Minahasa dan berfoto dengan latar pemandangan bukit yang berkabut. Warga lokal menyediakan penyewaan baju dan jasa foto cetak kilat.',
    image: ibadahImg,
    badge: '',
    colSpan: 'large',
  },
];

export default function Informasi() {
  const { addInquiry } = useFeedback();
  const [inquiry, setInquiry] = useState({
    name: '',
    email: '',
    message: ''
  });

  const [info, setInfo] = useState(DEFAULT_TOURISM_INFO);
  const [facilities, setFacilities] = useState(DEFAULT_FACILITIES);
  const [toastMessage, setToastMessage] = useState('');
  const [isToastOpen, setIsToastOpen] = useState(false);

  useEffect(() => {
    tourismInfoService.get()
      .then((data) => {
        if (data && data.operationalHours) {
          setInfo({ ...DEFAULT_TOURISM_INFO, ...data });
        }
      })
      .catch(() => {});

    tourismInfoService.getFacilities()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setFacilities(data);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    addInquiry(inquiry.name, inquiry.email, inquiry.message);
    setToastMessage(`Terima kasih ${inquiry.name}, pesan Anda berhasil dikirim!`);
    setIsToastOpen(true);
    setInquiry({ name: '', email: '', message: '' });
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="relative h-[600px] w-full flex flex-col items-center justify-center mt-20 overflow-hidden">
        <div className="absolute inset-0 w-full h-full z-0">
          <img 
            alt="Bukit Belerang di Bukit Kasih" 
            className="w-full h-full object-cover" 
            src={heroBg}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-background"></div>
          <div className="absolute inset-0 bg-radial from-black/55 via-black/25 to-transparent"></div>
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto -mt-8">
          <span className="font-label-caps text-xs md:text-sm font-bold text-white bg-slate-900/80 px-5 py-2 rounded-full mb-5 border border-white/30 backdrop-blur-md tracking-widest uppercase inline-block shadow-lg">
            Panduan & Fasilitas Wisata
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight mb-5 drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] leading-tight">
            Informasi Pengunjung
          </h1>
          <p className="font-body-lg text-base sm:text-lg md:text-xl font-medium text-white/95 max-w-2xl mx-auto drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)] leading-relaxed">
            Segala hal yang perlu Anda ketahui sebelum berkunjung ke Bukit Kasih Kanonang.
          </p>
        </div>
      </section>

      {/* Quick Info Grid (Dinamis dari Management Informasi Wisata) */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 -mt-24 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel-light p-6 rounded-24 shadow-lg text-left">
            <span className="material-symbols-outlined text-[36px] text-primary mb-4">schedule</span>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Jam Operasional</h3>
            <p className="font-body-md text-body-md text-subtext">{info.operationalDays}<br />{info.operationalHours}</p>
          </div>
          <div className="glass-panel-light p-6 rounded-24 shadow-lg text-left">
            <span className="material-symbols-outlined text-[36px] text-primary mb-4">payments</span>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Tiket Masuk</h3>
            <p className="font-body-md text-body-md text-subtext">{info.ticketPrice}<br />{info.ticketNote}</p>
          </div>
          <div className="glass-panel-light p-6 rounded-24 shadow-lg text-left">
            <span className="material-symbols-outlined text-[36px] text-primary mb-4">local_parking</span>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Biaya Parkir</h3>
            <p className="font-body-md text-body-md text-subtext">{info.parkingMotor}<br />{info.parkingCar}</p>
          </div>
          <div className="glass-panel-light p-6 rounded-24 shadow-lg text-left">
            <span className="material-symbols-outlined text-[36px] text-primary mb-4">explore</span>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Lokasi Utama</h3>
            <p className="font-body-md text-body-md text-subtext">{info.locationName}<br />{info.locationRegion}</p>
          </div>
        </div>
      </section>

      {/* Interactive Embedded Map Section */}
      <InteractiveMapSection />

      {/* Facilities & Culinary Bento Grid (Dinamis dari Management Informasi Wisata) */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 text-left">
        <div className="mb-12">
          <span className="font-label-caps text-label-caps text-primary tracking-widest uppercase mb-2 block">Lokal & Otentik</span>
          <h2 className="font-headline-lg text-headline-lg text-on-background">Fasilitas & Kuliner Sekitar</h2>
          <p className="font-body-md text-body-md text-subtext mt-1">Dukung komunitas lokal dengan menikmati sajian kuliner khas dan membeli kerajinan tangan setempat.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {facilities.map((fac) => {
            const isLarge = fac.colSpan === 'large';
            return (
              <div
                key={fac.id || fac.ID || fac.title}
                className={`${isLarge ? 'md:col-span-8' : 'md:col-span-4'} group relative rounded-24 overflow-hidden h-[400px] shadow-sm`}
              >
                <img
                  alt={fac.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  src={resolveImageUrl(fac.image)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div className={`absolute bottom-0 left-0 ${isLarge ? 'p-8' : 'p-6'} text-white`}>
                  {fac.badge && (
                    <span className="bg-accent-gold/90 text-on-surface px-3 py-1 rounded-full font-label-caps text-label-caps tracking-widest uppercase mb-2 inline-block">
                      {fac.badge}
                    </span>
                  )}
                  <h3 className={`${isLarge ? 'font-headline-lg text-headline-lg' : 'font-headline-md text-headline-md'} mb-2`}>
                    {fac.title}
                  </h3>
                  <p className={`font-body-md text-body-md text-white/90 ${isLarge ? 'max-w-xl' : ''}`}>
                    {fac.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Visitor Tips Section (Dinamis dari Management Informasi Wisata) */}
      <section className="bg-surface-container-low py-20 text-left">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row gap-12 items-center">
          <div className="md:w-1/2">
            <span className="font-label-caps text-label-caps text-primary tracking-widest uppercase mb-4 block">Tips Kunjungan</span>
            <h2 className="font-headline-lg text-headline-lg text-primary mb-6">Persiapan Sebelum Mendaki</h2>
            <p className="font-body-lg text-body-lg text-subtext mb-8">
              Mengingat area wisata ini menanjak dan memiliki suhu udara yang sejuk, berikut adalah beberapa tips praktis agar perjalanan Anda tetap nyaman:
            </p>
            <div className="space-y-4">
              {info.tip1Title && (
                <div className="flex items-start">
                  <span className="material-symbols-outlined text-primary mr-3 mt-1">check_circle</span>
                  <p className="font-body-md text-body-md text-on-surface"><strong>{info.tip1Title}:</strong> {info.tip1Desc}</p>
                </div>
              )}
              {info.tip2Title && (
                <div className="flex items-start">
                  <span className="material-symbols-outlined text-primary mr-3 mt-1">check_circle</span>
                  <p className="font-body-md text-body-md text-on-surface"><strong>{info.tip2Title}:</strong> {info.tip2Desc}</p>
                </div>
              )}
              {info.tip3Title && (
                <div className="flex items-start">
                  <span className="material-symbols-outlined text-primary mr-3 mt-1">check_circle</span>
                  <p className="font-body-md text-body-md text-on-surface"><strong>{info.tip3Title}:</strong> {info.tip3Desc}</p>
                </div>
              )}
            </div>
          </div>

          {/* Form Hubungi Kami */}
          <div className="md:w-1/2 w-full glass-panel-light p-8 rounded-24 shadow-md border border-white/60">
            <h3 className="font-headline-md text-headline-md text-primary mb-2">Ada Pertanyaan?</h3>
            <p className="font-body-md text-body-md text-subtext mb-6">Kirimkan pesan Anda untuk informasi rute jalan, kunjungan kelompok besar, atau pemanduan khusus.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-label-caps text-label-caps text-subtext mb-1 text-xs">Nama Lengkap</label>
                <input 
                  type="text" 
                  required
                  value={inquiry.name}
                  onChange={(e) => setInquiry(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-outline-variant bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary font-body-md"
                  placeholder="Nama Anda"
                />
              </div>
              <div>
                <label className="block font-label-caps text-label-caps text-subtext mb-1 text-xs">Email</label>
                <input 
                  type="email" 
                  required
                  value={inquiry.email}
                  onChange={(e) => setInquiry(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-outline-variant bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary font-body-md"
                  placeholder="email@contoh.com"
                />
              </div>
              <div>
                <label className="block font-label-caps text-label-caps text-subtext mb-1 text-xs">Pesan Anda</label>
                <textarea 
                  rows="3"
                  required
                  value={inquiry.message}
                  onChange={(e) => setInquiry(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-outline-variant bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary font-body-md"
                  placeholder="Ketik pertanyaan Anda di sini..."
                ></textarea>
              </div>
              <button type="submit" className="w-full bg-[#0F4C81] text-white py-3 rounded-full hover:bg-primary font-body-md font-medium transition-colors shadow-sm">
                Kirim Pesan
              </button>
            </form>
          </div>
        </div>
      </section>
      {isToastOpen && (
        <Toast 
          message={toastMessage} 
          type="success" 
          onClose={() => setIsToastOpen(false)}
        />
      )}
    </main>
  );
}
