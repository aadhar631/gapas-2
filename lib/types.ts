// ========================
// GAPA'S TYPE DEFINITIONS
// ========================

export type MemberName = 'Garv' | 'Ayush' | 'Parv' | 'Aadhar' | 'Sparsh';

export type MediaType = 'photo' | 'video' | 'text' | 'gallery';

export interface MediaItem {
  url: string;
  type: 'photo' | 'video';
}

export type ReactionEmoji = '😂' | '❤️' | '🔥' | '💀' | '🫡';

export type MemoryTag =
  | 'birthday'
  | 'college'
  | 'gym'
  | 'hangout'
  | 'festival'
  | 'old days'
  | 'roast'
  | 'brotherhood'
  | 'random chaos'
  | 'travel'
  | 'late night'
  | 'food';

export interface Member {
  id: string;
  name: MemberName;
  nickname: string;
  bio: string;
  avatarColor: string; // gradient colors for avatar
  avatarEmoji: string;
  highlightQuote: string;
  funFacts: string[];
}

export interface Reaction {
  emoji: ReactionEmoji;
  count?: number;
  memberName?: string;
}

export interface Comment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface Memory {
  id: string;
  title: string;
  caption: string;
  storyText?: string;
  mediaUrl?: string;
  mediaType: MediaType;
  mediaItems?: MediaItem[];
  year: number;
  eventName: string;
  location: string;
  uploaderName: MemberName;
  memoryAbout?: MemberName[];
  tags: MemoryTag[];
  reactions: Reaction[];
  comments: Comment[];
  createdAt: string;
  featured?: boolean;
}

export interface InsideJoke {
  id: string;
  title: string;
  description: string;
  category: 'roast' | 'chat' | 'meme' | 'dialogue' | 'moment';
  content: string; // the joke text / dialogue
  involvedMembers: MemberName[];
  uploadedBy: MemberName;
  createdAt: string;
  reactions: Reaction[];
}
