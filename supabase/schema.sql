-- ================================================================
-- GAPA'S MUSEUM — COMPLETE DATABASE SCHEMA (Updated)
-- Run this entire script in Supabase > SQL Editor > New Query
-- ================================================================

-- ── EXTENSIONS ───────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ── 1. MEMORIES TABLE ────────────────────────────────────────────
-- Drop and recreate to ensure the media_type constraint includes 'gallery'
DROP TABLE IF EXISTS public.comments CASCADE;
DROP TABLE IF EXISTS public.memories CASCADE;

CREATE TABLE public.memories (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  title text NOT NULL,
  caption text NOT NULL,
  story_text text,
  media_url text,
  media_type text NOT NULL CHECK (media_type IN ('photo', 'video', 'text', 'gallery')),
  year integer NOT NULL,
  event_name text,
  location text,
  uploader_name text NOT NULL,
  memory_about text[] DEFAULT '{}',
  tags text[] DEFAULT '{}',
  reactions jsonb DEFAULT '[]'::jsonb,
  featured boolean DEFAULT false,
  media_items jsonb DEFAULT '[]'::jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ── 2. COMMENTS TABLE ────────────────────────────────────────────
CREATE TABLE public.comments (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  memory_id uuid REFERENCES public.memories(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  content text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ── 3. INSIDE JOKES TABLE ────────────────────────────────────────
DROP TABLE IF EXISTS public.inside_jokes CASCADE;

CREATE TABLE public.inside_jokes (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('roast', 'chat', 'meme', 'dialogue', 'moment')),
  content text NOT NULL,
  involved_members text[] DEFAULT '{}',
  uploaded_by text NOT NULL,
  reactions jsonb DEFAULT '[]'::jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ── 4. MEMBER PROFILES TABLE (NEW — for login system) ────────────
-- Tracks which of the 5 members has claimed each name
DROP TABLE IF EXISTS public.member_profiles CASCADE;

CREATE TABLE public.member_profiles (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  member_name text NOT NULL UNIQUE CHECK (member_name IN ('Garv', 'Ayush', 'Parv', 'Aadhar', 'Sparsh')),
  email text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can read (so the login page knows which names are taken)
CREATE POLICY "Anyone can read member profiles"
  ON public.member_profiles FOR SELECT
  USING (true);

-- Only the owner can insert their own profile
CREATE POLICY "Users can insert their own profile"
  ON public.member_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Only the owner can update their own profile
CREATE POLICY "Users can update their own profile"
  ON public.member_profiles FOR UPDATE
  USING (auth.uid() = user_id);


-- ── 5. STORAGE BUCKET ────────────────────────────────────────────
-- Safe insert — won't error if bucket already exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('memories', 'memories', true)
ON CONFLICT (id) DO NOTHING;

-- ── 6. STORAGE POLICIES ──────────────────────────────────────────
-- Drop first to avoid duplicate policy errors
DROP POLICY IF EXISTS "Public access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated access" ON storage.objects;

CREATE POLICY "Public access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'memories');

CREATE POLICY "Authenticated access"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'memories');
