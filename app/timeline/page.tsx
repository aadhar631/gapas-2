'use client';
import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MemoryCard from '@/components/memory/MemoryCard';
import { getMemoriesByYear } from '@/lib/data';
import { useMemories } from '@/lib/hooks';

const yearLabels: Record<number, string> = {
  2021: 'The Beginning',
  2022: 'Peak Chaos Energy',
  2023: 'Brotherhood Solidified',
  2024: 'Growing Up (barely)',
  2025: 'Still At It',
  2026: 'Now',
};

const yearEmojis: Record<number, string> = {
  2021: '🌱',
  2022: '🔥',
  2023: '🤝',
  2024: '🧠',
  2025: '🎯',
  2026: '⚡',
};

export default function TimelinePage() {
  const { data: MEMORIES = [], isLoading } = useMemories();
  const byYear = getMemoriesByYear(MEMORIES);
  const years = Object.keys(byYear).map(Number).sort((a, b) => b - a);
  const [activeYear, setActiveYear] = useState<number | null>(null);
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set(years.slice(0, 2)));

  const displayYears = activeYear ? [activeYear] : years;

  const toggleYear = (year: number) => {
    setExpandedYears((prev) => {
      const next = new Set(prev);
      if (next.has(year)) {
        next.delete(year);
      } else {
        next.add(year);
      }
      return next;
    });
  };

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
            our story, year by year
          </p>
          <h1
            className="font-display"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 800, color: '#2C1A0E', marginBottom: '16px' }}
          >
            The Timeline
          </h1>
          <p style={{ color: '#6B4C3B', maxWidth: '480px', margin: '0 auto 28px', fontFamily: "'Lato', sans-serif", fontSize: '1rem', lineHeight: 1.6 }}>
            From strangers in one corridor to brothers for life. Here&apos;s how it all went down.
          </p>

          {/* Year filter tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <button
              onClick={() => setActiveYear(null)}
              style={{
                padding: '8px 18px',
                borderRadius: '999px',
                border: `1.5px solid ${activeYear === null ? '#C9A96E' : '#E8DCCF'}`,
                background: activeYear === null ? 'rgba(201,169,110,0.18)' : '#FFF8EE',
                color: activeYear === null ? '#A8843F' : '#6B4C3B',
                fontWeight: activeYear === null ? 700 : 400,
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontFamily: "'Lato', sans-serif",
                transition: 'all 0.2s ease',
              }}
            >
              All Years
            </button>
            {years.map((y) => (
              <button
                key={y}
                onClick={() => setActiveYear(activeYear === y ? null : y)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '999px',
                  border: `1.5px solid ${activeYear === y ? '#C9A96E' : '#E8DCCF'}`,
                  background: activeYear === y ? 'rgba(201,169,110,0.18)' : '#FFF8EE',
                  color: activeYear === y ? '#A8843F' : '#6B4C3B',
                  fontWeight: activeYear === y ? 700 : 400,
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontFamily: "'Lato', sans-serif",
                  transition: 'all 0.2s ease',
                }}
              >
                {y}
              </button>
            ))}
          </div>
        </section>

        {/* Tree Timeline */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px 80px', position: 'relative' }}>

          {displayYears.map((year, yi) => {
            const memories = byYear[year] || [];
            const isExpanded = expandedYears.has(year);

            return (
              <div key={year} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>

                {/* Trunk connector from above (skip first) */}
                {yi > 0 && (
                  <div style={{
                    width: '3px',
                    height: '48px',
                    background: 'linear-gradient(to bottom, rgba(201,169,110,0.5), rgba(201,169,110,0.8))',
                    flexShrink: 0,
                  }} />
                )}

                {/* Year Node Button */}
                <button
                  onClick={() => toggleYear(year)}
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    background: 'linear-gradient(135deg, #F5EFE4 0%, #EDE3D4 100%)',
                    border: '3px solid rgba(201,169,110,0.5)',
                    borderRadius: '20px',
                    padding: '14px 28px',
                    cursor: 'pointer',
                    boxShadow: isExpanded
                      ? '0 0 0 6px rgba(201,169,110,0.15), 0 8px 32px rgba(61,43,31,0.3)'
                      : '0 4px 16px rgba(61,43,31,0.2)',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontSize: '1.4rem' }}>{yearEmojis[year] || '📅'}</span>
                  <div style={{ textAlign: 'left' }}>
                    <div className="font-display" style={{ fontSize: '1.8rem', fontWeight: 800, lineHeight: 1, color: '#A8843F' }}>
                      {year}
                    </div>
                    {yearLabels[year] && (
                      <div className="font-hand" style={{ fontSize: '0.85rem', color: '#6B4C3B', marginTop: '2px' }}>
                        {yearLabels[year]}
                      </div>
                    )}
                  </div>
                  <div style={{
                    background: 'rgba(201,169,110,0.15)',
                    border: '1px solid rgba(201,169,110,0.3)',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    fontSize: '0.72rem',
                    color: '#A8843F',
                    fontFamily: "'Lato', sans-serif",
                    fontWeight: 700,
                    marginLeft: '4px',
                  }}>
                    {memories.length} {memories.length === 1 ? 'memory' : 'memories'}
                  </div>
                  <span style={{
                    color: '#C9A96E',
                    fontSize: '1rem',
                    fontFamily: "'Lato', sans-serif",
                    transition: 'transform 0.3s ease',
                    display: 'inline-block',
                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}>▼</span>
                </button>

                {/* Expanded memories — branches left/right */}
                {isExpanded && memories.length > 0 && (
                  <div style={{ width: '100%', position: 'relative', paddingTop: '0' }}>

                    {/* Short trunk from node to branch rows */}
                    <div style={{
                      width: '3px',
                      height: '32px',
                      background: 'rgba(201,169,110,0.6)',
                      margin: '0 auto',
                    }} />

                    {/* Rows of 2 cards alternating (left/right branches) */}
                    <BranchRows memories={memories} year={year} />
                  </div>
                )}

                {/* Trunk connector going down (not the last) */}
                {yi < displayYears.length - 1 && (
                  <div style={{
                    width: '3px',
                    height: isExpanded && memories.length > 0 ? '48px' : '0',
                    background: 'linear-gradient(to bottom, rgba(201,169,110,0.8), rgba(201,169,110,0.4))',
                    flexShrink: 0,
                    marginTop: isExpanded && memories.length > 0 ? '0' : '0',
                  }} />
                )}

                {/* Bottom end ornament for last year */}
                {yi === displayYears.length - 1 && (
                  <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: '3px', height: '20px', background: 'linear-gradient(to bottom, rgba(201,169,110,0.6), transparent)' }} />
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#C9A96E', boxShadow: '0 0 12px rgba(201,169,110,0.5)' }} />
                  </div>
                )}
              </div>
            );
          })}

          {MEMORIES.length === 0 && !isLoading && (
            <div style={{ textAlign: 'center', padding: '80px 24px', color: '#8B6E5A' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📭</div>
              <p className="font-display" style={{ fontSize: '1.4rem', color: '#6B4C3B', marginBottom: '8px' }}>
                No memories yet
              </p>
              <p style={{ fontFamily: "'Lato', sans-serif", fontSize: '0.9rem' }}>
                Upload some memories to see the timeline grow!
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

function BranchRows({ memories, year }: { memories: any[]; year: number }) {
  // Pair memories into rows of 2 for branch layout
  const rows: any[][] = [];
  for (let i = 0; i < memories.length; i += 2) {
    rows.push(memories.slice(i, i + 2));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0', alignItems: 'center' }}>
      {rows.map((pair, ri) => {
        const left = pair[0];
        const right = pair[1];
        const isLast = ri === rows.length - 1;

        return (
          <div key={ri} style={{ width: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Horizontal branch line */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              position: 'relative',
              marginBottom: '0',
            }}>
              {/* Left branch arm */}
              <div style={{ flex: 1, height: '2px', background: 'linear-gradient(to left, rgba(201,169,110,0.7), rgba(201,169,110,0.1))', marginRight: right ? '0' : 'auto' }} />
              {/* Center pip on trunk */}
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#C9A96E',
                border: '2px solid #FAF7F2',
                flexShrink: 0,
                boxShadow: '0 0 8px rgba(201,169,110,0.4)',
                zIndex: 1,
              }} />
              {/* Right branch arm */}
              {right ? (
                <div style={{ flex: 1, height: '2px', background: 'linear-gradient(to right, rgba(201,169,110,0.7), rgba(201,169,110,0.1))' }} />
              ) : (
                <div style={{ flex: 1 }} />
              )}
            </div>

            {/* Cards side by side */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: right ? '1fr 1fr' : '1fr 1fr',
              gap: '20px',
              width: '100%',
              maxWidth: '900px',
              padding: '16px 0',
            }}>
              {/* Left card */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ width: '100%', maxWidth: '420px' }}>
                  <MemoryCard memory={left} />
                </div>
              </div>

              {/* Right card (or empty spacer) */}
              {right ? (
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div style={{ width: '100%', maxWidth: '420px' }}>
                    <MemoryCard memory={right} />
                  </div>
                </div>
              ) : (
                <div />
              )}
            </div>

            {/* Vertical trunk segment between rows */}
            {!isLast && (
              <div style={{
                width: '3px',
                height: '32px',
                background: 'rgba(201,169,110,0.5)',
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}
