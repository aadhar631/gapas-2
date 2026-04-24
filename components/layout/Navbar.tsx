'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LogOut, User, Bell, Upload, BookOpen } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/the-boys', label: 'The Boys' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/timeline', label: 'Timeline' },
  { href: '/inside-jokes', label: 'Inside Jokes' },
  { href: '/about', label: 'About' },
];

interface Notification {
  id: string;
  message: string;
  time: string;
  read: boolean;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const pathname = usePathname();
  const router = useRouter();
  const { memberName, session, signOut } = useAuth();
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarUrl = session?.user?.user_metadata?.avatar_url as string | undefined;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !session?.user) return;
    
    setIsUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `avatars/${session.user.id}_${Date.now()}.${ext}`;
      
      const { error: uploadError } = await supabase.storage
        .from('memories')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('memories')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      });

      if (updateError) throw updateError;
      
    } catch (err) {
      console.error('Error uploading avatar:', err);
      alert('Failed to upload profile picture.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Supabase Realtime — listen for new memories AND inside jokes
  useEffect(() => {
    const memoriesChannel = supabase
      .channel('navbar-memories')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'memories' }, (payload) => {
        const m = payload.new as any;
        const notif: Notification = {
          id: `mem-${m.id}`,
          message: `📸 ${m.uploader_name} added "${m.title}"`,
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          read: false,
        };
        setNotifications(prev => [notif, ...prev.slice(0, 19)]);
      })
      .subscribe();

    const jokesChannel = supabase
      .channel('navbar-jokes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'inside_jokes' }, (payload) => {
        const j = payload.new as any;
        const notif: Notification = {
          id: `joke-${j.id}`,
          message: `🔥 ${j.uploaded_by} added a joke: "${j.title}"`,
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          read: false,
        };
        setNotifications(prev => [notif, ...prev.slice(0, 19)]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(memoriesChannel);
      supabase.removeChannel(jokesChannel);
    };
  }, []);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const dropdownStyle: React.CSSProperties = {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    background: '#FFF8EE',
    border: '1px solid #E8DCCF',
    borderRadius: '16px',
    boxShadow: '0 8px 32px rgba(61,43,31,0.12)',
    zIndex: 200,
    overflow: 'hidden',
  };

  return (
    <>
      <nav
        className="navbar-blur"
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          zIndex: 100,
          transition: 'all 0.3s ease',
          background: scrolled ? 'rgba(255,248,238,0.95)' : 'rgba(255,248,238,0.8)',
          borderBottom: scrolled ? '1px solid #E8DCCF' : '1px solid rgba(232,220,207,0.4)',
          boxShadow: scrolled ? '0 2px 20px rgba(61,43,31,0.08)' : 'none',
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', height: '68px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '16px' }}>

          {/* Left — Logo */}
          <Link href="/" style={{ textDecoration: 'none', justifySelf: 'start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.5rem' }}>📸</span>
              <div>
                <div className="font-display gold-text" style={{ fontSize: '1.4rem', fontWeight: 700, lineHeight: 1 }}>GAPA&apos;S</div>
                <div className="font-hand" style={{ fontSize: '0.65rem', color: '#8B6E5A', lineHeight: 1, letterSpacing: '0.05em' }}>friendship museum</div>
              </div>
            </div>
          </Link>

          {/* Center — Nav links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }} className="hidden-mobile">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    fontSize: '0.855rem',
                    fontWeight: active ? 700 : 400,
                    textDecoration: 'none',
                    color: active ? '#A8843F' : '#6B4C3B',
                    background: active ? 'rgba(201,169,110,0.15)' : 'transparent',
                    border: active ? '1px solid rgba(201,169,110,0.3)' : '1px solid transparent',
                    transition: 'all 0.2s ease',
                    fontFamily: "'Lato', sans-serif",
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(201,169,110,0.08)';
                      (e.currentTarget as HTMLElement).style.color = '#A8843F';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                      (e.currentTarget as HTMLElement).style.color = '#6B4C3B';
                    }
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right — Bell + Upload + Auth */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifySelf: 'end' }} className="hidden-mobile">

            {/* 🔔 Notification Bell */}
            <div ref={notifRef} style={{ position: 'relative' }}>
              <button
                onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) markAllRead(); }}
                title="Notifications"
                style={{
                  position: 'relative',
                  width: '36px', height: '36px',
                  borderRadius: '50%',
                  border: '1.5px solid #E8DCCF',
                  background: '#FFF8EE',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <Bell size={16} color={unreadCount > 0 ? '#C9A96E' : '#8B6E5A'} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-4px', right: '-4px',
                    background: '#D4846A',
                    color: '#FAF7F2',
                    borderRadius: '50%',
                    width: '16px', height: '16px',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'Lato', sans-serif",
                    border: '1.5px solid #FFF8EE',
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div style={{ ...dropdownStyle, width: '300px', right: 0 }}>
                  <div style={{ padding: '14px 18px', borderBottom: '1px solid #E8DCCF', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="font-display" style={{ fontSize: '0.95rem', color: '#2C1A0E', fontWeight: 700 }}>Notifications</span>
                    {notifications.length > 0 && (
                      <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: '#A8843F', fontSize: '0.75rem', cursor: 'pointer', fontFamily: "'Lato', sans-serif" }}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '24px', textAlign: 'center', color: '#C4A882', fontSize: '0.85rem', fontFamily: "'Lato', sans-serif" }}>
                        <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>🔕</div>
                        All quiet! Nothing new yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          style={{
                            padding: '12px 18px',
                            borderBottom: '1px solid #F0E9DC',
                            background: n.read ? 'transparent' : 'rgba(201,169,110,0.07)',
                            transition: 'background 0.2s ease',
                          }}
                        >
                          <p style={{ margin: 0, fontSize: '0.85rem', color: '#3D2B1F', fontFamily: "'Lato', sans-serif", lineHeight: 1.4 }}>
                            {n.message}
                          </p>
                          <p style={{ margin: '4px 0 0', fontSize: '0.7rem', color: '#C4A882', fontFamily: "'Lato', sans-serif" }}>
                            {n.time}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Upload button */}
            <Link
              href="/upload"
              style={{
                padding: '7px 16px',
                borderRadius: '999px',
                fontSize: '0.855rem',
                fontWeight: 700,
                textDecoration: 'none',
                color: '#FAF7F2',
                background: 'linear-gradient(135deg, #C9A96E 0%, #A8843F 100%)',
                boxShadow: '0 2px 8px rgba(168,132,63,0.25)',
                transition: 'all 0.2s ease',
                fontFamily: "'Lato', sans-serif",
                whiteSpace: 'nowrap',
              }}
            >
              + Upload
            </Link>

            {/* Auth */}
            {session ? (
              <div ref={profileRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '7px 14px', borderRadius: '999px', border: '1.5px solid #E8DCCF', background: '#FFF8EE', cursor: 'pointer', fontFamily: "'Lato', sans-serif", fontSize: '0.855rem', fontWeight: 600, color: '#3D2B1F', transition: 'all 0.2s ease' }}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <User size={14} style={{ color: '#A8843F' }} />
                  )}
                  {memberName || 'Member'}
                </button>
                {profileOpen && (
                  <div style={{ ...dropdownStyle, minWidth: '220px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ position: 'relative', marginBottom: '12px' }}>
                      <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#F0E9DC', border: '2px solid #C9A96E', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <User size={32} style={{ color: '#C4A882' }} />
                        )}
                      </div>
                      <label style={{ position: 'absolute', bottom: '-4px', right: '-4px', background: '#FFF8EE', border: '1.5px solid #E8DCCF', borderRadius: '50%', width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(61,43,31,0.1)' }}>
                        <Upload size={12} color="#A8843F" />
                        <input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={isUploadingAvatar} style={{ display: 'none' }} />
                      </label>
                    </div>
                    {isUploadingAvatar && <span style={{ fontSize: '0.7rem', color: '#A8843F', marginBottom: '8px' }}>Uploading...</span>}
                    
                    <strong className="font-display" style={{ fontSize: '1.1rem', color: '#2C1A0E', marginBottom: '16px' }}>{memberName}</strong>
                    
                    <button
                      onClick={() => { setProfileOpen(false); router.push(`/gallery?member=${memberName}`); }}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #E8DCCF', background: '#FAF7F2', cursor: 'pointer', color: '#6B4C3B', fontSize: '0.875rem', fontFamily: "'Lato', sans-serif", fontWeight: 700, marginBottom: '8px', transition: 'all 0.15s ease' }}
                    >
                      <BookOpen size={14} /> My Memories
                    </button>
                    
                    <button
                      onClick={handleSignOut}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', padding: '10px 14px', borderRadius: '10px', border: 'none', background: 'none', cursor: 'pointer', color: '#D4846A', fontSize: '0.875rem', fontFamily: "'Lato', sans-serif", fontWeight: 600, transition: 'background 0.15s ease' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(212,132,106,0.1)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" style={{ padding: '7px 16px', borderRadius: '999px', fontSize: '0.855rem', fontWeight: 600, textDecoration: 'none', color: '#6B4C3B', border: '1.5px solid #E8DCCF', background: '#FFF8EE', fontFamily: "'Lato', sans-serif", transition: 'all 0.2s ease', whiteSpace: 'nowrap' }}>
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: '#3D2B1F', padding: '8px', justifySelf: 'end', gridColumn: 3 }}
            className="show-mobile"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ position: 'fixed', top: '68px', left: 0, right: 0, bottom: 0, background: 'rgba(255,248,238,0.99)', zIndex: 99, padding: '24px', display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto' }}>
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} style={{ padding: '14px 20px', borderRadius: '12px', fontSize: '1.1rem', fontWeight: active ? 700 : 400, textDecoration: 'none', color: active ? '#A8843F' : '#3D2B1F', background: active ? 'rgba(201,169,110,0.12)' : 'transparent', borderLeft: active ? '3px solid #C9A96E' : '3px solid transparent', fontFamily: "'Lato', sans-serif" }}>
                {link.label}
              </Link>
            );
          })}
          <Link href="/upload" style={{ marginTop: '8px', padding: '14px 20px', borderRadius: '12px', fontSize: '1rem', fontWeight: 700, textDecoration: 'none', textAlign: 'center', color: '#FAF7F2', background: 'linear-gradient(135deg, #C9A96E 0%, #A8843F 100%)', fontFamily: "'Lato', sans-serif" }}>
            + Upload a Memory
          </Link>
          {session ? (
            <button onClick={handleSignOut} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px', padding: '14px 20px', borderRadius: '12px', border: '1.5px solid #E8DCCF', background: 'transparent', color: '#D4846A', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', fontFamily: "'Lato', sans-serif" }}>
              <LogOut size={16} /> Sign Out ({memberName})
            </button>
          ) : (
            <Link href="/login" style={{ marginTop: '8px', padding: '14px 20px', borderRadius: '12px', fontSize: '0.95rem', fontWeight: 600, textDecoration: 'none', textAlign: 'center', color: '#6B4C3B', border: '1.5px solid #E8DCCF', background: 'transparent', fontFamily: "'Lato', sans-serif" }}>
              Sign In
            </Link>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 960px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
        }
        @media (min-width: 961px) {
          .show-mobile { display: none !important; }
          .hidden-mobile { display: flex !important; }
        }
      `}</style>
    </>
  );
}
