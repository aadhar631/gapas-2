'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MemoryCard from '@/components/memory/MemoryCard';
import { useMemories } from '@/lib/hooks';
import type { MemoryTag, MediaType, MemberName } from '@/lib/types';
import { Search, X } from 'lucide-react';

const ALL_TAGS: MemoryTag[] = [
  'birthday', 'college', 'gym', 'hangout', 'festival',
  'old days', 'roast', 'brotherhood', 'random chaos', 'travel', 'late night', 'food',
];
const MEMBERS: MemberName[] = ['Garv', 'Ayush', 'Parv', 'Aadhar', 'Sparsh'];
const TYPES: { value: MediaType | 'all'; label: string; emoji: string }[] = [
  { value: 'all', label: 'All Types', emoji: '🗂️' },
  { value: 'photo', label: 'Photos', emoji: '📷' },
  { value: 'video', label: 'Videos', emoji: '🎬' },
  { value: 'text', label: 'Stories', emoji: '✍️' },
  { value: 'gallery', label: 'Gallery', emoji: '🖼️' },
];

function GalleryContent() {
  const searchParams = useSearchParams();
  const initMember = (searchParams.get('member') as MemberName) || 'all';

  const { data: MEMORIES = [], isLoading } = useMemories();
  const YEARS = [...new Set(MEMORIES.map((m) => m.year))].sort((a, b) => b - a);
  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState<MemoryTag[]>([]);
  const [selectedMember, setSelectedMember] = useState<MemberName | 'all'>(initMember);
  const [selectedType, setSelectedType] = useState<MediaType | 'all'>('all');
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');

  const filtered = useMemo(() => {
    return MEMORIES.filter((m) => {
      if (search) {
        const q = search.toLowerCase();
        const matches =
          m.title.toLowerCase().includes(q) ||
          m.caption.toLowerCase().includes(q) ||
          m.eventName.toLowerCase().includes(q) ||
          m.uploaderName.toLowerCase().includes(q) ||
          (m.storyText ?? '').toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q) ||
          m.tags.some((t) => t.includes(q));
        if (!matches) return false;
      }
      if (selectedMember !== 'all') {
        if (m.uploaderName !== selectedMember && !(m.memoryAbout ?? []).includes(selectedMember)) return false;
      }
      if (selectedType !== 'all' && m.mediaType !== selectedType) return false;
      if (selectedYear !== 'all' && m.year !== selectedYear) return false;
      if (selectedTags.length > 0) {
        if (!selectedTags.some((t) => m.tags.includes(t))) return false;
      }
      return true;
    });
  }, [MEMORIES, search, selectedTags, selectedMember, selectedType, selectedYear]);

  const toggleTag = (tag: MemoryTag) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const clearAll = () => {
    setSearch('');
    setSelectedTags([]);
    setSelectedMember('all');
    setSelectedType('all');
    setSelectedYear('all');
  };

  const hasFilters = search || selectedTags.length > 0 || selectedMember !== 'all' || selectedType !== 'all' || selectedYear !== 'all';

  if (isLoading && MEMORIES.length === 0) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
        <Navbar />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p className="font-hand" style={{ fontSize: '1.5rem', color: '#C9A96E' }}>Unearthing memories...</p>
        </main>
        <Footer />
      </div>
    );
  }

  const chipStyle = (active: boolean): React.CSSProperties => ({
    padding: '6px 14px',
    borderRadius: '999px',
    border: `1.5px solid ${active ? '#C9A96E' : '#E8DCCF'}`,
    background: active ? 'rgba(201,169,110,0.18)' : '#FFF8EE',
    color: active ? '#A8843F' : '#6B4C3B',
    fontWeight: active ? 700 : 400,
    cursor: 'pointer',
    fontSize: '0.82rem',
    fontFamily: "'Lato', sans-serif",
    transition: 'all 0.15s ease',
    whiteSpace: 'nowrap' as const,
  });

  const sectionLabel: React.CSSProperties = {
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#A8843F',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    fontFamily: "'Lato', sans-serif",
    marginBottom: '8px',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
      <Navbar />

      <main style={{ flex: 1, paddingTop: '88px' }}>
        {/* Header */}
        <section style={{ padding: '56px 24px 32px', textAlign: 'center', background: 'linear-gradient(to bottom, #F0E9DC, #FAF7F2)' }}>
          <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', marginBottom: '8px' }}>
            every moment, captured
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 800, color: '#2C1A0E', marginBottom: '12px' }}>
            Gallery
          </h1>
          <p style={{ color: '#6B4C3B', fontSize: '1rem', maxWidth: '480px', margin: '0 auto', fontFamily: "'Lato', sans-serif" }}>
            {MEMORIES.length} memories and counting. Search, filter, and relive.
          </p>
        </section>

        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 80px' }}>

          {/* ── ALWAYS-VISIBLE FILTER PANEL ── */}
          <div style={{
            background: '#FFF8EE',
            border: '1px solid #E8DCCF',
            borderRadius: '20px',
            padding: '28px',
            margin: '28px 0',
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
          }}>
            {/* Search row */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: '#FAF7F2',
                border: '1.5px solid #E8DCCF',
                borderRadius: '12px',
                padding: '10px 16px',
              }}>
                <Search size={18} style={{ color: '#C9A96E', flexShrink: 0 }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search memories, captions, events, locations..."
                  style={{
                    flex: 1, border: 'none', background: 'none', outline: 'none',
                    fontSize: '0.95rem', color: '#3D2B1F', fontFamily: "'Lato', sans-serif",
                  }}
                />
                {search && (
                  <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B6E5A' }}>
                    <X size={16} />
                  </button>
                )}
              </div>
              {hasFilters && (
                <button
                  onClick={clearAll}
                  style={{
                    padding: '10px 18px', borderRadius: '12px',
                    border: '1px solid #E8DCCF', background: '#FAF7F2',
                    color: '#8B6E5A', cursor: 'pointer', fontSize: '0.85rem',
                    fontFamily: "'Lato', sans-serif", whiteSpace: 'nowrap',
                  }}
                >
                  Clear all ✕
                </button>
              )}
            </div>

            {/* Type filter */}
            <div>
              <p style={sectionLabel}>Type</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {TYPES.map(t => (
                  <button key={t.value} onClick={() => setSelectedType(t.value)} style={chipStyle(selectedType === t.value)}>
                    {t.emoji} {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Member filter */}
            <div>
              <p style={sectionLabel}>Member</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button onClick={() => setSelectedMember('all')} style={chipStyle(selectedMember === 'all')}>👥 Everyone</button>
                {MEMBERS.map(m => (
                  <button key={m} onClick={() => setSelectedMember(selectedMember === m ? 'all' : m)} style={chipStyle(selectedMember === m)}>
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Year filter */}
            {YEARS.length > 0 && (
              <div>
                <p style={sectionLabel}>Year</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button onClick={() => setSelectedYear('all')} style={chipStyle(selectedYear === 'all')}>All Years</button>
                  {YEARS.map(y => (
                    <button key={y} onClick={() => setSelectedYear(selectedYear === y ? 'all' : y)} style={chipStyle(selectedYear === y)}>
                      {y}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tag filter */}
            <div>
              <p style={sectionLabel}>Tags</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {ALL_TAGS.map(tag => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      style={{
                        ...chipStyle(active),
                        background: active ? 'rgba(201,169,110,0.2)' : 'rgba(201,169,110,0.07)',
                        border: `1.5px solid ${active ? '#C9A96E' : 'rgba(201,169,110,0.25)'}`,
                      }}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results count */}
            <div style={{ borderTop: '1px solid #E8DCCF', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ color: '#8B6E5A', fontSize: '0.875rem', fontFamily: "'Lato', sans-serif", margin: 0 }}>
                Showing{' '}
                <strong style={{ color: '#A8843F' }}>{filtered.length}</strong>{' '}
                {filtered.length === 1 ? 'memory' : 'memories'}
                {hasFilters ? ' (filtered)' : ''}
              </p>
            </div>
          </div>

          {/* Memory grid */}
          {filtered.length > 0 ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: '24px',
            }}>
              {filtered.map((memory) => (
                <MemoryCard key={memory.id} memory={memory} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '80px 24px', color: '#8B6E5A' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
              <p className="font-display" style={{ fontSize: '1.4rem', color: '#6B4C3B', marginBottom: '8px' }}>
                No memories found
              </p>
              <p style={{ fontFamily: "'Lato', sans-serif", fontSize: '0.9rem' }}>
                Try clearing your filters or searching for something else.
              </p>
              {hasFilters && (
                <button
                  onClick={clearAll}
                  style={{
                    marginTop: '16px', padding: '10px 24px', borderRadius: '12px',
                    border: 'none', background: 'linear-gradient(135deg, #C9A96E, #A8843F)',
                    color: '#FAF7F2', fontWeight: 700, cursor: 'pointer',
                    fontFamily: "'Lato', sans-serif",
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
        <Navbar />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p className="font-hand" style={{ fontSize: '1.5rem', color: '#C9A96E' }}>Unearthing memories...</p>
        </main>
        <Footer />
      </div>
    }>
      <GalleryContent />
    </Suspense>
  );
}
