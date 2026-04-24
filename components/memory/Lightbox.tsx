'use client';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import type { MediaItem } from '@/lib/types';

interface LightboxProps {
  items: MediaItem[];
  initialIndex: number;
  onClose: () => void;
}

export default function Lightbox({ items, initialIndex, onClose }: LightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const startPos = useRef({ x: 0, y: 0 });

  const currentItem = items[index];

  useEffect(() => {
    // Disable body scroll when open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  // Esc key to close and arrows to nav
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && index < items.length - 1) next();
      if (e.key === 'ArrowLeft' && index > 0) prev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const next = () => {
    if (index < items.length - 1) {
      setIndex(index + 1);
      resetZoom();
    }
  };

  const prev = () => {
    if (index > 0) {
      setIndex(index - 1);
      resetZoom();
    }
  };

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    // Prevent default scrolling and use wheel delta to zoom
    if (currentItem.type === 'video') return; // Don't zoom videos
    e.stopPropagation();
    setScale((prev) => Math.min(Math.max(1, prev - e.deltaY * 0.005), 5));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (scale > 1) {
      setDragging(true);
      startPos.current = { x: e.clientX - position.x, y: e.clientY - position.y };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragging && scale > 1) {
      setPosition({
        x: e.clientX - startPos.current.x,
        y: e.clientY - startPos.current.y,
      });
    }
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const lightboxContent = (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.95)',
        display: 'flex',
        flexDirection: 'column',
        backdropFilter: 'blur(8px)',
      }}
      onWheel={handleWheel}
    >
      {/* Header controls */}
      <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', zIndex: 10 }}>
        <div style={{ color: 'white', fontFamily: "'Lato', sans-serif" }}>
          {index + 1} / {items.length}
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          {currentItem.type === 'photo' && (
            <>
              <button title="Zoom In" onClick={() => setScale(s => Math.min(s + 0.5, 5))} style={btnStyle}><ZoomIn size={24} /></button>
              <button title="Zoom Out" onClick={() => setScale(s => Math.max(s - 0.5, 1))} style={btnStyle}><ZoomOut size={24} /></button>
            </>
          )}
          <button title="Close" onClick={onClose} style={btnStyle}><X size={28} /></button>
        </div>
      </div>

      {/* Main Content Area */}
      <div
        style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          transition: dragging ? 'none' : 'transform 0.2s ease',
          WebkitUserSelect: 'none',
          userSelect: 'none',
          maxWidth: '100%',
          maxHeight: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: scale > 1 ? (dragging ? 'grabbing' : 'grab') : 'default'
        }}>
          {currentItem.type === 'photo' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentItem.url}
              alt="Gallery item"
              draggable={false}
              style={{
                maxWidth: '100vw',
                maxHeight: '85vh',
                objectFit: 'contain'
              }}
            />
          ) : (
            <video
              src={currentItem.url}
              controls
              autoPlay
              loop
              style={{
                maxWidth: '100vw',
                maxHeight: '85vh',
                objectFit: 'contain'
              }}
            />
          )}
        </div>
      </div>

      {/* Nav Buttons */}
      {index > 0 && (
        <button onClick={prev} style={{ ...navBtnStyle, left: '20px' }}>
          <ChevronLeft size={40} />
        </button>
      )}
      {index < items.length - 1 && (
        <button onClick={next} style={{ ...navBtnStyle, right: '20px' }}>
          <ChevronRight size={40} />
        </button>
      )}
    </div>
  );

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(lightboxContent, document.body);
}

const btnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'white',
  cursor: 'pointer',
  opacity: 0.8,
};

const navBtnStyle: React.CSSProperties = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  background: 'rgba(255,255,255,0.1)',
  border: 'none',
  color: 'white',
  width: '60px',
  height: '60px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  backdropFilter: 'blur(4px)',
  zIndex: 10,
};
