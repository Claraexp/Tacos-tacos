import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Tag, TagWithCategory, CreateTagInput } from '../lib/types';

/**
 * Hook to manage tags
 */
export function useTags() {
  const [tags, setTags] = useState<TagWithCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all tags for the current user
  const fetchTags = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('tags')
        .select('*, category:categories(*)')
        .order('usage_count', { ascending: false });

      if (fetchError) throw fetchError;

      setTags(data || []);
    } catch (err: any) {
      console.error('Error fetching tags:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new tag
  const createTag = useCallback(async (input: CreateTagInput) => {
    try {
      setLoading(true);
      setError(null);

      // Check if tag already exists in this category
      const { data: existing } = await supabase
        .from('tags')
        .select('*')
        .eq('category_id', input.category_id)
        .ilike('name', input.name)
        .single();

      if (existing) {
        return existing; // Return existing tag
      }

      // Create new tag
      const { data, error: createError } = await supabase
        .from('tags')
        .insert({
          name: input.name,
          category_id: input.category_id,
          description: input.description || null,
          usage_count: 0,
        })
        .select('*, category:categories(*)')
        .single();

      if (createError) throw createError;

      setTags((prev) => [data, ...prev]);
      return data;
    } catch (err: any) {
      console.error('Error creating tag:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Search tags by name
  const searchTags = useCallback(async (query: string) => {
    if (!query.trim()) return tags;

    try {
      const { data, error: searchError } = await supabase
        .from('tags')
        .select('*, category:categories(*)')
        .ilike('name', `%${query}%`)
        .order('usage_count', { ascending: false })
        .limit(20);

      if (searchError) throw searchError;

      return data || [];
    } catch (err: any) {
      console.error('Error searching tags:', err);
      return [];
    }
  }, [tags]);

  // Delete a tag
  const deleteTag = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      const { error: deleteError } = await supabase
        .from('tags')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      setTags((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      console.error('Error deleting tag:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchTags();
  }, []);

  return {
    tags,
    loading,
    error,
    createTag,
    searchTags,
    deleteTag,
    refetch: fetchTags,
  };
}
