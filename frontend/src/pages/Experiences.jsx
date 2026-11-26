import { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFeedback } from '../context/FeedbackContext';
import { useBookmark } from '../context/BookmarkContext';
import Toast from '../components/Toast';
import Modal from '../components/Modal';
import { testimonials } from '../data/testimonials';
import { activityService } from '../services/api';
import { resolveImageUrl } from '../utils/imageHelper';

// Import Assets
import heroMonumen from '../assets/hero_monumen.webp';
import backgroundZiarah from '../assets/background_ziarah.webp';

export default function Experiences() {
  const [activeFilter, setActiveFilter] = useState('Ziarah');
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [isToastOpen, setIsToastOpen] = useState(false);
  
  // Modal Details State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Global Context & Review Forms State
  const { user, token } = useAuth();
  const { reviews, addReview } = useFeedback();
  const { bookmarkedIds, toggleBookmark } = useBookmark();
  const [ratingInput, setRatingInput] = useState(5);
  const [reviewTextInput, setReviewTextInput] = useState('');

  // Testimonials State
  const displayTestimonials = useMemo(() => {
    const goodReviews = reviews
      .filter(r => r.rating >= 4 && r.status !== 'HIDDEN')
      .map(r => ({
        text: r.text,
        author: r.author,
        role: 'Pengunjung',
        rating: r.rating
      }));

    if (goodReviews.length >= 1) {
      return goodReviews;
    }
    return testimonials;
  }, [reviews]);

  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    activityService.getAll()
      .then(data => {
        setActivities(data || []);
        setFetchError(null);
      })
      .catch(err => {
        console.error("Failed to load activities:", err);
        setFetchError(err.message || 'Gagal memuat data aktivitas');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const [activeSlide, setActiveSlide] = useState(0);

  // Ensure activeSlide is within bounds when displayTestimonials changes
  useEffect(() => {
    if (activeSlide >= displayTestimonials.length) {
      setActiveSlide(0);
    }
  }, [displayTestimonials.length, activeSlide]);

  const sectionRef = useRef(null);
  const testimonialRef = useRef(null);
  const [sectionActive, setSectionActive] = useState(false);
  const [testimonialActive, setTestimonialActive] = useState(false);

  useEffect(() => {
    const currentSection = sectionRef.current;
    const currentTestimonial = testimonialRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.target === currentSection && entry.isIntersecting) {
            setSectionActive(true);
          }
          if (entry.target === currentTestimonial && entry.isIntersecting) {
            setTestimonialActive(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (currentSection) observer.observe(currentSection);
    if (currentTestimonial) observer.observe(currentTestimonial);

    return () => {
      if (currentSection) observer.unobserve(currentSection);
      if (currentTestimonial) observer.unobserve(currentTestimonial);
    };
  }, []);

  // Auto-slide Testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % testimonials.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setIsToastOpen(true);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewTextInput.trim()) return;
    addReview(selectedActivity.id, user.name, ratingInput, reviewTextInput);
    showToast('Ulasan Anda berhasil ditambahkan!', 'success');
    setReviewTextInput('');
    setRatingInput(5);
  };

  const handleToggleBookmark = async (id, title, e) => {
    e.stopPropagation(); // Prevent modal opening when bookmark is clicked
    try {
      const added = await toggleBookmark(id, title);
      if (added) {
        showToast(`Aktivitas "${title}" ditambahkan ke rencana perjalanan!`, 'success');
      } else {
        showToast(`Aktivitas "${title}" dihapus dari rencana perjalanan.`, 'info');
      }
    } catch (error) {
      showToast(error.message || `Gagal mengubah rencana perjalanan untuk "${title}".`, 'error');
    }
  };

  const filters = ['Ziarah', 'Rekreasi', 'Budaya', 'Kuliner'];

  // Filter activities based on selection
  const filteredActivities = activities.filter(act => 
    act.categories.includes(activeFilter)
  );

  const handleCardClick = (activity) => {
    setSelectedActivity(activity);
    setIsModalOpen(true);
  };

  const handlePrevTestimonial = () => {
    setActiveSlide(prev => (prev - 1 + displayTestimonials.length) % displayTestimonials.length);
  };

  const handleNextTestimonial = () => {
    setActiveSlide(prev => (prev + 1) % displayTestimonials.length);
  };

  return (
    <main className="pt-20">
      {/* Hero Section */}
      <section className="relative w-full h-[600px] flex items-center justify-center overflow-hidden bg-surface-container-lowest">
        <div className="absolute inset-0 z-0">
          <img 
            alt="Tempat ibadah di lereng Bukit Kasih" 
            className="w-full h-full object-cover object-center scale-105" 
            src={backgroundZiarah}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-background"></div>
          <div className="absolute inset-0 bg-radial from-black/50 via-black/25 to-transparent"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-16">
          <span className="inline-block font-label-caps text-xs md:text-sm font-bold text-white bg-slate-900/80 border border-white/30 backdrop-blur-md px-5 py-2 rounded-full tracking-[0.2em] uppercase mb-5 shadow-lg">
            Pengalaman Spiritual & Alam
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight mb-5 drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] leading-tight">
            Aktivitas & Pengalaman Ziarah
          </h1>
          <p className="font-body-lg text-base sm:text-lg md:text-xl font-medium text-white max-w-2xl mx-auto mb-10 drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)] leading-relaxed">
            Rasakan kebersamaan dalam toleransi dan keindahan spiritual di tengah alam Minahasa yang sejuk dan berkabut.
          </p>
          
          {/* Floating Filter Bar */}
          <div className="bg-slate-900/85 backdrop-blur-xl border border-white/35 rounded-full p-2 inline-flex items-center mx-auto shadow-[0_8px_32px_rgba(0,0,0,0.65)] max-w-full overflow-x-auto hide-scrollbar">
            <div className="flex items-center gap-2 px-1">
              {filters.map((filter) => (
                <button 
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-6 py-2.5 font-body-md text-sm md:text-base rounded-full transition-all duration-300 whitespace-nowrap cursor-pointer ${
                    activeFilter === filter 
                      ? 'bg-white text-slate-950 font-bold shadow-md scale-[1.02]' 
                      : 'text-white/90 font-semibold hover:text-white hover:bg-white/15'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Experiences Grid */}
      <section 
        ref={sectionRef}
        className={`max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-20 reveal ${
          sectionActive ? 'active' : ''
        }`}
      >
        <div className="mb-16 flex justify-between items-end">
          <div className="text-left">
            <h2 className="font-headline-lg text-headline-lg text-on-background mb-2">Aktivitas Kategori: {activeFilter}</h2>
            <p className="font-body-lg text-body-lg text-subtext dark:text-slate-400">Rekomendasi kegiatan menarik dan berkesan selama kunjungan Anda.</p>
          </div>
        </div>

        {/* Bento Grid Layout (Dynamic based on filter) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter auto-rows-[400px] transition-all duration-500">
          {isLoading ? (
            <div className="col-span-12 flex flex-col items-center justify-center p-20 bg-slate-50 dark:bg-white/5 rounded-24">
              <span className="material-symbols-outlined text-[48px] text-primary mb-2 animate-spin">refresh</span>
              <p className="text-subtext dark:text-slate-400">Memuat aktivitas...</p>
            </div>
          ) : fetchError ? (
            <div className="col-span-12 flex flex-col items-center justify-center p-20 bg-red-50 dark:bg-red-500/10 rounded-24">
              <span className="material-symbols-outlined text-[48px] text-red-500 mb-2">error</span>
              <p className="text-red-500">{fetchError}</p>
            </div>
          ) : filteredActivities.length > 0 ? (
            filteredActivities.map((act) => {
              const isBookmarked = bookmarkedIds.some((bId) => String(bId) === String(act.id));
              // Handle layout span based on item index or custom settings
              const spanClass = act.gridSpan || (filteredActivities.length === 1 ? 'md:col-span-12' : 'md:col-span-6');
              
              return (
                <article 
                  key={act.id}
                  onClick={() => handleCardClick(act)}
                  className={`${spanClass} group relative rounded-24 overflow-hidden shadow-md cursor-pointer border border-outline-variant/10`}
                >
                  <img 
                    alt={act.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    src={resolveImageUrl(act.image)}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = backgroundZiarah;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent"></div>
                  
                  {/* Content overlay */}
                  <div className="absolute inset-0 p-8 flex flex-col justify-end text-white text-left">
                    <div className="mb-auto flex justify-between items-start">
                      <span className="bg-primary/90 dark:bg-primary-container backdrop-blur-md px-3 py-1 rounded-full font-label-caps text-[10px] tracking-widest uppercase text-white dark:text-on-primary-container">
                        {act.meta}
                      </span>
                      <button 
                        type="button"
                        onClick={(e) => handleToggleBookmark(act.id, act.title, e)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer group/btn active:scale-95 shadow-md ${
                          isBookmarked
                            ? 'bg-slate-900/85 border border-[#FEBB02]/70 text-[#FEBB02]'
                            : 'glass-panel text-white hover:bg-white/90 dark:hover:bg-white/20 hover:text-[#FEBB02]'
                        }`}
                        aria-label="Bookmark"
                        title={isBookmarked ? 'Tersimpan di Rencana Perjalanan' : 'Simpan ke Rencana Perjalanan'}
                      >
                        {isBookmarked ? (
                          <svg className="w-5 h-5 fill-[#FEBB02] text-[#FEBB02] drop-shadow-[0_0_6px_rgba(254,187,2,0.5)] transition-transform duration-200 scale-110" viewBox="0 0 24 24">
                            <path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 fill-current transition-colors duration-200 group-hover/btn:text-[#FEBB02]" viewBox="0 0 24 24">
                            <path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z" />
                          </svg>
                        )}
                      </button>
                    </div>
                    
                    <div className="transition-transform duration-500">
                      <div className="flex items-center gap-2 mb-2 text-white/90 font-body-md text-sm">
                        <span className="material-symbols-outlined text-[18px] text-accent-gold">location_on</span>
                        <span>{act.location}</span>
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold mb-2 leading-tight text-white">
                        {act.title}
                      </h3>
                      <p className="font-body-md text-white/90 line-clamp-2 max-w-xl mb-4 text-xs md:text-sm leading-relaxed">
                        {act.description}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <div className="text-xs text-white/70 font-medium">
                          {act.hours}
                        </div>
                        <button className="bg-white dark:bg-surface-bright text-primary px-5 py-2 rounded-full font-body-md text-xs font-semibold hover:bg-slate-100 transition-colors shadow-sm cursor-pointer">
                          Selengkapnya
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="col-span-12 flex flex-col items-center justify-center p-20 bg-slate-50 dark:bg-white/5 rounded-24">
              <span className="material-symbols-outlined text-[48px] text-subtext mb-2">sentiment_dissatisfied</span>
              <p className="text-subtext dark:text-slate-400">Tidak ada aktivitas ditemukan untuk kategori ini.</p>
            </div>
          )}
        </div>
      </section>

      {/* Testimonial Section */}
      <section 
        ref={testimonialRef}
        className={`relative w-full py-24 overflow-hidden reveal ${
          testimonialActive ? 'active' : ''
        }`}
      >
        <div className="absolute inset-0 z-0">
          <img 
            alt="Monumen Tugu Toleransi Bukit Kasih" 
            className="w-full h-full object-cover" 
            src={heroMonumen}
          />
          <div className="absolute inset-0 bg-primary-container/20 dark:bg-black/60 backdrop-blur-[2px]"></div>
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <div className="glass-panel-light rounded-24 p-8 md:p-16 shadow-xl border border-white/40 relative">
            
            {/* Absolute navigation arrows on testimonial */}
            <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 flex justify-between z-20 pointer-events-none">
              <button 
                onClick={handlePrevTestimonial}
                className="w-10 h-10 rounded-full bg-white/70 hover:bg-white dark:bg-black/50 dark:hover:bg-black/80 flex items-center justify-center shadow-md text-primary dark:text-white transition-colors cursor-pointer pointer-events-auto active:scale-95"
                aria-label="Testimonial Sebelumnya"
              >
                <span className="material-symbols-outlined text-xl">chevron_left</span>
              </button>
              <button 
                onClick={handleNextTestimonial}
                className="w-10 h-10 rounded-full bg-white/70 hover:bg-white dark:bg-black/50 dark:hover:bg-black/80 flex items-center justify-center shadow-md text-primary dark:text-white transition-colors cursor-pointer pointer-events-auto active:scale-95"
                aria-label="Testimonial Berikutnya"
              >
                <span className="material-symbols-outlined text-xl">chevron_right</span>
              </button>
            </div>

            <span className="material-symbols-outlined text-[48px] text-primary/40 dark:text-secondary-fixed-dim/40 mb-4 select-none">
              format_quote
            </span>

            {/* Carousel Active Slide */}
            <div className="min-h-[160px] flex flex-col justify-center transition-all duration-500">
              <p className="font-headline-md text-headline-md text-primary dark:text-secondary-fixed mb-8 leading-relaxed italic text-lg md:text-xl">
                "{displayTestimonials[activeSlide]?.text}"
              </p>
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full overflow-hidden mb-3 border-2 border-white dark:border-slate-800 shadow-sm bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary dark:text-secondary-fixed text-2xl select-none">
                    account_circle
                  </span>
                </div>
                <h4 className="font-bold text-on-surface text-base md:text-lg">
                  {displayTestimonials[activeSlide]?.author}
                </h4>
                <span className="font-body-md text-body-md text-subtext dark:text-slate-400 text-xs md:text-sm">
                  {displayTestimonials[activeSlide]?.role}
                </span>
              </div>
            </div>
            
            {/* Carousel Indicators */}
            <div className="flex justify-center gap-2.5 mt-8 z-20">
              {displayTestimonials.map((_, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    activeSlide === idx 
                      ? 'w-8 bg-primary dark:bg-secondary' 
                      : 'w-2 bg-outline-variant hover:bg-primary/50 dark:hover:bg-secondary/50'
                  }`}
                  aria-label={`Pilih Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Activity Detail Modal */}
      {selectedActivity && (
        <Modal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          title={selectedActivity.title}
        >
          <div className="flex flex-col gap-6">
            <div className="w-full h-64 rounded-2xl overflow-hidden shadow-inner bg-slate-100">
              <img 
                src={resolveImageUrl(selectedActivity.image)} 
                alt={selectedActivity.title} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = backgroundZiarah;
                }}
              />
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-accent-gold">
                <span className="material-symbols-outlined text-[16px]">location_on</span>
                <span>{selectedActivity.location}</span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant dark:text-slate-300 leading-relaxed">
                {selectedActivity.description}
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-outline-variant/20 text-sm">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-primary dark:text-secondary-fixed text-xs font-semibold">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    <span>Jadwal Operasional</span>
                  </div>
                  <p className="text-subtext dark:text-slate-400 text-xs">{selectedActivity.hours}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-primary dark:text-secondary-fixed text-xs font-semibold">
                    <span className="material-symbols-outlined text-[16px]">fitness_center</span>
                    <span>Tingkat Kesulitan</span>
                  </div>
                  <p className="text-subtext dark:text-slate-400 text-xs">{selectedActivity.difficulty}</p>
                </div>
              </div>

              <div className="bg-primary/5 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-2xl p-5 mt-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary dark:text-secondary-fixed-dim mt-0.5">tips_and_updates</span>
                  <div className="text-left">
                    <h4 className="font-bold text-primary dark:text-secondary-fixed-dim text-sm mb-1">Tips Pendakian:</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant dark:text-slate-300 text-xs leading-relaxed">
                      {selectedActivity.tips}
                    </p>
                  </div>
                </div>
              </div>

              {/* Reviews Section */}
              <div className="border-t border-outline-variant/20 pt-6 mt-6">
                <h4 className="font-bold text-on-surface text-base mb-4 flex items-center gap-2 text-left">
                  <span className="material-symbols-outlined text-primary dark:text-secondary-fixed text-[20px]">rate_review</span>
                  <span>Ulasan Pengunjung ({reviews.filter(r => r.activityId === selectedActivity.id && r.status !== 'HIDDEN').length})</span>
                </h4>
                
                {/* List of reviews */}
                <div className="space-y-4 mb-6 max-h-48 overflow-y-auto pr-2">
                  {reviews.filter(r => r.activityId === selectedActivity.id && r.status !== 'HIDDEN').length > 0 ? (
                    reviews.filter(r => r.activityId === selectedActivity.id && r.status !== 'HIDDEN').map((rev) => (
                      <div key={rev.id} className="p-4 rounded-xl border border-outline-variant/15 bg-slate-50/30 dark:bg-white/5 space-y-1 text-left">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-on-surface">{rev.author}</span>
                          <span className="text-subtext text-[10px]">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <svg
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < rev.rating
                                  ? 'fill-[#FEBB02] text-[#FEBB02]'
                                  : 'fill-current text-slate-300 dark:text-slate-600'
                              }`}
                              viewBox="0 0 24 24"
                            >
                              {i < rev.rating ? (
                                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                              ) : (
                                <path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z" />
                              )}
                            </svg>
                          ))}
                        </div>
                        <p className="text-on-surface-variant dark:text-slate-350 text-xs leading-relaxed">
                          "{rev.text}"
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-subtext dark:text-slate-400 italic text-left">Belum ada ulasan untuk aktivitas ini. Jadilah yang pertama!</p>
                  )}
                </div>

                {/* Add review form */}
                {user ? (
                  user.role === 'Wisatawan' ? (
                    <form onSubmit={handleReviewSubmit} className="space-y-3 pt-4 border-t border-outline-variant/10 text-left">
                      <h5 className="text-xs font-bold text-on-surface">Tulis Ulasan Anda:</h5>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-subtext">Rating:</span>
                        <div className="flex items-center gap-1 select-none">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const isSelected = star <= ratingInput;
                            return (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRatingInput(star)}
                                className="p-0.5 cursor-pointer hover:scale-125 active:scale-95 transition-transform focus:outline-none"
                                aria-label={`Beri rating ${star} bintang`}
                              >
                                <svg
                                  className={`w-5 h-5 transition-colors duration-150 ${
                                    isSelected
                                      ? 'fill-[#FEBB02] text-[#FEBB02] drop-shadow-[0_0_4px_rgba(254,187,2,0.45)]'
                                      : 'fill-current text-slate-300 dark:text-slate-600 hover:text-[#FEBB02]/70'
                                  }`}
                                  viewBox="0 0 24 24"
                                >
                                  {isSelected ? (
                                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                                  ) : (
                                    <path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z" />
                                  )}
                                </svg>
                              </button>
                            );
                          })}
                          <span className="ml-1 text-xs font-bold text-[#d99b00] dark:text-[#FEBB02]">
                            ({ratingInput}/5)
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          required
                          value={reviewTextInput}
                          onChange={(e) => setReviewTextInput(e.target.value)}
                          placeholder="Tulis ulasan pengalaman Anda..."
                          className="flex-grow p-2.5 rounded-xl border border-outline-variant bg-white dark:bg-black/10 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <button 
                          type="submit" 
                          className="bg-[#0F4C81] text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-primary transition-colors cursor-pointer shrink-0"
                        >
                          Kirim
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-3 bg-slate-50 dark:bg-white/5 border border-outline-variant/15 rounded-xl text-left">
                      <p className="text-xs text-subtext dark:text-slate-400 italic">Akun pengelola tidak dapat memberikan ulasan pariwisata.</p>
                    </div>
                  )
                ) : (
                  <div className="p-3 bg-slate-50 dark:bg-white/5 border border-outline-variant/15 rounded-xl text-left">
                    <p className="text-xs text-subtext dark:text-slate-400">
                      Silakan **login sebagai Wisatawan** untuk dapat menulis ulasan mengenai aktivitas ini.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Toast Notification */}
      {isToastOpen && (
        <Toast 
          message={toastMessage} 
          type={toastType} 
          onClose={() => setIsToastOpen(false)}
        />
      )}
    </main>
  );
}
