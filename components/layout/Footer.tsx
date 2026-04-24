import Link from 'next/link';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer
      style={{
        background: '#F5EFE4',
        borderTop: '1px solid #E8DCCF',
        color: '#6B4C3B',
        padding: '48px 24px 32px',
        marginTop: 'auto',
      }}
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '40px',
            marginBottom: '40px',
          }}
        >
          {/* Brand */}
          <div>
            <div
              className="font-display"
              style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px', color: '#2C1A0E' }}
            >
              GAPA&apos;S
            </div>
            <div className="font-hand" style={{ fontSize: '1rem', color: '#A8843F', marginBottom: '12px' }}>
              friendship museum
            </div>
            <p style={{ fontSize: '0.875rem', color: '#5C3D2E', lineHeight: 1.6, maxWidth: '240px', fontFamily: "'Lato', sans-serif" }}>
              Five friends. One story. A thousand memories. This is where we keep them forever.
            </p>
          </div>

          {/* The Boys */}
          <div>
            <h4
              className="font-display"
              style={{ fontSize: '1rem', color: '#A8843F', marginBottom: '16px', fontStyle: 'italic' }}
            >
              The Boys
            </h4>
            {['Garv', 'Ayush', 'Parv', 'Aadhar', 'Sparsh'].map((name) => (
              <div key={name} style={{ marginBottom: '8px' }}>
                <Link
                  href="/the-boys"
                  style={{ color: '#6B4C3B', textDecoration: 'none', fontSize: '0.875rem', fontFamily: "'Lato', sans-serif" }}
                >
                  {name}
                </Link>
              </div>
            ))}
          </div>

          {/* Pages */}
          <div>
            <h4
              className="font-display"
              style={{ fontSize: '1rem', color: '#A8843F', marginBottom: '16px', fontStyle: 'italic' }}
            >
              Explore
            </h4>
            {[
              { href: '/gallery', label: 'Gallery' },
              { href: '/timeline', label: 'Timeline' },
              { href: '/inside-jokes', label: 'Inside Jokes' },
              { href: '/upload', label: 'Upload a Memory' },
              { href: '/about', label: 'About GAPA\'S' },
            ].map((link) => (
              <div key={link.href} style={{ marginBottom: '8px' }}>
                <Link
                  href={link.href}
                  style={{ color: '#6B4C3B', textDecoration: 'none', fontSize: '0.875rem', fontFamily: "'Lato', sans-serif" }}
                >
                  {link.label}
                </Link>
              </div>
            ))}
          </div>

          {/* Quote */}
          <div>
            <h4
              className="font-display"
              style={{ fontSize: '1rem', color: '#A8843F', marginBottom: '16px', fontStyle: 'italic' }}
            >
              A Memory
            </h4>
            <blockquote
              className="font-hand"
              style={{
                fontSize: '1.1rem',
                color: '#8B6E5A',
                lineHeight: 1.6,
                borderLeft: '2px solid #C9A96E',
                paddingLeft: '12px',
              }}
            >
              &ldquo;In the end, it&apos;s not about the places we went. It&apos;s about who we were when we were together.&rdquo;
            </blockquote>
          </div>
        </div>

        {/* Divider */}
        <div
          style={{
            borderTop: '1px solid #E8DCCF',
            paddingTop: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <p style={{ fontSize: '0.8rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif" }}>
            © {year} GAPA&apos;S Friendship Museum. Made with ❤️ and an absurd amount of chai.
          </p>
          <p className="font-hand" style={{ fontSize: '0.95rem', color: '#C9A96E' }}>
            Garv · Ayush · Parv · Aadhar · Sparsh
          </p>
        </div>
      </div>
    </footer>
  );
}
