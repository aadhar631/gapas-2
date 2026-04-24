'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import type { MemberName } from '@/lib/types';
import { Eye, EyeOff, LogIn, UserPlus, Lock } from 'lucide-react';

const MEMBERS: { name: MemberName; emoji: string; color: string; nickname: string }[] = [
  { name: 'Garv',   emoji: '😈', color: '#C9A96E', nickname: 'Chief Chaos Officer' },
  { name: 'Ayush',  emoji: '🧠', color: '#D4846A', nickname: 'Resident Philosopher' },
  { name: 'Parv',   emoji: '⏰', color: '#8B6E5A', nickname: 'Head of Delayed Entrances' },
  { name: 'Aadhar', emoji: '🧩', color: '#A8843F', nickname: 'Memory Keeper' },
  { name: 'Sparsh', emoji: '💪', color: '#6B4C3B', nickname: 'Head of Gains' },
];

export default function LoginPage() {
  const router = useRouter();
  const { session, isLoading } = useAuth();

  const [mode, setMode] = useState<'pick' | 'signin' | 'signup'>('pick');
  const [selectedMember, setSelectedMember] = useState<typeof MEMBERS[0] | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [takenNames, setTakenNames] = useState<string[]>([]);
  const [checkingTaken, setCheckingTaken] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (!isLoading && session) {
      router.push('/');
    }
  }, [session, isLoading, router]);

  // Load taken names from our profiles table
  useEffect(() => {
    const loadTakenNames = async () => {
      setCheckingTaken(true);
      try {
        const { data } = await supabase
          .from('member_profiles')
          .select('member_name');
        setTakenNames((data || []).map((d: any) => d.member_name));
      } catch {
        // Table might not exist yet — that's ok
        setTakenNames([]);
      } finally {
        setCheckingTaken(false);
      }
    };
    loadTakenNames();
  }, []);

  const handleSelectMember = (member: typeof MEMBERS[0]) => {
    setSelectedMember(member);
    setError('');
    setEmail('');
    setPassword('');
    // If their name is taken, they must sign in; if not, they can sign up or sign in
    if (takenNames.includes(member.name)) {
      setMode('signin');
    } else {
      setMode('signup');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    setSubmitting(true);
    setError('');
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { member_name: selectedMember.name },
        },
      });
      if (signUpError) throw signUpError;

      // Reserve the name in member_profiles
      if (data.user) {
        await supabase.from('member_profiles').upsert({
          user_id: data.user.id,
          member_name: selectedMember.name,
          email,
        }, { onConflict: 'member_name' });
      }

      setSuccessMsg(`Welcome, ${selectedMember.name}! 🎉 Check your email to confirm, then you can log in.`);
      setMode('pick');
    } catch (err: any) {
      setError(err.message || 'Sign up failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Sign in failed. Check your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FAF7F2' }}>
        <p className="font-hand" style={{ fontSize: '1.5rem', color: '#C9A96E' }}>Loading...</p>
      </div>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '13px 16px',
    borderRadius: '12px',
    border: '1.5px solid #E8DCCF',
    background: '#FFF8EE',
    color: '#3D2B1F',
    fontSize: '0.95rem',
    fontFamily: "'Lato', sans-serif",
    outline: 'none',
    transition: 'border-color 0.2s ease',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
      <Navbar />
      <main style={{ flex: 1, paddingTop: '88px' }}>
        <section style={{ padding: '56px 24px 24px', textAlign: 'center', background: 'linear-gradient(to bottom, #F0E9DC, #FAF7F2)' }}>
          <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', marginBottom: '8px' }}>
            members only
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 800, color: '#2C1A0E', marginBottom: '12px' }}>
            Who are you?
          </h1>
          <p style={{ color: '#6B4C3B', maxWidth: '420px', margin: '0 auto', fontFamily: "'Lato', sans-serif", fontSize: '0.95rem', lineHeight: 1.6 }}>
            Only the 5 of us can sign in. Pick your name and authenticate.
          </p>
        </section>

        <div style={{ maxWidth: '560px', margin: '0 auto', padding: '32px 24px 80px' }}>
          {successMsg && (
            <div style={{
              background: 'rgba(201,169,110,0.15)',
              border: '1px solid rgba(201,169,110,0.4)',
              borderRadius: '16px',
              padding: '20px 24px',
              marginBottom: '24px',
              textAlign: 'center',
              color: '#A8843F',
              fontFamily: "'Lato', sans-serif",
              fontSize: '0.95rem',
              lineHeight: 1.6,
            }}>
              {successMsg}
            </div>
          )}

          {/* ── MEMBER SELECTION ── */}
          {mode === 'pick' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {checkingTaken ? (
                <p className="font-hand" style={{ textAlign: 'center', color: '#C9A96E', fontSize: '1.2rem' }}>
                  Checking who's already here...
                </p>
              ) : (
                MEMBERS.map((member) => {
                  const taken = takenNames.includes(member.name);
                  return (
                    <button
                      key={member.name}
                      onClick={() => handleSelectMember(member)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '20px',
                        padding: '20px 24px',
                        borderRadius: '16px',
                        border: '1.5px solid #E8DCCF',
                        background: taken ? '#FAF7F2' : '#FFF8EE',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.2s ease',
                        boxShadow: taken ? 'none' : '0 2px 8px rgba(61,43,31,0.06)',
                        opacity: taken ? 0.45 : 1,
                        filter: taken ? 'grayscale(0.7)' : 'none',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = '#C9A96E';
                        (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(201,169,110,0.2)';
                        (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                        if (taken) (e.currentTarget as HTMLElement).style.opacity = '1';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = '#E8DCCF';
                        (e.currentTarget as HTMLElement).style.boxShadow = taken ? 'none' : '0 2px 8px rgba(61,43,31,0.06)';
                        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                        if (taken) (e.currentTarget as HTMLElement).style.opacity = '0.45';
                      }}
                    >
                      {/* Avatar */}
                      <div style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '50%',
                        background: `linear-gradient(135deg, ${member.color}33, ${member.color}66)`,
                        border: `2px solid ${member.color}66`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.6rem',
                        flexShrink: 0,
                      }}>
                        {member.emoji}
                      </div>

                      {/* Info */}
                      <div style={{ flex: 1 }}>
                        <div className="font-display" style={{ fontSize: '1.2rem', fontWeight: 700, color: '#2C1A0E', textDecoration: taken ? 'line-through' : 'none' }}>
                          {member.name}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif" }}>
                          {member.nickname}
                        </div>
                      </div>

                      {/* Status badge */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 12px',
                        borderRadius: '999px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        fontFamily: "'Lato', sans-serif",
                        background: taken ? 'rgba(61,43,31,0.08)' : 'rgba(140,213,139,0.15)',
                        color: taken ? '#6B4C3B' : '#4A8B49',
                        border: `1px solid ${taken ? 'rgba(61,43,31,0.15)' : 'rgba(140,213,139,0.3)'}`,
                        flexShrink: 0,
                      }}>
                        {taken ? <><Lock size={12} /> Sign In</> : 'Register'}
                      </div>
                    </button>
                  );
                })
              )}

              {!checkingTaken && (
                <div style={{ marginTop: '16px', textAlign: 'center' }}>
                  <button
                    onClick={() => {
                      setSelectedMember({ name: 'Guest', emoji: '🤝', color: '#D4846A', nickname: 'Honored Visitor' } as any);
                      setMode('signin');
                    }}
                    style={{
                      background: 'none', border: '1.5px solid #E8DCCF', borderRadius: '999px',
                      padding: '10px 24px', color: '#8B6E5A', fontSize: '0.9rem',
                      fontFamily: "'Lato', sans-serif", fontWeight: 700, cursor: 'pointer',
                      transition: 'all 0.2s ease', boxShadow: '0 2px 8px rgba(61,43,31,0.04)'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#FFF8EE'; e.currentTarget.style.color = '#C9A96E'; e.currentTarget.style.borderColor = '#C9A96E'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#8B6E5A'; e.currentTarget.style.borderColor = '#E8DCCF'; }}
                  >
                    Just visiting? Login as Guest
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── SIGN UP FORM ── */}
          {mode === 'signup' && selectedMember && (
            <div>
              <button
                onClick={() => setMode('pick')}
                style={{ background: 'none', border: 'none', color: '#A8843F', cursor: 'pointer', fontSize: '0.9rem', fontFamily: "'Lato', sans-serif", marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                ← Back
              </button>

              <div className="memory-card" style={{ padding: '32px' }}>
                {/* Selected member display */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #E8DCCF' }}>
                  <div style={{
                    width: '56px', height: '56px', borderRadius: '50%',
                    background: `linear-gradient(135deg, ${selectedMember.color}33, ${selectedMember.color}66)`,
                    border: `2px solid ${selectedMember.color}66`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
                  }}>
                    {selectedMember.emoji}
                  </div>
                  <div>
                    <div className="font-display" style={{ fontSize: '1.3rem', fontWeight: 700, color: '#2C1A0E' }}>
                      Hi, {selectedMember.name}! 👋
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif" }}>
                      Create your account to join the museum
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#A8843F', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: "'Lato', sans-serif" }}>
                      Your Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#A8843F', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: "'Lato', sans-serif" }}>
                      Choose a Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        style={{ ...inputStyle, paddingRight: '48px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#8B6E5A' }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <p style={{ fontSize: '0.72rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif", marginTop: '4px' }}>
                      Once you register as <strong>{selectedMember.name}</strong>, that name is reserved for you.
                    </p>
                  </div>

                  {error && (
                    <div style={{ background: 'rgba(212,132,106,0.15)', border: '1px solid rgba(212,132,106,0.3)', borderRadius: '10px', padding: '12px 16px', color: '#C06040', fontSize: '0.85rem', fontFamily: "'Lato', sans-serif" }}>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                      width: '100%', padding: '14px', borderRadius: '12px', border: 'none',
                      background: submitting ? '#E8DCCF' : 'linear-gradient(135deg, #C9A96E, #A8843F)',
                      color: submitting ? '#8B6E5A' : '#FAF7F2',
                      fontWeight: 700, fontSize: '1rem', cursor: submitting ? 'not-allowed' : 'pointer',
                      fontFamily: "'Lato', sans-serif",
                      boxShadow: submitting ? 'none' : '0 4px 16px rgba(168,132,63,0.3)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <UserPlus size={18} />
                    {submitting ? 'Creating Account...' : `Register as ${selectedMember.name}`}
                  </button>

                  <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif" }}>
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('signin')}
                      style={{ background: 'none', border: 'none', color: '#A8843F', fontWeight: 700, cursor: 'pointer', fontFamily: "'Lato', sans-serif", fontSize: '0.85rem' }}
                    >
                      Sign in instead
                    </button>
                  </p>
                </form>
              </div>
            </div>
          )}

          {/* ── SIGN IN FORM ── */}
          {mode === 'signin' && selectedMember && (
            <div>
              <button
                onClick={() => setMode('pick')}
                style={{ background: 'none', border: 'none', color: '#A8843F', cursor: 'pointer', fontSize: '0.9rem', fontFamily: "'Lato', sans-serif", marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                ← Back
              </button>

              <div className="memory-card" style={{ padding: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #E8DCCF' }}>
                  <div style={{
                    width: '56px', height: '56px', borderRadius: '50%',
                    background: `linear-gradient(135deg, ${selectedMember.color}33, ${selectedMember.color}66)`,
                    border: `2px solid ${selectedMember.color}66`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
                  }}>
                    {selectedMember.emoji}
                  </div>
                  <div>
                    <div className="font-display" style={{ fontSize: '1.3rem', fontWeight: 700, color: '#2C1A0E' }}>
                      Welcome back, {selectedMember.name}!
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif" }}>
                      Sign in to continue to the museum
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#A8843F', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: "'Lato', sans-serif" }}>
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#A8843F', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: "'Lato', sans-serif" }}>
                      Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Your password"
                        style={{ ...inputStyle, paddingRight: '48px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#8B6E5A' }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div style={{ background: 'rgba(212,132,106,0.15)', border: '1px solid rgba(212,132,106,0.3)', borderRadius: '10px', padding: '12px 16px', color: '#C06040', fontSize: '0.85rem', fontFamily: "'Lato', sans-serif" }}>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                      width: '100%', padding: '14px', borderRadius: '12px', border: 'none',
                      background: submitting ? '#E8DCCF' : 'linear-gradient(135deg, #C9A96E, #A8843F)',
                      color: submitting ? '#8B6E5A' : '#FAF7F2',
                      fontWeight: 700, fontSize: '1rem', cursor: submitting ? 'not-allowed' : 'pointer',
                      fontFamily: "'Lato', sans-serif",
                      boxShadow: submitting ? 'none' : '0 4px 16px rgba(168,132,63,0.3)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <LogIn size={18} />
                    {submitting ? 'Signing In...' : 'Sign In'}
                  </button>

                  <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif" }}>
                    New member?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('signup')}
                      style={{ background: 'none', border: 'none', color: '#A8843F', fontWeight: 700, cursor: 'pointer', fontFamily: "'Lato', sans-serif", fontSize: '0.85rem' }}
                    >
                      Register instead
                    </button>
                  </p>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
