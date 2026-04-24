'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useInsideJokes } from '@/lib/hooks';
import type { InsideJoke, ReactionEmoji } from '@/lib/types';
import { Pencil, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { mutate } from 'swr';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

const smallCircleBtnStyle: React.CSSProperties = {
  width: '28px',
  height: '28px',
  borderRadius: '50%',
  border: '1px solid rgba(201,169,110,0.3)',
  background: 'rgba(255,255,255,0.9)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  transition: 'transform 0.2s ease',
};

const CATEGORY_LABELS: Record<InsideJoke['category'], { emoji: string; label: string }> = {
  roast: { emoji: '🔥', label: 'Roast' },
  chat: { emoji: '💬', label: 'Chat Log' },
  meme: { emoji: '😂', label: 'Meme' },
  dialogue: { emoji: '🎭', label: 'Dialogue' },
  moment: { emoji: '✨', label: 'Iconic Moment' },
};

const REACTION_EMOJIS: ReactionEmoji[] = ['😂', '❤️', '🔥', '💀', '🫡'];

function JokeCard({ joke }: { joke: InsideJoke }) {
  const router = useRouter();
  const { memberName } = useAuth();
  const [localReactions, setLocalReactions] = useState(joke.reactions || []);

  const myReaction = localReactions.find(r => r.memberName && r.memberName === memberName);
  const activeEmoji = myReaction?.emoji;

  const [expanded, setExpanded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const cat = CATEGORY_LABELS[joke.category];

  const handleDeleteConfirmed = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const { error } = await supabase.from('inside_jokes').delete().eq('id', joke.id);
      if (error) throw error;
      mutate('inside_jokes');
    } catch (err: any) {
      setDeleteError(err.message || 'Something went wrong.');
      setIsDeleting(false);
    }
  };

  const handleEdit = () => {
    router.push(`/upload?joke=${joke.id}`);
  };

  const handleReact = async (emoji: ReactionEmoji) => {
    if (!memberName) {
      alert("Please sign in to react!");
      return;
    }

    const updated = [...localReactions];
    const existingIndex = updated.findIndex((r) => r.memberName === memberName);

    if (existingIndex !== -1) {
      if (updated[existingIndex].emoji === emoji) {
        updated.splice(existingIndex, 1);
      } else {
        updated[existingIndex].emoji = emoji;
      }
    } else {
      updated.push({ emoji, memberName });
    }

    setLocalReactions(updated);

    // Persist to inside jokes
    await supabase.from('inside_jokes').update({ reactions: updated }).eq('id', joke.id);
  };

  const getCount = (emoji: ReactionEmoji) => {
    return localReactions.reduce((acc, r) => {
      if (r.emoji !== emoji) return acc;
      return acc + (r.count ?? 1);
    }, 0);
  };

  return (
    <div
      className="memory-card"
      style={{ overflow: 'hidden', opacity: isDeleting ? 0.5 : 1, pointerEvents: isDeleting ? 'none' : 'auto', position: 'relative' }}
    >
      {/* Delete Confirmation Overlay */}
      {showDeleteConfirm && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(250,247,242,0.96)',
          backdropFilter: 'blur(4px)',
          zIndex: 20,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: '14px', padding: '24px',
          animation: 'fadeIn 0.2s ease',
        }}>
          <button onClick={() => setShowDeleteConfirm(false)} style={{ position: 'absolute', top: '12px', right: '12px', background: '#F0E9DC', border: 'none', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#6B4C3B' }}>
            <X size={14} />
          </button>
          <div style={{ fontSize: '2rem' }}>🗑️</div>
          <p className="font-display" style={{ color: '#2C1A0E', fontSize: '1rem', fontWeight: 700, textAlign: 'center', margin: 0 }}>Delete this joke?</p>
          <p style={{ color: '#6B4C3B', fontSize: '0.8rem', textAlign: 'center', margin: 0, fontFamily: "'Lato', sans-serif", lineHeight: 1.5 }}>
            &ldquo;{joke.title}&rdquo;<br /><span style={{ opacity: 0.7 }}>This cannot be undone.</span>
          </p>
          {deleteError && <p style={{ color: '#E8A891', fontSize: '0.75rem', fontFamily: "'Lato', sans-serif", textAlign: 'center', background: 'rgba(212,132,106,0.2)', padding: '8px 12px', borderRadius: '8px', margin: 0 }}>⚠️ {deleteError}</p>}
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button onClick={() => setShowDeleteConfirm(false)} style={{ padding: '9px 20px', borderRadius: '999px', border: '1px solid rgba(201,169,110,0.4)', background: 'rgba(201,169,110,0.1)', color: '#E8C98A', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem', fontFamily: "'Lato', sans-serif" }}>Cancel</button>
            <button onClick={handleDeleteConfirmed} disabled={isDeleting} style={{ padding: '9px 20px', borderRadius: '999px', border: 'none', background: isDeleting ? 'rgba(212,132,106,0.5)' : 'linear-gradient(135deg, #D4846A, #C06040)', color: '#FAF7F2', fontWeight: 700, cursor: isDeleting ? 'not-allowed' : 'pointer', fontSize: '0.85rem', fontFamily: "'Lato', sans-serif", boxShadow: '0 4px 12px rgba(212,132,106,0.35)' }}>{isDeleting ? 'Deleting…' : 'Delete Forever'}</button>
          </div>
        </div>
      )}

      {/* Management Buttons */}
      <div style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        display: 'flex',
        gap: '8px',
        zIndex: 5,
      }}>
        <button
          onClick={handleEdit}
          title="Edit Joke"
          style={smallCircleBtnStyle}
        >
          <Pencil size={14} color="#A8843F" />
        </button>
        <button
          onClick={() => { setShowDeleteConfirm(true); setDeleteError(null); }}
          title="Delete Joke"
          style={{ ...smallCircleBtnStyle, borderColor: 'rgba(212,132,106,0.3)' }}
        >
          <Trash2 size={14} color="#D4846A" />
        </button>
      </div>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F5EFE4 0%, #EDE3D4 100%)',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
          borderBottom: '1px solid #E8DCCF',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(201,169,110,0.2)',
              border: '1px solid rgba(201,169,110,0.35)',
              borderRadius: '999px',
              padding: '3px 11px',
              fontSize: '0.72rem',
              color: '#A8843F',
              fontFamily: "'Lato', sans-serif",
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              marginBottom: '8px',
            }}
          >
            {cat.emoji} {cat.label}
          </span>
          <h3
            className="font-display"
            style={{ fontSize: '1.1rem', color: '#2C1A0E', lineHeight: 1.3 }}
          >
            {joke.title}
          </h3>
        </div>
      </div>

      <div style={{ padding: '20px 24px' }}>
        {/* Description */}
        <p
          style={{
            fontSize: '0.875rem',
            color: '#6B4C3B',
            lineHeight: 1.6,
            marginBottom: '16px',
            fontFamily: "'Lato', sans-serif",
            fontStyle: 'italic',
          }}
        >
          {joke.description}
        </p>

        {/* Content */}
        <div
          style={{
            background: '#F5EFE4',
            borderRadius: '12px',
            padding: '16px 18px',
            marginBottom: '16px',
            maxHeight: expanded ? 'none' : '120px',
            overflow: expanded ? 'visible' : 'hidden',
            position: 'relative',
          }}
        >
          <pre
            className="font-hand"
            style={{
              fontSize: '1rem',
              color: '#3D2B1F',
              lineHeight: 1.7,
              whiteSpace: 'pre-wrap',
              fontFamily: "'Caveat', cursive",
              margin: 0,
            }}
          >
            {joke.content}
          </pre>
          {!expanded && (
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '40px',
                background: 'linear-gradient(to bottom, transparent, #F5EFE4)',
              }}
            />
          )}
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            background: 'none',
            border: 'none',
            color: '#A8843F',
            fontSize: '0.8rem',
            fontWeight: 700,
            cursor: 'pointer',
            padding: '0 0 12px',
            fontFamily: "'Lato', sans-serif",
          }}
        >
          {expanded ? 'Show less ↑' : 'Read full joke →'}
        </button>

        {/* Members involved */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {joke.involvedMembers.map((m) => (
            <span key={m} className="tag">
              {m}
            </span>
          ))}
          <span style={{ fontSize: '0.72rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif", alignSelf: 'center', marginLeft: '4px' }}>
            uploaded by {joke.uploadedBy}
          </span>
        </div>

        {/* Reactions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {REACTION_EMOJIS.map((emoji) => {
            const count = getCount(emoji);
            const active = activeEmoji === emoji;
            return (
              <button
                key={emoji}
                onClick={() => handleReact(emoji)}
                className={`reaction-btn ${active ? 'active' : ''}`}
                style={{
                  background: active ? 'rgba(201,169,110,0.25)' : 'rgba(240,233,220,0.6)',
                  border: `1px solid ${active ? '#C9A96E' : '#E8DCCF'}`,
                  transform: active ? 'scale(1.08)' : 'scale(1)',
                  fontWeight: active ? 700 : 400,
                }}
              >
                {emoji}
                {count > 0 && (
                  <span style={{ fontSize: '0.8rem', color: active ? '#A8843F' : '#6B4C3B', fontFamily: "'Lato', sans-serif" }}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function InsideJokesPage() {
  const { data: INSIDE_JOKES = [] } = useInsideJokes();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
      <Navbar />

      <main style={{ flex: 1, paddingTop: '88px' }}>
        {/* Header */}
        <section
          style={{
            padding: '56px 24px 40px',
            textAlign: 'center',
            background: 'linear-gradient(to bottom, #F0E9DC, #FAF7F2)',
          }}
        >
          <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', marginBottom: '8px' }}>
            the archives of chaos
          </p>
          <h1
            className="font-display"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 800, color: '#2C1A0E', marginBottom: '12px' }}
          >
            Inside Jokes Hall of Fame
          </h1>
          <p style={{ color: '#6B4C3B', maxWidth: '520px', margin: '0 auto 24px', fontFamily: "'Lato', sans-serif", fontSize: '1rem', lineHeight: 1.6 }}>
            The roasts, the unhinged dialogues, the moments that never stop being funny. Outsiders won&apos;t get it. That&apos;s the point.
          </p>
          <button
            onClick={() => window.location.href = '/upload?joke=new'}
            style={{
              padding: '10px 24px',
              borderRadius: '999px',
              border: 'none',
              background: 'linear-gradient(135deg, #C9A96E 0%, #A8843F 100%)',
              color: '#FAF7F2',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              fontFamily: "'Lato', sans-serif",
              boxShadow: '0 4px 12px rgba(168,132,63,0.25)',
            }}
          >
            + Add New Joke
          </button>
        </section>

        {/* Warning banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(212,132,106,0.12), rgba(201,169,110,0.12))',
            border: '1px solid rgba(212,132,106,0.25)',
            borderRadius: '12px',
            margin: '0 24px 32px',
            padding: '14px 20px',
            maxWidth: '960px',
            marginLeft: 'auto',
            marginRight: 'auto',
            textAlign: 'center',
          }}
        >
          <p style={{ fontFamily: "'Caveat', cursive", fontSize: '1.05rem', color: '#6B4C3B' }}>
            ⚠️ These jokes are written with love. Roasting is our love language. Nobody is actually offended (probably).
          </p>
        </div>

        {/* Joke cards */}
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 80px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
              gap: '24px',
            }}
          >
            {INSIDE_JOKES.map((joke) => (
              <JokeCard key={joke.id} joke={joke} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
