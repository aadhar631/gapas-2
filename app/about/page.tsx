import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { MEMBERS } from '@/lib/data';

const MILESTONES = [
  {
    year: 2021,
    emoji: '🔥',
    title: 'GAPA\'S Was Born',
    text: 'Someone made a WhatsApp group. Someone named it GAPA\'S — Garv, Ayush, Parv, Aadhar, Sparsh. Nobody asked. Everyone accepted. A name so simple it became an identity. From that day, we stopped being five friends and started being one unit.',
  },
  {
    year: 2022,
    emoji: '🏊‍♂️',
    title: 'First Time Swimming Pool',
    text: 'This was the year of our first real escapades. Taking the plunge—literally—into a swimming pool for the very first time as a group. Splashing around, making terrible jokes, and realizing that no matter what we did, as long as we five were together, it was going to be an unforgettable adventure. The bonds deepened as the water cooled our chaotic minds.',
  },
  {
    year: 2023,
    emoji: '📚',
    title: 'Masti and Padhai',
    text: 'A delicate balancing act of absolute madness and rigorous studying. The stakes were getting higher, but our humor never faded. We fueled our late-night study sessions with endless banter, turning exhaustion into comedy. This was the year we proved that you can work hard while keeping the brotherhood alive and thriving through every inside joke.',
  },
  {
    year: 2024,
    emoji: '💼',
    title: 'CRT and the Grind',
    text: 'The harsh reality of Campus Recruitment Training hit us like a train. Long hours of prep, mock interviews, coding practice, and non-stop stress—but we navigated it side by side. We practiced together, failed together, and laughed off the rejections together. It was a true test of endurance, and it only brought the five of us closer.',
  },
  {
    year: 2025,
    emoji: '👋',
    title: 'Alvida (Farewell)',
    text: 'A profound, bittersweet chapter. Packing up the rooms where our greatest stories were written and saying our goodbyes, knowing that everything was about to change. We walked out not as college students, but as five brothers marching into the real world. Though distance may stretch between us, the legacy of GAPA\'S was etched in stone forever.',
  },
  {
    year: 2026,
    emoji: '🎓',
    title: 'Meet at Convocation',
    text: 'The grand reunion we all worked for. Standing together in the graduation hall, looking back at the epic journey that started in 2021. It isn\'t an end, but a glorious milestone. No matter where life scatters us, this is our eternal promise: every convocation, every major event, the five of us will always find our way back to each other.',
  },
];

export default function AboutPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
      <Navbar />

      <main style={{ flex: 1, paddingTop: '88px' }}>
        {/* Hero */}
        <section
          style={{
            padding: '80px 24px 64px',
            textAlign: 'center',
            background: 'linear-gradient(160deg, #F0E9DC 0%, #FAF7F2 50%, #F5EFE4 100%)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* background circles */}
          {[
            { size: 400, top: '-100px', right: '-80px', opacity: 0.04 },
            { size: 300, bottom: '-60px', left: '-60px', opacity: 0.06 },
          ].map((c, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: c.top,
                right: c.right,
                bottom: c.bottom,
                left: c.left,
                width: c.size,
                height: c.size,
                borderRadius: '50%',
                background: '#C9A96E',
                opacity: c.opacity,
                pointerEvents: 'none',
              }}
            />
          ))}

          <div style={{ position: 'relative', zIndex: 1, maxWidth: '700px', margin: '0 auto' }}>
            <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.2rem', marginBottom: '16px' }}>
              the story behind GAPA&apos;S
            </p>
            <h1
              className="font-display"
              style={{
                fontSize: 'clamp(2.2rem, 6vw, 4rem)',
                fontWeight: 800,
                color: '#2C1A0E',
                lineHeight: 1.1,
                marginBottom: '24px',
              }}
            >
              Five Friends.<br />
              <span className="gold-text">One Unbreakable Story.</span>
            </h1>
            <p
              style={{
                color: '#6B4C3B',
                fontSize: '1.05rem',
                lineHeight: 1.7,
                fontFamily: "'Lato', sans-serif",
              }}
            >
              This is the official GAPA&apos;S origin story. Not because anyone asked for it — but because every great
              friendship deserves to be told properly.
            </p>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '80px',
              background: 'linear-gradient(to bottom, transparent, #FAF7F2)',
            }}
          />
        </section>

        {/* Opening statement */}
        <section style={{ padding: '64px 24px 32px', maxWidth: '760px', margin: '0 auto', textAlign: 'center' }}>
          <blockquote
            className="font-display"
            style={{
              fontSize: 'clamp(1.15rem, 2.5vw, 1.5rem)',
              fontStyle: 'italic',
              color: '#3D2B1F',
              lineHeight: 1.65,
              borderLeft: 'none',
              padding: 0,
            }}
          >
            &ldquo;We didn&apos;t choose each other. We just never left. And somewhere in all the chai and chaos and
            2am nonsense, we became the kind of friends people write books about.&rdquo;
          </blockquote>
          <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.05rem', marginTop: '16px' }}>
            — GAPA&apos;S, since 2021
          </p>
        </section>

        {/* Member list visual */}
        <section style={{ padding: '16px 24px 64px', maxWidth: '760px', margin: '0 auto' }}>
          <div className="scrapbook-divider">
            <span className="font-hand" style={{ color: '#C9A96E', fontSize: '1rem', whiteSpace: 'nowrap' }}>
              the characters
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              marginTop: '24px',
            }}
          >
            {MEMBERS.map((m) => (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '20px 16px',
                  borderRadius: '16px',
                  background: '#FFF8EE',
                  border: '1px solid #E8DCCF',
                  minWidth: '120px',
                  boxShadow: '0 2px 12px rgba(61,43,31,0.06)',
                }}
              >
                <div
                  style={{
                    fontSize: '2.2rem',
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${m.avatarColor}, #A8843F)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {m.avatarEmoji}
                </div>
                <div className="font-display" style={{ fontSize: '1rem', fontWeight: 700, color: '#2C1A0E' }}>
                  {m.name}
                </div>
                <div className="font-hand" style={{ fontSize: '0.82rem', color: '#C9A96E', textAlign: 'center' }}>
                  {m.nickname}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Milestones timeline */}
        <section
          style={{
            padding: '0 24px 80px',
            maxWidth: '760px',
            margin: '0 auto',
          }}
        >
          <div className="scrapbook-divider" style={{ marginBottom: '48px' }}>
            <span className="font-hand" style={{ color: '#C9A96E', fontSize: '1rem', whiteSpace: 'nowrap' }}>
              the journey: 2021 &mdash; 2026
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
            {/* Vertical line */}
            <div
              style={{
                position: 'absolute',
                left: '28px',
                top: '28px',
                bottom: '28px',
                width: '2px',
                background: 'linear-gradient(to bottom, #C9A96E, rgba(201,169,110,0.1))',
                borderRadius: '1px',
              }}
            />

            {MILESTONES.map((m, i) => (
              <div
                key={m.year}
                style={{
                  display: 'flex',
                  gap: '28px',
                  marginBottom: '40px',
                  paddingLeft: '20px',
                  position: 'relative',
                }}
              >
                {/* Node */}
                <div
                  style={{
                    flexShrink: 0,
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #F0E9DC, #F5EFE4)',
                    border: '3px solid #C9A96E',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.4rem',
                    boxShadow: '0 4px 12px rgba(201,169,110,0.2)',
                    zIndex: 1,
                  }}
                >
                  {m.emoji}
                </div>

                {/* Content */}
                <div
                  style={{
                    flex: 1,
                    paddingTop: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <span
                      className="font-display gold-text"
                      style={{ fontSize: '1.1rem', fontWeight: 800 }}
                    >
                      {m.year}
                    </span>
                    <h3
                      className="font-display"
                      style={{ fontSize: '1.1rem', fontWeight: 700, color: '#2C1A0E' }}
                    >
                      {m.title}
                    </h3>
                  </div>
                  <p
                    style={{
                      fontSize: '0.9rem',
                      color: '#5C3D2E',
                      lineHeight: 1.7,
                      fontFamily: "'Lato', sans-serif",
                    }}
                  >
                    {m.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Closing statement */}
        <section
          style={{
            padding: '80px 24px',
            background: 'linear-gradient(135deg, #F0E9DC 0%, #FAF7F2 100%)',
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: '640px', margin: '0 auto' }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '24px' }}>🫂</span>
            <h2
              className="font-display"
              style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', color: '#2C1A0E', fontWeight: 700, marginBottom: '20px' }}
            >
              This website is a love letter.
            </h2>
            <p
              style={{
                color: '#6B4C3B',
                fontSize: '1rem',
                lineHeight: 1.8,
                fontFamily: "'Lato', sans-serif",
                marginBottom: '24px',
              }}
            >
              To every chai that went cold because we were too busy laughing. To every road trip plan that fell apart
              and became something better. To every 3am that felt like it could last forever, and all the mornings that
              came too soon. To the five of us — exactly as we are, exactly as we were, and exactly as we will be.
            </p>
            <p
              className="font-hand"
              style={{ fontSize: '1.4rem', color: '#C9A96E' }}
            >
              GAPA&apos;S, forever. 🫡
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
