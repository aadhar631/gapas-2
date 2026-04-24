-- ============================================================
-- Run this in the Supabase SQL Editor to add login support
-- and fix the media_type constraint to include 'gallery'
-- ============================================================

-- 1. Drop old media_type constraint and re-add with 'gallery' support
ALTER TABLE public.memories
  DROP CONSTRAINT IF EXISTS memories_media_type_check;

ALTER TABLE public.memories
  ADD CONSTRAINT memories_media_type_check
  CHECK (media_type IN ('photo', 'video', 'text', 'gallery'));

-- 2. Member profiles table — tracks which name is claimed by which user
CREATE TABLE IF NOT EXISTS public.member_profiles (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  member_name text NOT NULL UNIQUE CHECK (member_name IN ('Garv', 'Ayush', 'Parv', 'Aadhar', 'Sparsh')),
  email text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Enable Row Level Security on member_profiles
ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies: anyone can read (to check taken names), only auth users insert/update their own
CREATE POLICY "Anyone can read member profiles"
  ON public.member_profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.member_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.member_profiles FOR UPDATE
  USING (auth.uid() = user_id);
