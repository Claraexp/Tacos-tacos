-- Personal Memory Archive - Initial Database Schema
-- This migration creates the complete database structure for the memory archive

-- Enable PostGIS extension for future location-based features
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================================================
-- User Profiles Table
-- ============================================================================
-- Extends Supabase auth.users with additional profile information
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  display_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Categories Table
-- ============================================================================
-- Organizes tags into groups (People, Places, Events, Time Periods, + custom)
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_system BOOLEAN DEFAULT FALSE, -- true for predefined categories
  color TEXT NOT NULL, -- hex color for graph visualization
  icon TEXT, -- icon identifier for UI
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- ============================================================================
-- Tags Table
-- ============================================================================
-- Individual tags within categories - these form the graph nodes
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}'::jsonb, -- flexible storage for tag-specific data
  usage_count INTEGER DEFAULT 0, -- denormalized for performance
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(category_id, name)
);

-- ============================================================================
-- Memories Table
-- ============================================================================
-- Core content table - stores all memory types (image, video, audio, text)
CREATE TABLE memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video', 'audio', 'text')),
  media_url TEXT, -- Supabase Storage URL (null for text-only memories)
  thumbnail_url TEXT, -- Generated thumbnail URL
  media_metadata JSONB DEFAULT '{}'::jsonb, -- duration, dimensions, file size, EXIF data, etc.
  capture_date DATE, -- when photo/video was taken (user-editable)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Memory-Tags Join Table
-- ============================================================================
-- Many-to-many relationship between memories and tags
-- This creates the graph edges when memories share tags
CREATE TABLE memory_tags (
  memory_id UUID REFERENCES memories(id) ON DELETE CASCADE NOT NULL,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (memory_id, tag_id)
);

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

-- Tags indexes
CREATE INDEX idx_tags_category ON tags(category_id);
CREATE INDEX idx_tags_user ON tags(user_id);
CREATE INDEX idx_tags_usage_count ON tags(usage_count DESC);
CREATE INDEX idx_tags_name ON tags(name);

-- Memories indexes
CREATE INDEX idx_memories_user ON memories(user_id);
CREATE INDEX idx_memories_type ON memories(media_type);
CREATE INDEX idx_memories_date ON memories(capture_date DESC);
CREATE INDEX idx_memories_created ON memories(created_at DESC);

-- Memory-tags indexes (critical for graph queries)
CREATE INDEX idx_memory_tags_tag ON memory_tags(tag_id);
CREATE INDEX idx_memory_tags_memory ON memory_tags(memory_id);

-- Categories indexes
CREATE INDEX idx_categories_user ON categories(user_id);
CREATE INDEX idx_categories_system ON categories(is_system);

-- Full-text search index on memories
CREATE INDEX idx_memories_search ON memories
USING GIN (to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory_tags ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Categories policies
CREATE POLICY "Users can view own categories"
  ON categories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own categories"
  ON categories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own categories"
  ON categories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own categories"
  ON categories FOR DELETE
  USING (auth.uid() = user_id);

-- Tags policies
CREATE POLICY "Users can view own tags"
  ON tags FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tags"
  ON tags FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tags"
  ON tags FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tags"
  ON tags FOR DELETE
  USING (auth.uid() = user_id);

-- Memories policies
CREATE POLICY "Users can view own memories"
  ON memories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own memories"
  ON memories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own memories"
  ON memories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own memories"
  ON memories FOR DELETE
  USING (auth.uid() = user_id);

-- Memory-tags policies
CREATE POLICY "Users can view own memory tags"
  ON memory_tags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM memories
      WHERE id = memory_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own memory tags"
  ON memory_tags FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM memories
      WHERE id = memory_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own memory tags"
  ON memory_tags FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM memories
      WHERE id = memory_id AND user_id = auth.uid()
    )
  );

-- ============================================================================
-- Database Functions
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for automatic updated_at updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tags_updated_at
  BEFORE UPDATE ON tags
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memories_updated_at
  BEFORE UPDATE ON memories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create profile when user signs up
CREATE OR REPLACE FUNCTION create_profile_for_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, 'user_' || NEW.id::text),
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_profile_for_user();

-- Function to increment tag usage count when memory_tag is created
CREATE OR REPLACE FUNCTION increment_tag_usage()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE tags
  SET usage_count = usage_count + 1
  WHERE id = NEW.tag_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to decrement tag usage count when memory_tag is deleted
CREATE OR REPLACE FUNCTION decrement_tag_usage()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE tags
  SET usage_count = usage_count - 1
  WHERE id = OLD.tag_id AND usage_count > 0;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Triggers for tag usage count
CREATE TRIGGER increment_tag_usage_on_insert
  AFTER INSERT ON memory_tags
  FOR EACH ROW
  EXECUTE FUNCTION increment_tag_usage();

CREATE TRIGGER decrement_tag_usage_on_delete
  AFTER DELETE ON memory_tags
  FOR EACH ROW
  EXECUTE FUNCTION decrement_tag_usage();

-- ============================================================================
-- Storage Bucket Configuration
-- ============================================================================
-- Note: Storage buckets need to be created via Supabase Dashboard or CLI
-- This is documented here for reference

-- Bucket: memories
-- Path structure:
--   images/{user_id}/{memory_id}/original.{ext}
--   images/{user_id}/{memory_id}/thumbnail.webp
--   videos/{user_id}/{memory_id}/original.{ext}
--   videos/{user_id}/{memory_id}/thumbnail.webp
--   audio/{user_id}/{memory_id}.{ext}

-- Storage policies (apply via Supabase Dashboard):
-- 1. Allow authenticated users to upload to their own folder
-- 2. Allow authenticated users to read their own files
-- 3. Allow authenticated users to delete their own files

-- ============================================================================
-- Initial Data: System Categories
-- ============================================================================
-- Note: These will be inserted when a user first signs up
-- This is a template for the default categories

-- The application will create these categories for each new user:
-- 1. People (color: #3B82F6 - blue)
-- 2. Places (color: #10B981 - green)
-- 3. Events (color: #F59E0B - amber)
-- 4. Time Periods (color: #8B5CF6 - purple)

-- ============================================================================
-- Schema Complete
-- ============================================================================
