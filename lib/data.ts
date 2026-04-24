import { supabase } from './supabase';
import type { Member, Memory, InsideJoke } from './types';

export const MEMBERS: Member[] = [
  {
    id: 'garv',
    name: 'Garv',
    nickname: 'Gora Gora Bhen ka ****',
    bio: 'Gora Gora Bhen ka ****',
    avatarColor: '#C9A96E',
    avatarEmoji: '😈',
    highlightQuote: '5 minute hai tere pas',
    funFacts: [
      'gora',
      'gamer',
      'lambe baal',
    ],
  },
  {
    id: 'ayush',
    name: 'Ayush',
    nickname: 'genkie monkey',
    bio: 'genkie monkey',
    avatarColor: '#D4846A',
    avatarEmoji: '🧠',
    highlightQuote: 'londiyabaaz',
    funFacts: [
      'bandar',
      'londiyabaaz',
      'mazedaar',
    ],
  },
  {
    id: 'parv',
    name: 'Parv',
    nickname: 'Nashedi',
    bio: 'Nashedi',
    avatarColor: '#8B6E5A',
    avatarEmoji: '⏰',
    highlightQuote: 'BiggusBoobus',
    funFacts: [
      'bina nashe kiye nasheli aankhe',
      'londiyabaaz',
      'nanga',
    ],
  },
  {
    id: 'aadhar',
    name: 'Aadhar',
    nickname: 'Jain',
    bio: 'Jain',
    avatarColor: '#A8843F',
    avatarEmoji: '🧩',
    highlightQuote: 'Jain Aadmi',
    funFacts: [
      'Seedha',
      'Saadha',
      'Maasoom',
    ],
  },
  {
    id: 'sparsh',
    name: 'Sparsh',
    nickname: 'don',
    bio: 'don',
    avatarColor: '#6B4C3B',
    avatarEmoji: '💪',
    highlightQuote: 'Single Pasli',
    funFacts: [
      'dildaar',
      'pyaar',
      'jail',
    ],
  },
];

export const UPLOAD_PASSCODE = 'GAPAS2024';


export function getMemoriesByYear(memories: Memory[]): Record<number, Memory[]> {
  return memories.reduce((acc, m) => {
    if (!acc[m.year]) acc[m.year] = [];
    acc[m.year].push(m);
    return acc;
  }, {} as Record<number, Memory[]>);
}

export function getFeaturedMemories(memories: Memory[]): Memory[] {
  return memories.filter((m) => m.featured);
}

export function getMemoriesForMember(name: string, memories: Memory[]): Memory[] {
  return memories.filter(
    (m) =>
      m.uploaderName === name ||
      (m.memoryAbout && m.memoryAbout.includes(name as never))
  );
}
