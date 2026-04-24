'use client';
import useSWR from 'swr';
import { supabase } from './supabase';
import type { Memory, InsideJoke } from './types';

export function useMemories() {
  return useSWR<Memory[]>('memories', async () => {
    const { data: mems, error } = await supabase
      .from('memories')
      .select('*, comments(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!mems) return [];

    return mems.map((m: any) => ({
      id: m.id,
      title: m.title,
      caption: m.caption,
      storyText: m.story_text,
      mediaUrl: m.media_url,
      mediaType: m.media_type,
      mediaItems: m.media_items || [],
      year: m.year,
      eventName: m.event_name,
      location: m.location,
      uploaderName: m.uploader_name,
      memoryAbout: m.memory_about || [],
      tags: m.tags || [],
      reactions: m.reactions || [],
      comments: (m.comments || []).map((c: any) => ({
        id: c.id,
        authorName: c.author_name,
        content: c.content,
        createdAt: c.created_at,
      })),
      createdAt: m.created_at,
      featured: m.featured,
    }));
  });
}

export function useInsideJokes() {
  return useSWR<InsideJoke[]>('inside_jokes', async () => {
    const { data, error } = await supabase
      .from('inside_jokes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!data) return [];

    return data.map((j: any) => ({
      id: j.id,
      title: j.title,
      description: j.description,
      category: j.category,
      content: j.content,
      involvedMembers: j.involved_members || [],
      uploadedBy: j.uploaded_by,
      reactions: j.reactions || [],
      createdAt: j.created_at,
    }));
  });
}
