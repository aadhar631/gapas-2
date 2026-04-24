'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MemoryCard from '@/components/memory/MemoryCard';
import { MEMBERS, getFeaturedMemories } from '@/lib/data';
import { useMemories } from '@/lib/hooks';

const FRIENDSHIP_QUOTES = [
  {
    text: 'Not brothers by blood. Brothers by choice, chai, and shared chaos.',
    author: '— GAPA\'S, always',
  },
  {
    text: 'The best friendships are the ones where silence is comfortable and laughter is inevitable.',
    author: '— Every night on that rooftop',
  },
  {
    text: 'We didn\'t find each other. We just never left.',
    author: '— Since 2021',
  },
];

export default function HomePage() {
  const { data: MEMORIES = [] } = useMemories();
  const featured = getFeaturedMemories(MEMORIES);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % FRIENDSHIP_QUOTES.length);
    }, 4500);
    return () => clearInterval(t);
  }, []);

  const totalMemories = MEMORIES.length;
  const years = [...new Set(MEMORIES.map((m) => m.year))].length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* ─── HERO ─── */}
      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(160deg, #F0E9DC 0%, #FAF7F2 40%, #F5EFE4 70%, #FAF7F2 100%)',
        }}
      >
        {/* Decorative floating polaroids */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {[
            { src: MEMORIES[0]?.mediaUrl, rot: '-8deg', top: '8%', left: '3%', w: 160 },
            { src: MEMORIES[5]?.mediaUrl, rot: '6deg', top: '5%', right: '4%', w: 140 },
            { src: MEMORIES[3]?.mediaUrl, rot: '-4deg', bottom: '12%', left: '1%', w: 150 },
            { src: MEMORIES[8]?.mediaUrl, rot: '7deg', bottom: '8%', right: '3%', w: 145 },
          ]
            .filter((p) => p.src)
            .map((p, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: p.top,
                  left: p.left,
                  right: p.right,
                  bottom: p.bottom,
                  transform: `rotate(${p.rot})`,
                  animation: `float ${3.5 + i * 0.5}s ease-in-out infinite`,
                  '--rot': p.rot,
                  opacity: 0.6,
                } as React.CSSProperties}
              >
                <div className="polaroid" style={{ width: p.w }}>
                  <div style={{ position: 'relative', width: '100%', aspectRatio: '1', overflow: 'hidden' }}>
                    <Image src={p.src!} alt="" fill unoptimized style={{ objectFit: 'cover' }} sizes="200px" />
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Light overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(250,247,242,0.65)' }} />

        {/* Hero content */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            textAlign: 'center',
            padding: '120px 24px 80px',
            maxWidth: '900px',
            margin: '0 auto',
          }}
        >
          {/* Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(201,169,110,0.15)',
              border: '1px solid rgba(201,169,110,0.35)',
              borderRadius: '999px',
              padding: '6px 18px',
              marginBottom: '28px',
              backdropFilter: 'blur(8px)',
            }}
          >
            <span style={{ fontSize: '1rem' }}>📸</span>
            <span
              className="font-hand"
              style={{ color: '#A8843F', fontSize: '0.95rem', letterSpacing: '0.08em', fontWeight: 700 }}
            >
              Since 2021 · Five Brothers · One Story
            </span>
          </div>

          {/* Main title */}
          <h1
            className="font-display gold-text"
            style={{
              fontSize: 'clamp(4rem, 12vw, 9rem)',
              fontWeight: 800,
              lineHeight: 1,
              marginBottom: '24px',
              letterSpacing: '-0.02em',
            }}
          >
            GAPA&apos;S
          </h1>

          <p
            className="font-hand"
            style={{
              fontSize: 'clamp(1.2rem, 3vw, 1.7rem)',
              color: '#A8843F',
              marginBottom: '16px',
              lineHeight: 1.4,
              fontWeight: 700,
            }}
          >
            Garv · Ayush · Parv · Aadhar · Sparsh
          </p>

          <p
            style={{
              fontSize: 'clamp(0.95rem, 2vw, 1.1rem)',
              color: '#6B4C3B',
              maxWidth: '560px',
              margin: '0 auto 40px',
              lineHeight: 1.7,
              fontFamily: "'Lato', sans-serif",
            }}
          >
            Our official digital museum — every laugh, every roast, every 3am
            chai, every memory that made us who we are.
          </p>

          {/* CTA Buttons */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <Link
              href="/memory-wall"
              style={{
                padding: '14px 32px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #C9A96E 0%, #A8843F 100%)',
                color: '#FAF7F2',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '1rem',
                boxShadow: '0 4px 20px rgba(168,132,63,0.4)',
                fontFamily: "'Lato', sans-serif",
                transition: 'transform 0.2s ease',
              }}
            >
              Browse Memories →
            </Link>
            <Link
              href="/upload"
              style={{
                padding: '14px 32px',
                borderRadius: '999px',
                color: '#6B4C3B',
                background: '#FFF8EE',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '1rem',
                border: '1.5px solid #E8DCCF',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              + Add a Memory
            </Link>
          </div>

          {/* Stats */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '48px',
              marginTop: '56px',
              flexWrap: 'wrap',
            }}
          >
            {[
              { value: totalMemories + '+', label: 'Memories' },
              { value: years + '+', label: 'Years Together' },
              { value: '5', label: 'Brothers' },
              { value: '∞', label: 'Inside Jokes' },
            ].map((stat) => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div
                  className="font-display gold-text"
                  style={{ fontSize: '2.2rem', fontWeight: 800, lineHeight: 1 }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: '#8B6E5A',
                    marginTop: '4px',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    fontFamily: "'Lato', sans-serif",
                    fontWeight: 700,
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '120px',
            background: 'linear-gradient(to bottom, transparent, #FAF7F2)',
          }}
        />
      </section>

      {/* ─── QUOTE ─── */}
      <section
        style={{
          padding: '64px 24px',
          textAlign: 'center',
          background: '#FAF7F2',
        }}
      >
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div className="scrapbook-divider">
            <span className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', whiteSpace: 'nowrap' }}>
              words from the heart
            </span>
          </div>
          <div
            style={{
              minHeight: '100px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <blockquote
              className="font-display"
              style={{
                fontSize: 'clamp(1.1rem, 3vw, 1.5rem)',
                fontStyle: 'italic',
                color: '#3D2B1F',
                lineHeight: 1.6,
                marginBottom: '16px',
                transition: 'opacity 0.5s ease',
              }}
            >
              &ldquo;{FRIENDSHIP_QUOTES[quoteIndex].text}&rdquo;
            </blockquote>
            <cite
              className="font-hand"
              style={{ color: '#C9A96E', fontSize: '1rem', fontStyle: 'normal' }}
            >
              {FRIENDSHIP_QUOTES[quoteIndex].author}
            </cite>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
            {FRIENDSHIP_QUOTES.map((_, i) => (
              <button
                key={i}
                onClick={() => setQuoteIndex(i)}
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  border: 'none',
                  background: i === quoteIndex ? '#C9A96E' : '#E8DCCF',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'background 0.2s ease',
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURED MEMORIES ─── */}
      <section
        style={{
          padding: '0 24px 80px',
          background: '#FAF7F2',
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', marginBottom: '8px' }}>
              our best moments
            </p>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
                fontWeight: 700,
                color: '#2C1A0E',
              }}
            >
              Featured Memories
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '24px',
            }}
          >
            {featured.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link
              href="/memory-wall"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 28px',
                borderRadius: '999px',
                border: '2px solid #C9A96E',
                color: '#A8843F',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '0.95rem',
                fontFamily: "'Lato', sans-serif",
                transition: 'all 0.2s ease',
              }}
            >
              View All Memories →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── THE BOYS GLIMPSE ─── */}
      <section
        style={{
          padding: '80px 24px',
          background: '#F0E9DC',
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', marginBottom: '8px' }}>
              the legends themselves
            </p>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
                fontWeight: 700,
                color: '#2C1A0E',
              }}
            >
              Meet the Boys
            </h2>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '20px',
            }}
          >
            {MEMBERS.map((member) => (
              <Link key={member.id} href="/the-boys" style={{ textDecoration: 'none' }}>
                <div
                  className="memory-card"
                  style={{
                    padding: '28px 24px',
                    textAlign: 'center',
                    width: '200px',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: '72px',
                      height: '72px',
                      borderRadius: '50%',
                      background: `linear-gradient(135deg, ${member.avatarColor}, #A8843F)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2rem',
                      margin: '0 auto 16px',
                      boxShadow: '0 4px 12px rgba(61,43,31,0.2)',
                    }}
                  >
                    {member.avatarEmoji}
                  </div>
                  <div
                    className="font-display"
                    style={{ fontSize: '1.2rem', fontWeight: 700, color: '#2C1A0E', marginBottom: '4px' }}
                  >
                    {member.name}
                  </div>
                  <div
                    className="font-hand"
                    style={{ fontSize: '0.9rem', color: '#C9A96E', marginBottom: '8px' }}
                  >
                    {member.nickname}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link
              href="/the-boys"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 28px',
                borderRadius: '999px',
                border: '2px solid #C9A96E',
                color: '#A8843F',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '0.95rem',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              Full Profiles →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── CALL TO ACTION ─── */}
      <section
        style={{
          padding: '80px 24px',
          background: 'linear-gradient(135deg, #F0E9DC 0%, #FAF7F2 100%)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', marginBottom: '12px' }}>
            more memories to explore
          </p>
          <h2
            className="font-display"
            style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 700, color: '#2C1A0E', marginBottom: '16px' }}
          >
            This story is still being written.
          </h2>
          <p
            style={{
              color: '#6B4C3B',
              fontSize: '1rem',
              lineHeight: 1.7,
              marginBottom: '36px',
              fontFamily: "'Lato', sans-serif",
            }}
          >
            Add your own memories to the museum. Every caption, every story, every chaotic photo —
            they all belong here.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <Link
              href="/upload"
              style={{
                padding: '14px 32px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #C9A96E 0%, #A8843F 100%)',
                color: '#FAF7F2',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '1rem',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              Upload a Memory
            </Link>
            <Link
              href="/inside-jokes"
              style={{
                padding: '14px 32px',
                borderRadius: '999px',
                color: '#6B4C3B',
                background: '#FFF8EE',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '1rem',
                border: '1.5px solid #E8DCCF',
                fontFamily: "'Lato', sans-serif",
              }}
            >
              Inside Jokes 😂
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
