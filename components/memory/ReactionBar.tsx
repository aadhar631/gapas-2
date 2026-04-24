'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import type { Reaction, ReactionEmoji } from '@/lib/types';

const EMOJIS: ReactionEmoji[] = ['😂', '❤️', '🔥', '💀', '🫡'];

interface ReactionBarProps {
  memoryId: string;
  initialReactions: Reaction[];
}

export default function ReactionBar({ memoryId, initialReactions }: ReactionBarProps) {
  const { memberName } = useAuth();
  const [reactions, setReactions] = useState<Reaction[]>(initialReactions || []);

  const myReaction = reactions.find(r => r.memberName && r.memberName === memberName);
  const activeEmoji = myReaction?.emoji;

  // Realtime — subscribe to updates on this memory's reactions column
  useEffect(() => {
    const channel = supabase
      .channel(`reactions:${memoryId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'memories',
          filter: `id=eq.${memoryId}`,
        },
        (payload) => {
          const updated = (payload.new as any).reactions;
          if (updated) setReactions(updated);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [memoryId]);

  const handleClick = async (emoji: ReactionEmoji) => {
    if (!memberName) {
      alert("Please sign in to react!");
      return;
    }

    const updated = [...reactions];
    const existingIndex = updated.findIndex((r) => r.memberName === memberName);

    if (existingIndex !== -1) {
      if (updated[existingIndex].emoji === emoji) {
        // Toggle off if clicking the same emoji
        updated.splice(existingIndex, 1);
      } else {
        // Switch to new emoji
        updated[existingIndex].emoji = emoji;
      }
    } else {
      // Add new reaction
      updated.push({ emoji, memberName });
    }

    setReactions(updated);

    // Persist to DB — update the reactions JSONB column
    await supabase
      .from('memories')
      .update({ reactions: updated })
      .eq('id', memoryId);
  };

  const getCount = (emoji: ReactionEmoji) => {
    return reactions.reduce((acc, r) => {
      if (r.emoji !== emoji) return acc;
      return acc + (r.count ?? 1);
    }, 0);
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
      {EMOJIS.map((emoji) => {
        const count = getCount(emoji);
        const active = activeEmoji === emoji;
        return (
          <button
            key={emoji}
            onClick={() => handleClick(emoji)}
            className={`reaction-btn ${active ? 'active' : ''}`}
            title={`React with ${emoji}`}
            style={{
              background: active ? 'rgba(201,169,110,0.25)' : 'rgba(240,233,220,0.6)',
              border: active ? '1px solid #C9A96E' : '1px solid #E8DCCF',
              transform: active ? 'scale(1.08)' : 'scale(1)',
              fontWeight: active ? 700 : 400,
            }}
          >
            <span style={{ fontSize: '1rem' }}>{emoji}</span>
            {count > 0 && (
              <span
                style={{
                  fontSize: '0.8rem',
                  color: active ? '#A8843F' : '#6B4C3B',
                  fontFamily: "'Lato', sans-serif",
                  fontWeight: active ? 700 : 400,
                }}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
