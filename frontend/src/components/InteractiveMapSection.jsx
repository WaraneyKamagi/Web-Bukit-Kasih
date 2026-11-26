import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Modal from './Modal';
import ibadahImg from '../assets/ibadah.png';
import salibImg from '../assets/salib.png';
import belerangImg from '../assets/belerang.png';
import reliefImg from '../assets/relief.png';
import heroMonumen from '../assets/hero_monumen.webp';
import infoBg from '../assets/informasi_pengunjung.webp';

// Daftar titik lokasi wisata di dalam & sekitar kawasan Bukit Kasih Kanonang
const MAP_LOCATIONS = [
  {
    id: 'loc-gerbang',
    title: 'Gerbang Utama & Loket Bukit Kasih',
    category: 'Landmark Utama',
    area: 'Kanonang, Kawangkoan',
    ticket: 'Rp 5.000 / orang',
    hours: '08:00 - 18:00 WITA',
    rating: 4.8,
    lat: 1.1562,
    lng: 124.7658,
    color: '#0ea5e9',
    icon: '⛩️',
    image: heroMonumen,
    shortDesc: 'Titik awal kunjungan wisata, loket tiket resmi, dan plaza monumen Tugu Toleransi Bukit Kasih Kanonang.',
    fullDesc: 'Gerbang Utama Bukit Kasih Kanonang merupakan titik awal kedatangan seluruh pengunjung. Di area ini terdapat loket tiket resmi (Rp 5.000/orang), Tugu Toleransi berbentuk segi lima yang memuat simbol kelima agama, serta pusat informasi pemandu lokal.'
  },
  {
    id: 'loc-kawah',
    title: 'Kawah Belerang & Kolam Terapi Air Panas',
    category: 'Landmark Utama',
    area: 'Lembah Kawah Kanonang',
    ticket: 'Termasuk Tiket Masuk',
    hours: '08:00 - 17:30 WITA',
    rating: 4.9,
    lat: 1.1571,
    lng: 124.7667,
    color: '#f59e0b',
    icon: '♨️',
    image: belerangImg,
    shortDesc: 'Kawah geotermal belerang alami aktif dilengkapi kolam rendam kaki air hangat belerang untuk relaksasi otot.',
    fullDesc: 'Terletak di lembah dekat pintu masuk, kawah belerang aktif ini mengeluarkan uap panas bumi alami. Wisatawan dapat merendam kaki di kolam terapi air hangat belerang atau mencoba keseruan merebus telur dan jagung langsung di mata air panas.'
  },
  {
    id: 'loc-relief',
    title: 'Tebing Relief Leluhur Toar & Lumimuut',
    category: 'Landmark Utama',
    area: 'Tebing Belerang (~500 Tangga)',
    ticket: 'Termasuk Tiket Masuk',
    hours: '08:00 - 18:00 WITA',
    rating: 4.8,
    lat: 1.1583,
    lng: 124.7674,
    color: '#d97706',
    icon: '🗿',
    image: reliefImg,
    shortDesc: 'Ukiran raksasa wajah leluhur suku Minahasa, Toar dan Lumimuut, yang dipahat di dinding tebing batu belerang.',
    fullDesc: 'Pahatan monumental di dinding tebing belerang yang mengabadikan legenda asal-usul leluhur tanah Minahasa, Toar dan Lumimuut. Menjadi salah satu spot edukasi sejarah dan fotografi paling ikonik di jalur pendakian Bukit Kasih.'
  },
  {
    id: 'loc-salib',
    title: 'Monumen Salib Kasih Raksasa (53 Meter)',
    category: 'Landmark Utama',
    area: 'Punggung Bukit (~1.200 Tangga)',
    ticket: 'Termasuk Tiket Masuk',
    hours: '08:00 - 18:00 WITA',
    rating: 4.9,
    lat: 1.1596,
    lng: 124.7681,
    color: '#2563eb',
    icon: '✝️',
    image: salibImg,
    shortDesc: 'Monumen salib putih megah setinggi 53 meter yang menghadap lembah Kawangkoan sebagai simbol kasih universal.',
    fullDesc: 'Monumen Salib Kasih setinggi 53 meter berdiri megah di punggung bukit dan tampak dari kejauhan melintasi lembah Minahasa. Dari pelataran monumen ini, pengunjung dapat menyaksikan panorama pegunungan yang diselimuti kabut sejuk.'
  },
  {
    id: 'loc-puncak-ibadah',
    title: 'Puncak Harmoni Lima Rumah Ibadah',
    category: 'Rumah Ibadah',
    area: 'Puncak Bukit (~2.400 Tangga)',
    ticket: 'Termasuk Tiket Masuk',
    hours: '08:00 - 18:00 WITA',
    rating: 5.0,
    lat: 1.1608,
    lng: 124.7689,
    color: '#10b981',
    icon: '🕌',
    image: ibadahImg,
    shortDesc: 'Masjid, Gereja Protestan, Gereja Katolik, Pura, dan Vihara yang berdiri berdampingan di puncak tertinggi.',
    fullDesc: 'Simbol puncak kerukunan "Torang Samua Basudara" di Sulawesi Utara. Lima rumah ibadah resmi berdiri berdampingan secara harmonis di puncak bukit, dihubungkan oleh jalur tangga melingkar dengan pemandangan 360 derajat tanah Minahasa.'
  },
  {
    id: 'loc-kuliner-warung',
    title: 'Sentra Kuliner Pisang Goroho & Kopi Jahe',
    category: 'Kuliner & Sekitar',
    area: 'Area Bawah & Lembah Kawah',
    ticket: 'Mulai Rp 10.000',
    hours: '08:00 - 18:00 WITA',
    rating: 4.7,
    lat: 1.1557,
    lng: 124.7664,
    color: '#ef4444',
    icon: '☕',
    image: infoBg,
    shortDesc: 'Deretan warung warga lokal yang menyajikan pisang goreng sambal roa, jagung rebus, mie cakalang, dan kopi jahe.',
    fullDesc: 'Tempat bersantai terbaik sebelum atau sesudah mendaki 2.400 anak tangga. Nikmati sajian kuliner hangat khas pegunungan Minahasa seperti Pisang Goroho cocol Sambal Roa, jagung manis rebus, dan kopi jahe hangat.'
  },
  {
    id: 'loc-baju-adat',
    title: 'Penyewaan Pakaian Adat Minahasa & Foto Kilat',
    category: 'Fasilitas',
    area: 'Plaza Gerbang & Kaki Bukit',
    ticket: 'Mulai Rp 25.000',
    hours: '08:30 - 17:30 WITA',
    rating: 4.8,
    lat: 1.1566,
    lng: 124.7653,
    color: '#8b5cf6',
    icon: '📸',
    image: reliefImg,
    shortDesc: 'Layanan sewa busana adat tradisional Minahasa lengkap dengan aksesoris dan jasa cetak foto langsung jadi.',
    fullDesc: 'Abadikan kenangan kunjungan Anda dengan mengenakan pakaian adat kebesaran suku Minahasa. Fotografer lokal siap membantu pengambilan gambar dengan latar kawah belerang dan langsung mencetaknya di tempat.'
  },
  {
    id: 'loc-biapong-kawangkoan',
    title: 'Pusat Kopi & Biapong Khas Kawangkoan',
    category: 'Kuliner & Sekitar',
    area: 'Pusat Kota Kawangkoan (~10 Menit)',
    ticket: 'Mulai Rp 15.000',
    hours: '07:00 - 20:00 WITA',
    rating: 4.9,
    lat: 1.1965,
    lng: 124.7892,
    color: '#ec4899',
    icon: '🥟',
    image: infoBg,
    shortDesc: 'Destinasi kuliner legendaris di jalur menuju Bukit Kasih: Biapong (Bakpao) hangat, Kacang Garing, dan Kopi Kawangkoan.',
    fullDesc: 'Berjarak sekitar 10-15 menit dari Bukit Kasih, pusat kota Kawangkoan terkenal di seluruh Sulawesi Utara sebagai penghasil Biapong (bakpao tradisional isi daging/kacang/untir), kacang sangrai tanah vulkanik, dan kedai kopi klasik.'
  }
];

// Titik awal referensi jika pengguna ingin simulasi rute dari berbagai kota di Sulawesi Utara
const ORIGIN_PRESETS = [
  { id: 'manado', label: 'Pusat Kota Manado (Zero Point)', lat: 1.4931, lng: 124.8413 },
  { id: 'bandara', label: 'Bandara Sam Ratulangi Manado', lat: 1.5494, lng: 124.9255 },
  { id: 'tomohon', label: 'Pusat Kota Tomohon', lat: 1.3236, lng: 124.8390 },
  { id: 'kawangkoan', label: 'Pusat Kecamatan Kawangkoan', lat: 1.1982, lng: 124.7905 },
];

// Rumus Haversine untuk menghitung jarak & estimasi rute cadangan apabila OSRM sedang sibuk
function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function InteractiveMapSection() {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const routeLayerRef = useRef(null);
  const userMarkerRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedLocation, setSelectedLocation] = useState(MAP_LOCATIONS[0]);
  const [showFloatingCard, setShowFloatingCard] = useState(true);
  const [detailModalItem, setDetailModalItem] = useState(null);

  // State posisi pengguna & rute perjalanan
  const [userOrigin, setUserOrigin] = useState({
    label: 'Pusat Kota Manado',
    lat: 1.4931,
    lng: 124.8413,
    isGps: false,
  });
  const [activeRouteInfo, setActiveRouteInfo] = useState(null);
  const [isRouting, setIsRouting] = useState(false);
  const [gpsStatusMsg, setGpsStatusMsg] = useState('');

  const categories = ['Semua', 'Landmark Utama', 'Rumah Ibadah', 'Kuliner & Sekitar', 'Fasilitas'];

  const filteredLocations = useMemo(() => {
    return MAP_LOCATIONS.filter((loc) => {
      const matchCat = selectedCategory === 'Semua' || loc.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        loc.title.toLowerCase().includes(q) ||
        loc.category.toLowerCase().includes(q) ||
        loc.shortDesc.toLowerCase().includes(q) ||
        loc.area.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  // Fungsi menggambar rute jalan raya dari posisi pengguna ke titik tujuan menggunakan OSRM
  const handleDrawRoute = useCallback(
    async (targetLoc, customOrigin = null) => {
      if (!mapInstanceRef.current || !targetLoc) return;
      const origin = customOrigin || userOrigin;
      setIsRouting(true);
      setSelectedLocation(targetLoc);
      // Sembunyikan kartu foto besar saat mode rute aktif agar jalur peta & kartu Rekomendasi Perjalanan terlihat jelas tanpa bertumpuk
      setShowFloatingCard(false);

      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${targetLoc.lng},${targetLoc.lat}?overview=full&geometries=geojson`;
        const resp = await fetch(url);
        const data = await resp.json();

        if (routeLayerRef.current) {
          routeLayerRef.current.remove();
          routeLayerRef.current = null;
        }
        if (userMarkerRef.current) {
          userMarkerRef.current.remove();
          userMarkerRef.current = null;
        }

        // Tambahkan pin titik awal pengguna
        const originIcon = L.divIcon({
          className: 'custom-origin-marker',
          html: `<div style="width:22px;height:22px;border-radius:50%;background:#ef4444;border:3px solid #ffffff;box-shadow:0 0 12px rgba(239,68,68,0.8);"></div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        });
        userMarkerRef.current = L.marker([origin.lat, origin.lng], { icon: originIcon })
          .addTo(mapInstanceRef.current)
          .bindTooltip(`Titik Awal: ${origin.label}`, { permanent: false, direction: 'top' });

        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const coords = route.geometry.coordinates.map((c) => [c[1], c[0]]);
          const distKm = (route.distance / 1000).toFixed(1);
          const durationMin = Math.max(2, Math.round(route.duration / 60));

          routeLayerRef.current = L.polyline(coords, {
            color: '#06b6d4',
            weight: 5,
            opacity: 0.9,
            dashArray: '10, 10',
            lineCap: 'round',
          }).addTo(mapInstanceRef.current);

          mapInstanceRef.current.fitBounds(routeLayerRef.current.getBounds(), {
            padding: [60, 60],
          });

          setActiveRouteInfo({
            destinationTitle: targetLoc.title,
            distanceKm: `${distKm} km`,
            durationText: `~${durationMin} Menit`,
            originLabel: origin.label,
          });
        } else {
          throw new Error('Fallback direct route');
        }
      } catch {
        // Fallback garis rute apabila OSRM tidak terjangkau
        const directKm = (calculateHaversineKm(origin.lat, origin.lng, targetLoc.lat, targetLoc.lng) * 1.35).toFixed(1);
        const estMin = Math.max(3, Math.round(Number(directKm) * 1.6));
        const coords = [
          [origin.lat, origin.lng],
          [(origin.lat + targetLoc.lat) / 2 + 0.008, (origin.lng + targetLoc.lng) / 2 - 0.006],
          [targetLoc.lat, targetLoc.lng],
        ];

        routeLayerRef.current = L.polyline(coords, {
          color: '#06b6d4',
          weight: 5,
          opacity: 0.9,
          dashArray: '10, 10',
        }).addTo(mapInstanceRef.current);

        mapInstanceRef.current.fitBounds(routeLayerRef.current.getBounds(), {
          padding: [60, 60],
        });

        setActiveRouteInfo({
          destinationTitle: targetLoc.title,
          distanceKm: `${directKm} km`,
          durationText: `~${estMin} Menit`,
          originLabel: origin.label,
        });
      } finally {
        setIsRouting(false);
      }
    },
    [userOrigin]
  );

  // Fungsi mendeteksi GPS pengunjung ("Lokasi Saya")
  const handleDetectMyLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatusMsg('Browser Anda tidak mendukung fitur GPS Geolocation.');
      return;
    }
    setGpsStatusMsg('Mendeteksi posisi GPS Anda...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newOrigin = {
          label: 'Lokasi Anda (GPS)',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          isGps: true,
        };
        setUserOrigin(newOrigin);
        setGpsStatusMsg('Lokasi GPS berhasil ditemukan! Menampilkan rute menuju lokasi terpilih.');
        handleDrawRoute(selectedLocation || MAP_LOCATIONS[0], newOrigin);
      },
      () => {
        setGpsStatusMsg('Akses lokasi GPS ditolak/tidak aktif. Menggunakan titik awal pilihan kota.');
        handleDrawRoute(selectedLocation || MAP_LOCATIONS[0], userOrigin);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleClearRoute = () => {
    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }
    setActiveRouteInfo(null);
    if (mapInstanceRef.current && selectedLocation) {
      mapInstanceRef.current.flyTo([selectedLocation.lat, selectedLocation.lng], 16, { duration: 1.0 });
    }
  };

  // Inisialisasi Peta Leaflet
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [1.1583, 124.7674],
      zoom: 16,
      zoomControl: false,
    });

    L.control.zoom({ position: 'topleft' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Render marker pin di atas peta setiap kali filter/pilihan berubah
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();

    filteredLocations.forEach((loc) => {
      const isSelected = selectedLocation?.id === loc.id;
      const size = isSelected ? 48 : 40;
      const border = isSelected ? '3px solid #ffffff' : '2px solid rgba(255,255,255,0.85)';
      const shadow = isSelected
        ? '0 0 0 6px rgba(6,182,212,0.35), 0 8px 20px rgba(0,0,0,0.45)'
        : '0 4px 12px rgba(0,0,0,0.35)';

      const customIcon = L.divIcon({
        className: 'bukit-kasih-map-pin',
        html: `
          <div style="
            width:${size}px;
            height:${size}px;
            border-radius:9999px;
            background:${loc.color};
            border:${border};
            box-shadow:${shadow};
            display:flex;
            align-items:center;
            justify-content:center;
            font-size:${isSelected ? '22px' : '18px'};
            transition:all 0.25s ease;
            cursor:pointer;
          ">
            <span>${loc.icon}</span>
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: customIcon }).addTo(markersLayerRef.current);
      marker.on('click', () => {
        setSelectedLocation(loc);
        setShowFloatingCard(true);
        mapInstanceRef.current?.flyTo([loc.lat, loc.lng], 17, { duration: 0.8 });
      });
    });
  }, [filteredLocations, selectedLocation]);

  const handleSelectFromList = (loc) => {
    setSelectedLocation(loc);
    setShowFloatingCard(true);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([loc.lat, loc.lng], 17, { duration: 0.9 });
    }
  };

  return (
    <section id="peta-lokasi" className="relative z-10 isolate py-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto text-left">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <span className="font-label-caps text-xs md:text-sm font-bold text-primary dark:text-secondary-fixed tracking-widest uppercase mb-2 block">
            Smart Tourism Interactive Map
          </span>
          <h2 className="font-headline-lg text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Peta Wisata & Rute Perjalanan Bukit Kasih
          </h2>
          <p className="font-body-md text-subtext dark:text-slate-300 mt-1 max-w-2xl">
            Jelajahi titik lokasi landmark, lima rumah ibadah, kawah belerang, kuliner sekitar, serta hitung estimasi jarak dan rute langsung dari lokasi Anda.
          </p>
        </div>

        {/* Pilihan Titik Awal Rute */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-900 text-white p-2 rounded-2xl border border-slate-700 shadow-md">
          <span className="text-xs font-semibold px-2 text-cyan-400">Titik Awal Rute:</span>
          <select
            value={userOrigin.isGps ? 'gps' : ORIGIN_PRESETS.find((p) => p.label === userOrigin.label)?.id || 'manado'}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'gps') {
                handleDetectMyLocation();
              } else {
                const preset = ORIGIN_PRESETS.find((p) => p.id === val);
                if (preset) {
                  const nextOrigin = { label: preset.label, lat: preset.lat, lng: preset.lng, isGps: false };
                  setUserOrigin(nextOrigin);
                  if (activeRouteInfo && selectedLocation) {
                    handleDrawRoute(selectedLocation, nextOrigin);
                  }
                }
              }
            }}
            className="bg-slate-800 text-white text-xs font-semibold px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            { ORIGIN_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            <option value="gps">📍 Gunakan Lokasi Saya (GPS)</option>
          </select>
        </div>
      </div>

      {gpsStatusMsg && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-cyan-950/90 border border-cyan-500/40 text-cyan-200 text-xs flex items-center justify-between">
          <span>ℹ️ {gpsStatusMsg}</span>
          <button onClick={() => setGpsStatusMsg('')} className="text-cyan-400 hover:text-white font-bold ml-4 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Main Split Map Layout (Persis Referensi Screenshot) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-[#0b1120] min-h-[640px]">
        
        {/* LEFT SIDEBAR: Daftar Lokasi & Pencarian */}
        <div className="lg:col-span-4 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0f172a] text-white max-h-[640px]">
          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-white">Daftar Lokasi Kawasan & Sekitar</h3>
                <p className="text-[11px] text-slate-400">
                  {filteredLocations.length} dari {MAP_LOCATIONS.length} titik lokasi ditemukan
                </p>
              </div>
              <span className="bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 text-[11px] font-bold px-2.5 py-1 rounded-full">
                {MAP_LOCATIONS.length} Titik
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari landmark, ibadah, kuliner, fasilitas..."
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Filter Kategori Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                        : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Cards List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {filteredLocations.map((loc) => {
              const isSelected = selectedLocation?.id === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => handleSelectFromList(loc)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800/95 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.18)]'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex gap-3">
                    <img
                      src={loc.image}
                      alt={loc.title}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-slate-800"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 truncate">
                          {loc.category}
                        </span>
                        <span className="text-[11px] font-bold text-amber-400 flex items-center gap-0.5 shrink-0">
                          ★ {loc.rating}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs text-white mt-0.5 line-clamp-1">{loc.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        📍 {loc.area} • {loc.ticket}
                      </p>

                      {/* Action Buttons Row (Peta | Detail | Rute) */}
                      <div className="flex items-center gap-1.5 mt-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectFromList(loc);
                          }}
                          className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px] py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>📍 Peta</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailModalItem(loc);
                          }}
                          className="bg-slate-700/80 hover:bg-slate-700 text-white font-semibold text-[11px] py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer"
                        >
                          ⓘ Detail
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDrawRoute(loc);
                          }}
                          title="Tampilkan Rute ke Lokasi Ini"
                          className="bg-slate-700/80 hover:bg-cyan-500 hover:text-slate-950 text-cyan-400 font-bold text-[11px] py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer"
                        >
                          ➤
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT MAP CONTAINER */}
        <div className="lg:col-span-8 relative z-10 isolate min-h-[520px] lg:min-h-[640px] bg-slate-900 overflow-hidden">
          {/* Leaflet Map Canvas (isolated at z-0 so internal Leaflet z-index 400-1000 stays below z-20 overlays and z-100 modals) */}
          <div ref={mapContainerRef} className="relative z-0 isolate w-full h-full min-h-[520px] lg:min-h-[640px]" />

          {/* Top-Right Floating Controls (Jumlah Destinasi & Tombol Lokasi Saya) */}
          <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 items-end">
            <div className="bg-slate-900/90 backdrop-blur-md text-white border border-slate-700 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5">
              <span className="text-cyan-400">📍</span>
              <span>{MAP_LOCATIONS.length} Lokasi Wisata</span>
            </div>
            <button
              type="button"
              onClick={handleDetectMyLocation}
              disabled={isRouting}
              className="bg-slate-900/95 hover:bg-cyan-500 hover:text-slate-950 text-white border border-slate-700 px-4 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>➤</span>
              <span>{isRouting ? 'Menghitung Rute...' : 'Lokasi Saya'}</span>
            </button>
          </div>

          {/* Floating Selected Location Card (Persis Screenshot #2, terisolasi di dalam z-20 peta) */}
          {selectedLocation && showFloatingCard && (
            <div className="absolute top-4 left-14 sm:left-16 z-20 w-[265px] sm:w-[295px] bg-[#0f172a]/95 backdrop-blur-md text-white rounded-2xl border border-slate-700/90 shadow-2xl overflow-hidden animate-fade-up">
              <div className="relative h-32 w-full">
                <img
                  src={selectedLocation.image}
                  alt={selectedLocation.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-black/30" />
                <span className="absolute top-2.5 left-2.5 bg-slate-900/85 text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/15">
                  {selectedLocation.area}
                </span>
                <button
                  type="button"
                  onClick={() => setShowFloatingCard(false)}
                  className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-slate-900/80 text-white hover:bg-red-500 text-xs flex items-center justify-center cursor-pointer"
                  aria-label="Tutup Kartu"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    {selectedLocation.category}
                  </span>
                  <span className="text-xs font-bold text-amber-400">★ {selectedLocation.rating}</span>
                </div>

                <h4 className="font-bold text-sm text-white leading-snug">{selectedLocation.title}</h4>
                <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                  {selectedLocation.shortDesc}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Tiket / Tarif</span>
                    <span className="font-bold text-white">{selectedLocation.ticket}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Jam Operasional</span>
                    <span className="font-bold text-cyan-400">{selectedLocation.hours}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleDrawRoute(selectedLocation)}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-2 px-3 rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>➤</span>
                    <span>Rute</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailModalItem(selectedLocation)}
                    className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>ⓘ</span>
                    <span>Detail</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Bottom-Left Floating Card: Rekomendasi Perjalanan (Persis Screenshot #1 & #2) */}
          {activeRouteInfo && (
            <div className="absolute bottom-5 left-4 right-4 sm:right-auto sm:w-[380px] z-20 bg-[#0f172a]/95 backdrop-blur-md text-white p-4 rounded-2xl border border-slate-700 shadow-2xl animate-fade-up">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">directions_car</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Rekomendasi Perjalanan</span>
                    <h5 className="text-xs font-bold text-white line-clamp-1">
                      {activeRouteInfo.destinationTitle}
                    </h5>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearRoute}
                  className="text-xs text-slate-400 hover:text-white font-semibold cursor-pointer px-2 py-1"
                >
                  Tutup
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-800 text-left">
                <div>
                  <span className="text-[10px] text-slate-400 block">Jarak Estimasi</span>
                  <span className="text-sm font-extrabold text-cyan-400">{activeRouteInfo.distanceKm}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Waktu Tempuh Darat</span>
                  <span className="text-sm font-extrabold text-indigo-400">{activeRouteInfo.durationText}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Titik Awal</span>
                  <span className="text-xs font-bold text-white line-clamp-1">{activeRouteInfo.originLabel}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Detail Lokasi */}
      {detailModalItem && (
        <Modal
          isOpen={!!detailModalItem}
          onClose={() => setDetailModalItem(null)}
          title={detailModalItem.title}
        >
          <div className="flex flex-col gap-5 text-left">
            <div className="w-full h-60 rounded-2xl overflow-hidden bg-slate-100">
              <img
                src={detailModalItem.image}
                alt={detailModalItem.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-primary/10 text-primary dark:bg-secondary/20 dark:text-secondary-fixed text-xs font-bold px-3 py-1 rounded-full">
                {detailModalItem.category}
              </span>
              <span className="text-xs text-subtext font-medium">📍 {detailModalItem.area}</span>
              <span className="text-xs font-bold text-amber-500 ml-auto">★ {detailModalItem.rating} / 5.0</span>
            </div>
            <p className="font-body-md text-sm text-on-surface-variant dark:text-slate-300 leading-relaxed">
              {detailModalItem.fullDesc}
            </p>
            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-outline-variant/20 text-xs">
              <div>
                <span className="text-subtext block mb-0.5">Tiket / Tarif</span>
                <span className="font-bold text-on-surface">{detailModalItem.ticket}</span>
              </div>
              <div>
                <span className="text-subtext block mb-0.5">Jam Operasional</span>
                <span className="font-bold text-on-surface">{detailModalItem.hours}</span>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = detailModalItem;
                  setDetailModalItem(null);
                  handleDrawRoute(target);
                }}
                className="bg-primary text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer"
              >
                ➤ Tampilkan Rute di Peta
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
