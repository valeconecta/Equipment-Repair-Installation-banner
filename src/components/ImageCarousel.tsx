import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Play, Pause, Maximize2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ImageCarouselProps {
  images: string[];
  altPrefix?: string;
  autoplayInterval?: number;
}

export default function ImageCarousel({ images, altPrefix = 'Image', autoplayInterval = 5000 }: ImageCarouselProps) {
  const { language } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Translate labels inline based on language Context
  const labels = {
    play: language === 'es' ? 'Reproducir' : 'Play',
    pause: language === 'es' ? 'Pausar' : 'Pause',
    prev: language === 'es' ? 'Anterior' : 'Previous',
    next: language === 'es' ? 'Siguiente' : 'Next',
    of: language === 'es' ? 'de' : 'of',
    viewFullscreen: language === 'es' ? 'Ver en pantalla completa' : 'View Fullscreen',
    close: language === 'es' ? 'Cerrar' : 'Close'
  };

  useEffect(() => {
    if (isPlaying && images.length > 1) {
      timerRef.current = setInterval(() => {
        handleNext();
      }, autoplayInterval);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentIndex, images.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleDotClick = (index: number) => {
    setCurrentIndex(index);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Lightbox operations
  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const handleLightboxPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => (prev === null || prev === 0 ? images.length - 1 : prev - 1));
    }
  };

  const handleLightboxNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => (prev === null || prev === images.length - 1 ? 0 : prev + 1));
    }
  };

  if (!images || images.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Main Slide Window */}
      <div 
        className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-slate-900 rounded-3xl overflow-hidden group shadow-2xl border border-slate-100/10"
        onMouseEnter={() => setIsPlaying(false)}
        onMouseLeave={() => setIsPlaying(true)}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={currentIndex}
            src={images[currentIndex]}
            alt={`${altPrefix} - ${currentIndex + 1}`}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>

        {/* Ambient Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent pointer-events-none" />

        {/* Floating Quick Action Controls */}
        <div className="absolute top-4 right-4 z-10 flex items-center space-x-2">
          <button
            onClick={togglePlay}
            className="p-2.5 bg-slate-950/60 hover:bg-slate-950/85 backdrop-blur-md rounded-full text-white transition-all shadow-md active:scale-90"
            title={isPlaying ? labels.pause : labels.play}
            aria-label={isPlaying ? labels.pause : labels.play}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button
            onClick={() => openLightbox(currentIndex)}
            className="p-2.5 bg-slate-950/60 hover:bg-slate-950/85 backdrop-blur-md rounded-full text-white transition-all shadow-md active:scale-90"
            title={labels.viewFullscreen}
            aria-label={labels.viewFullscreen}
          >
            <Maximize2 size={18} />
          </button>
        </div>

        {/* Navigation Handlers */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/90 backdrop-blur-md text-white hover:text-brand-dark rounded-full transition-all duration-300 transform -translate-x-5 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 shadow-lg"
              title={labels.prev}
              aria-label={labels.prev}
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/90 backdrop-blur-md text-white hover:text-brand-dark rounded-full transition-all duration-300 transform translate-x-5 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 shadow-lg"
              title={labels.next}
              aria-label={labels.next}
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}

        {/* Slide Tracker Info Banner */}
        <div className="absolute bottom-6 left-6 right-6 z-10 flex items-center justify-between text-white text-sm">
          <div className="px-3 py-1.5 bg-slate-950/50 backdrop-blur-sm rounded-full font-sans tracking-wide">
            {currentIndex + 1} {labels.of} {images.length}
          </div>

          {/* Inline Slider Indicators / Dots */}
          {images.length > 1 && (
            <div className="flex space-x-2">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => handleDotClick(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-6 bg-brand-light shadow-md shadow-brand-light/50' : 'w-2 bg-white/40 hover:bg-white/70'}`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Autoplay Progress Bar */}
        {isPlaying && images.length > 1 && (
          <div className="absolute bottom-0 left-0 h-1 bg-white/20 w-full z-20">
            <motion.div
              key={currentIndex}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: autoplayInterval / 1000, ease: 'linear' }}
              className="h-full bg-brand-light shadow-lg"
            />
          </div>
        )}
      </div>

      {/* Grid of Thumbnails below slider */}
      {images.length > 1 && (
        <div className="flex items-center space-x-2 overflow-x-auto py-2 no-scrollbar scroll-smooth">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => handleDotClick(idx)}
              className={`relative flex-shrink-0 w-20 aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${idx === currentIndex ? 'border-brand-light scale-102 ring-2 ring-brand-light/30 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'}`}
            >
              <img
                src={img}
                alt={`${altPrefix} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox / Overlay Modal Slider */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-6 cursor-zoom-out"
          >
            {/* Topbar of Lightbox */}
            <div className="flex items-center justify-between text-white w-full max-w-7xl mx-auto py-2">
              <span className="font-sans font-medium text-sm tracking-wide text-slate-300">
                {altPrefix} - {lightboxIndex + 1} {labels.of} {images.length}
              </span>
              <button
                onClick={closeLightbox}
                className="p-3 bg-white/10 hover:bg-white/20 active:scale-95 text-white rounded-full transition-all"
                title={labels.close}
                aria-label={labels.close}
              >
                <X size={20} />
              </button>
            </div>

            {/* Immersive Slide Container */}
            <div className="relative flex-grow flex items-center justify-center max-w-7xl mx-auto w-full group">
              {/* Prev image button */}
              {images.length > 1 && (
                <button
                  onClick={handleLightboxPrev}
                  className="absolute left-2 sm:left-4 z-10 p-4 bg-white/5 hover:bg-white/25 active:scale-90 text-white rounded-full transition-all"
                  aria-label={labels.prev}
                >
                  <ChevronLeft size={32} />
                </button>
              )}

              {/* Main Expanded Image */}
              <motion.img
                key={lightboxIndex}
                src={images[lightboxIndex]}
                alt={`${altPrefix} fullscreen - ${lightboxIndex + 1}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()} // Stop propagation to not close when clicking image
                className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl cursor-default"
                referrerPolicy="no-referrer"
              />

              {/* Next image button */}
              {images.length > 1 && (
                <button
                  onClick={handleLightboxNext}
                  className="absolute right-2 sm:right-4 z-10 p-4 bg-white/5 hover:bg-white/25 active:scale-90 text-white rounded-full transition-all"
                  aria-label={labels.next}
                >
                  <ChevronRight size={32} />
                </button>
              )}
            </div>

            {/* Lightbox Horizontal Thumbnails */}
            <div 
              className="flex items-center justify-center space-x-2 py-4 max-w-7xl mx-auto w-full overflow-x-auto no-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setLightboxIndex(idx)}
                  className={`relative flex-shrink-0 w-16 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${idx === lightboxIndex ? 'border-brand-light scale-102 shadow-lg shadow-brand-light/20' : 'border-transparent opacity-40 hover:opacity-100'}`}
                >
                  <img
                    src={img}
                    alt={`${altPrefix} lightbox thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
