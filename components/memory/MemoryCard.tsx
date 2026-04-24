'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MapPin, Calendar, User, Tag, ChevronLeft, ChevronRight, Pencil, Trash2, X } from 'lucide-react';
import type { Memory, MediaItem } from '@/lib/types';
import ReactionBar from './ReactionBar';
import CommentSection from './CommentSection';
import Lightbox from './Lightbox';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { mutate } from 'swr';

interface MemoryCardProps {
  memory: Memory;
  compact?: boolean;
}

export default function MemoryCard({ memory, compact = false }: MemoryCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteConfirmed = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const { error } = await supabase.from('memories').delete().eq('id', memory.id);
      if (error) throw error;
      mutate('memories');
    } catch (err: any) {
      setDeleteError(err.message || 'Something went wrong.');
      setIsDeleting(false);
    }
  };

  const handleEdit = () => {
    router.push(`/upload?edit=${memory.id}`);
  };

  const mediaItems: MediaItem[] = memory.mediaItems && memory.mediaItems.length > 0
    ? memory.mediaItems
    : (memory.mediaUrl && memory.mediaType !== 'text')
      ? [{ url: memory.mediaUrl, type: (memory.mediaType === 'photo' ? 'photo' : 'video') }]
      : [];

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activeMedia = mediaItems[activeMediaIndex];

  return (
    <div
      className="memory-card"
      style={{
        overflow: 'hidden',
        position: 'relative',
        opacity: isDeleting ? 0.5 : 1,
        pointerEvents: isDeleting ? 'none' : 'auto',
        transition: 'opacity 0.3s ease',
      }}
    >
      {/* Management Controls */}
      <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '8px', zIndex: 5 }}>
        <button
          onClick={handleEdit}
          title="Edit Memory"
          style={{ ...smallCircleBtnStyle, background: 'rgba(255,255,255,0.9)', color: '#A8843F' }}
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => { setShowDeleteConfirm(true); setDeleteError(null); }}
          title="Delete Memory"
          style={{ ...smallCircleBtnStyle, background: 'rgba(255,255,255,0.9)', color: '#D4846A' }}
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Delete Confirmation Overlay — light version */}
      {showDeleteConfirm && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(250,247,242,0.96)',
            backdropFilter: 'blur(6px)',
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
            padding: '24px',
            animation: 'fadeIn 0.2s ease',
            border: '1px solid #E8DCCF',
            borderRadius: '16px',
          }}
        >
          <button
            onClick={() => setShowDeleteConfirm(false)}
            style={{ position: 'absolute', top: '12px', right: '12px', background: '#F0E9DC', border: 'none', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#6B4C3B' }}
          >
            <X size={14} />
          </button>
          <div style={{ fontSize: '2rem' }}>🗑️</div>
          <p className="font-display" style={{ color: '#2C1A0E', fontSize: '1rem', fontWeight: 700, textAlign: 'center', margin: 0 }}>
            Delete this memory?
          </p>
          <p style={{ color: '#6B4C3B', fontSize: '0.8rem', textAlign: 'center', margin: 0, fontFamily: "'Lato', sans-serif", lineHeight: 1.5 }}>
            &ldquo;{memory.title}&rdquo;<br />
            <span style={{ opacity: 0.7 }}>This cannot be undone.</span>
          </p>
          {deleteError && (
            <p style={{ color: '#C06040', fontSize: '0.75rem', fontFamily: "'Lato', sans-serif", textAlign: 'center', background: 'rgba(212,132,106,0.1)', padding: '8px 12px', borderRadius: '8px', margin: 0 }}>
              ⚠️ {deleteError}
            </p>
          )}
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button
              onClick={() => setShowDeleteConfirm(false)}
              style={{ padding: '9px 20px', borderRadius: '999px', border: '1.5px solid #E8DCCF', background: '#FFF8EE', color: '#6B4C3B', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem', fontFamily: "'Lato', sans-serif" }}
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteConfirmed}
              disabled={isDeleting}
              style={{ padding: '9px 20px', borderRadius: '999px', border: 'none', background: isDeleting ? '#E8DCCF' : 'linear-gradient(135deg, #D4846A, #C06040)', color: isDeleting ? '#8B6E5A' : '#FAF7F2', fontWeight: 700, cursor: isDeleting ? 'not-allowed' : 'pointer', fontSize: '0.85rem', fontFamily: "'Lato', sans-serif", boxShadow: '0 4px 12px rgba(212,132,106,0.25)', transition: 'all 0.2s ease' }}
            >
              {isDeleting ? 'Deleting…' : 'Delete Forever'}
            </button>
          </div>
        </div>
      )}

      {/* Media Gallery */}
      {mediaItems.length > 0 && activeMedia && (
        <div
          style={{ position: 'relative', width: '100%', aspectRatio: compact ? '4/3' : '16/9', overflow: 'hidden', background: '#F0E9DC', cursor: 'zoom-in' }}
        >
          {activeMedia.type === 'photo' ? (
            <Image
              src={activeMedia.url}
              alt={memory.title}
              fill
              unoptimized
              style={{ objectFit: 'cover', transition: 'transform 0.4s ease' }}
              sizes="(max-width: 768px) 100vw, 50vw"
              onClick={() => setLightboxIndex(activeMediaIndex)}
            />
          ) : (
            <video
              src={activeMedia.url}
              controls
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onClick={(e) => { e.preventDefault(); setLightboxIndex(activeMediaIndex); }}
            />
          )}

          {/* Carousel Arrows */}
          {mediaItems.length > 1 && (
            <>
              {activeMediaIndex > 0 && (
                <button onClick={(e) => { e.stopPropagation(); setActiveMediaIndex(activeMediaIndex - 1); }} style={{ ...carouselBtnStyle, left: '8px' }}>
                  <ChevronLeft size={20} />
                </button>
              )}
              {activeMediaIndex < mediaItems.length - 1 && (
                <button onClick={(e) => { e.stopPropagation(); setActiveMediaIndex(activeMediaIndex + 1); }} style={{ ...carouselBtnStyle, right: '8px' }}>
                  <ChevronRight size={20} />
                </button>
              )}
              <div style={{ position: 'absolute', bottom: '12px', left: '0', right: '0', display: 'flex', justifyContent: 'center', gap: '6px' }}>
                {mediaItems.map((_, i) => (
                  <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: i === activeMediaIndex ? '#C9A96E' : 'rgba(255,255,255,0.5)' }} />
                ))}
              </div>
            </>
          )}

          {/* Year badge */}
          <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(250,247,242,0.85)', color: '#A8843F', padding: '4px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, fontFamily: "'Caveat', cursive", backdropFilter: 'blur(4px)', border: '1px solid rgba(201,169,110,0.3)' }}>
            {memory.year}
          </div>
        </div>
      )}

      {/* Text-type memory header — light version */}
      {memory.mediaType === 'text' && (
        <div style={{ background: 'linear-gradient(135deg, #F5EFE4 0%, #EDE3D4 100%)', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E8DCCF' }}>
          <span style={{ fontSize: '2rem' }}>✍️</span>
          <span className="font-hand" style={{ color: '#A8843F', fontSize: '1rem' }}>Written Story</span>
          <span style={{ background: 'rgba(201,169,110,0.2)', color: '#A8843F', padding: '4px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, fontFamily: "'Caveat', cursive", border: '1px solid rgba(201,169,110,0.3)' }}>
            {memory.year}
          </span>
        </div>
      )}

      <div style={{ padding: compact ? '16px' : '20px' }}>
        {/* Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
          {memory.tags.slice(0, compact ? 2 : 4).map((tag) => (
            <span key={tag} className="tag">#{tag}</span>
          ))}
        </div>

        {/* Title */}
        <h3 className="font-display" style={{ fontSize: compact ? '1rem' : '1.2rem', fontWeight: 700, color: '#2C1A0E', marginBottom: '8px', lineHeight: 1.3 }}>
          {memory.title}
        </h3>

        {/* Caption */}
        <p style={{ fontSize: '0.875rem', color: '#6B4C3B', lineHeight: 1.6, marginBottom: '12px', fontFamily: "'Lato', sans-serif", fontStyle: 'italic' }}>
          &ldquo;{memory.caption}&rdquo;
        </p>

        {/* Story text (expandable) */}
        {memory.storyText && !compact && (
          <div style={{ marginBottom: '12px' }}>
            <p style={{ fontSize: '0.875rem', color: '#5C3D2E', lineHeight: 1.7, fontFamily: "'Lato', sans-serif", display: expanded ? 'block' : '-webkit-box', WebkitLineClamp: expanded ? 'unset' : 3, WebkitBoxOrient: 'vertical' as const, overflow: 'hidden' }}>
              {memory.storyText}
            </p>
            <button onClick={() => setExpanded(!expanded)} style={{ background: 'none', border: 'none', color: '#A8843F', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: '4px 0', fontFamily: "'Lato', sans-serif" }}>
              {expanded ? 'Read less ↑' : 'Read more →'}
            </button>
          </div>
        )}

        {/* Meta info */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.75rem', color: '#8B6E5A', marginBottom: '16px', paddingTop: '12px', borderTop: '1px solid #E8DCCF', fontFamily: "'Lato', sans-serif" }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><User size={12} />{memory.uploaderName}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} />{memory.location}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={12} />{memory.eventName}</span>
          {memory.memoryAbout && memory.memoryAbout.length > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Tag size={12} />{memory.memoryAbout.join(', ')}</span>
          )}
        </div>

        {/* Live Reactions + Comments */}
        {!compact && (
          <>
            <ReactionBar memoryId={memory.id} initialReactions={memory.reactions} />
            <CommentSection memoryId={memory.id} initialComments={memory.comments} />
          </>
        )}

        {compact && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {memory.reactions.slice(0, 3).map((r) => (
              <span key={r.emoji} style={{ fontSize: '0.8rem', color: '#8B6E5A', display: 'flex', alignItems: 'center', gap: '3px', fontFamily: "'Lato', sans-serif" }}>
                {r.emoji} {r.count}
              </span>
            ))}
          </div>
        )}
      </div>

      {lightboxIndex !== null && (
        <Lightbox items={mediaItems} initialIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
    </div>
  );
}

const carouselBtnStyle: React.CSSProperties = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  background: 'rgba(250,247,242,0.8)',
  border: '1px solid #E8DCCF',
  borderRadius: '50%',
  color: '#3D2B1F',
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  zIndex: 2,
};

const smallCircleBtnStyle: React.CSSProperties = {
  width: '28px',
  height: '28px',
  borderRadius: '50%',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
  transition: 'transform 0.2s ease',
};
