'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MemoryCard from '@/components/memory/MemoryCard';
import { MEMBERS, getMemoriesForMember } from '@/lib/data';
import { useMemories } from '@/lib/hooks';
import type { Member } from '@/lib/types';

function MemberProfileCard({ member }: { member: Member }) {
  const { data: MEMORIES = [] } = useMemories();
  const memberMemories = getMemoriesForMember(member.name, MEMORIES).slice(0, 2);
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{
        position: 'relative',
        paddingBottom: '6px', // buffer for translation
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        style={{
          background: '#FFF8EE',
          border: '1px solid #E8DCCF',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: hovered ? '0 12px 32px rgba(61,43,31,0.15)' : '0 4px 24px rgba(61,43,31,0.08)',
          transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease',
          transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        }}
      >
        {/* Header banner */}
        <div
          style={{
            background: `linear-gradient(135deg, #F0E9DC 0%, #F5EFE4 100%)`,
            padding: '40px 32px 60px',
            position: 'relative',
            textAlign: 'center',
          }}
        >
          {/* Decorative gold dots */}
          <div
            style={{
              position: 'absolute',
              top: '12px',
              right: '16px',
              display: 'flex',
              gap: '6px',
            }}
          >
            {['#C9A96E', '#D4846A', '#A8843F'].map((c, i) => (
              <div
                key={i}
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: c,
                  opacity: 0.6,
                }}
              />
            ))}
          </div>

          {/* Avatar */}
          <div
            style={{
              width: '96px',
              height: '96px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${member.avatarColor} 0%, #A8843F 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              margin: '0 auto 16px',
              border: '4px solid rgba(201,169,110,0.3)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            }}
          >
            {member.avatarEmoji}
          </div>

          <h2
            className="font-display"
            style={{ fontSize: '2rem', fontWeight: 800, color: '#2C1A0E', marginBottom: '8px' }}
          >
            {member.name}
          </h2>
          <p className="font-hand" style={{ fontSize: '1.1rem', color: '#8B6E5A', marginBottom: '4px' }}>
            &ldquo;{member.nickname}&rdquo;
          </p>
        </div>

        {/* Body */}
        <div style={{ padding: '28px 32px' }}>
          {/* Bio */}
          <p
            style={{
              fontSize: '0.9rem',
              color: '#5C3D2E',
              lineHeight: 1.7,
              marginBottom: '20px',
              fontFamily: "'Lato', sans-serif",
            }}
          >
            {member.bio}
          </p>

          {/* Highlight quote */}
          <div
            style={{
              background: '#F5EFE4',
              borderLeft: '3px solid #C9A96E',
              borderRadius: '0 12px 12px 0',
              padding: '12px 16px',
              marginBottom: '20px',
            }}
          >
            <p
              className="font-hand"
              style={{ fontSize: '1rem', color: '#6B4C3B', lineHeight: 1.5 }}
            >
              {member.highlightQuote}
            </p>
          </div>

          {/* Fun facts */}
          <div style={{ marginBottom: '24px' }}>
            <h4
              className="font-display"
              style={{
                fontSize: '0.9rem',
                fontWeight: 700,
                color: '#A8843F',
                marginBottom: '12px',
                fontStyle: 'italic',
              }}
            >
              Fun Facts
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {member.funFacts.map((fact, i) => (
                <li
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    fontSize: '0.85rem',
                    color: '#6B4C3B',
                    fontFamily: "'Lato', sans-serif",
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ color: '#C9A96E', flexShrink: 0 }}>•</span>
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TheBoysPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
      <Navbar />

      <main style={{ flex: 1, paddingTop: '88px' }}>
        {/* Header */}
        <section
          style={{
            padding: '60px 24px 40px',
            textAlign: 'center',
            background: 'linear-gradient(to bottom, #F0E9DC, #FAF7F2)',
          }}
        >
          <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', marginBottom: '12px' }}>
            the legends, documented
          </p>
          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
              fontWeight: 800,
              color: '#2C1A0E',
              marginBottom: '16px',
            }}
          >
            The Boys
          </h1>
          <p
            style={{
              color: '#6B4C3B',
              fontSize: '1.05rem',
              maxWidth: '520px',
              margin: '0 auto',
              lineHeight: 1.7,
              fontFamily: "'Lato', sans-serif",
            }}
          >
            Five very different humans. One very unbreakable bond.
            Here are the official profiles — roasts and all.
          </p>
        </section>

        {/* Profile cards */}
        <section style={{ padding: '0 24px 80px', maxWidth: '1400px', margin: '0 auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
              gap: '32px',
            }}
          >
            {MEMBERS.map((member) => (
              <MemberProfileCard key={member.id} member={member} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
