'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Comment, MemberName } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import { MessageCircle, Send } from 'lucide-react';

const MEMBERS = ['Garv', 'Ayush', 'Parv', 'Aadhar', 'Sparsh'];

import Link from 'next/link';

interface CommentSectionProps {
  memoryId: string;
  initialComments: Comment[];
}

export default function CommentSection({ memoryId, initialComments }: CommentSectionProps) {
  const { memberName } = useAuth();
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Realtime subscription — listen for new comments on this memory
  useEffect(() => {
    const channel = supabase
      .channel(`comments:${memoryId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `memory_id=eq.${memoryId}`,
        },
        (payload) => {
          const c = payload.new as any;
          const newComment: Comment = {
            id: c.id,
            authorName: c.author_name,
            content: c.content,
            createdAt: c.created_at?.split('T')[0] ?? '',
          };
          setComments((prev) => {
            // Avoid duplicates
            if (prev.find((x) => x.id === newComment.id)) return prev;
            return [...prev, newComment];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [memoryId]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || submitting || !memberName) return;
    
    const content = text.trim();
    const tempId = `temp-${Date.now()}`;
    const optimisticComment: Comment = {
      id: tempId,
      authorName: memberName,
      content,
      createdAt: new Date().toISOString(),
    };
    
    // Instantly update UI and clear text box
    setComments((prev) => [...prev, optimisticComment]);
    setText('');
    setSubmitting(true);
    
    try {
      const { error } = await supabase.from('comments').insert({
        memory_id: memoryId,
        author_name: memberName,
        content,
      });
      if (error) {
        // Rollback on error
        setComments((prev) => prev.filter(c => c.id !== tempId));
        setText(content);
        throw error;
      }
    } catch (err: any) {
      console.error('Comment error:', err.message);
    } finally {
      setSubmitting(false);
    }
  }, [memoryId, memberName, text, submitting]);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: '#8B6E5A',
          fontSize: '0.8rem',
          fontFamily: "'Lato', sans-serif",
          padding: '4px 0',
          marginBottom: open ? '12px' : 0,
        }}
      >
        <MessageCircle size={14} />
        {comments.length} comment{comments.length !== 1 ? 's' : ''} {open ? '▲' : '▼'}
      </button>

      {open && (
        <div>
          {/* Existing comments */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
            {comments.map((c) => (
              <div
                key={c.id}
                style={{
                  background: '#F5EFE4',
                  borderRadius: '12px',
                  padding: '10px 14px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#A8843F', fontFamily: "'Lato', sans-serif" }}>
                    {c.authorName}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif" }}>
                    {new Date(c.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#3D2B1F', lineHeight: 1.5, margin: 0, fontFamily: "'Lato', sans-serif" }}>
                  {c.content}
                </p>
              </div>
            ))}
            {comments.length === 0 && (
              <p style={{ fontSize: '0.8rem', color: '#C4A882', fontFamily: "'Lato', sans-serif", fontStyle: 'italic' }}>
                No comments yet. Be the first!
              </p>
            )}
          </div>

          {/* Add comment form */}
          {memberName ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`Commenting as ${memberName}...`}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E8DCCF',
                    background: '#FFF8EE',
                    color: '#3D2B1F',
                    fontSize: '0.85rem',
                    fontFamily: "'Lato', sans-serif",
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  disabled={!text.trim() || submitting}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #C9A96E, #A8843F)',
                    color: '#FAF7F2',
                    cursor: !text.trim() || submitting ? 'not-allowed' : 'pointer',
                    opacity: !text.trim() || submitting ? 0.5 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'opacity 0.2s ease',
                  }}
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          ) : (
            <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(201,169,110,0.1)', borderRadius: '8px' }}>
              <p style={{ fontSize: '0.85rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif", margin: '0 0 8px 0' }}>
                You must be signed in to comment.
              </p>
              <Link
                href="/login"
                style={{
                  display: 'inline-block',
                  background: '#C9A96E',
                  color: '#FAF7F2',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  fontFamily: "'Lato', sans-serif",
                }}
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
