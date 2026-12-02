import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { resolveMediaSrc } from '../utils/mediaUrl';

interface ScreenshotLightboxProps {
  isOpen: boolean;
  images: string[];
  initialIndex: number;
  onClose: () => void;
}

export const ScreenshotLightbox: React.FC<ScreenshotLightboxProps> = ({
  isOpen,
  images,
  initialIndex,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const [displaySrc, setDisplaySrc] = useState('');

  useEffect(() => {
    let cancelled = false;
    const stored = images[currentIndex];
    if (!stored) {
      setDisplaySrc('');
      return;
    }
    void resolveMediaSrc(stored).then((url) => {
      if (!cancelled) {
        setDisplaySrc(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [images, currentIndex]);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setIsZoomed(false);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, images.length]);

  if (!isOpen || images.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
    setIsZoomed(false);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    setIsZoomed(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md select-none animate-in fade-in duration-200">
      {/* Top Bar Controls */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white z-20">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-zinc-800/80 border border-zinc-700">
            {currentIndex + 1} / {images.length}
          </span>
          <button
            onClick={() => setIsZoomed(!isZoomed)}
            className="p-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            title={isZoomed ? 'Зменшити' : 'Збільшити масштаб'}
          >
            {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
          title="Закрити (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Prev Navigation Button */}
      {images.length > 1 && (
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-zinc-800/70 hover:bg-zinc-700 text-white transition-all z-20 cursor-pointer"
          title="Попереднє (←)"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Main Image View */}
      <div
        className="max-w-[90vw] max-h-[85vh] flex items-center justify-center overflow-auto p-4 cursor-zoom-out"
        onClick={() => onClose()}
      >
        <img
          src={displaySrc}
          alt={`Скріншот ${currentIndex + 1}`}
          onClick={(e) => {
            e.stopPropagation();
            setIsZoomed(!isZoomed);
          }}
          className={`rounded-lg object-contain transition-all duration-200 shadow-2xl ${
            isZoomed ? 'scale-150 cursor-zoom-out' : 'max-h-[80vh] max-w-[85vw] cursor-zoom-in'
          }`}
        />
      </div>

      {/* Next Navigation Button */}
      {images.length > 1 && (
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-zinc-800/70 hover:bg-zinc-700 text-white transition-all z-20 cursor-pointer"
          title="Наступне (→)"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};
