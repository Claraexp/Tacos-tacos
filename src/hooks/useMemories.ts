import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useMemoryStore } from '../stores/memoryStore';
import { MemoryWithTags, CreateMemoryInput, UpdateMemoryInput } from '../lib/types';

/**
 * Hook to manage memories - CRUD operations
 */
export function useMemories() {
  const store = useMemoryStore();
  const [refetching, setRefetching] = useState(false);

  // Fetch all memories for the current user
  const fetchMemories = useCallback(async () => {
    try {
      store.setLoading(true);
      store.setError(null);

      const { data, error } = await supabase
        .from('memories')
        .select(`
          *,
          tags:memory_tags(
            tag:tags(
              *,
              category:categories(*)
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform the data to match MemoryWithTags type
      const memories: MemoryWithTags[] = (data || []).map((memory: any) => ({
        ...memory,
        tags: memory.tags?.map((t: any) => t.tag).filter(Boolean) || [],
      }));

      store.setMemories(memories);
    } catch (error: any) {
      console.error('Error fetching memories:', error);
      store.setError(error.message);
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Create a new memory
  const createMemory = useCallback(async (input: CreateMemoryInput) => {
    try {
      store.setLoading(true);
      store.setError(null);

      // Create the memory record
      const { data: memory, error: memoryError } = await supabase
        .from('memories')
        .insert({
          title: input.title,
          description: input.description || null,
          media_type: input.media_type,
          capture_date: input.capture_date || null,
          media_url: null, // Will be updated after file upload
          thumbnail_url: null,
          media_metadata: {},
        })
        .select()
        .single();

      if (memoryError) throw memoryError;

      // Create memory-tag relationships
      if (input.tag_ids.length > 0) {
        const { error: tagsError } = await supabase
          .from('memory_tags')
          .insert(
            input.tag_ids.map((tag_id) => ({
              memory_id: memory.id,
              tag_id,
            }))
          );

        if (tagsError) throw tagsError;
      }

      // Fetch the complete memory with tags
      const { data: completeMemory, error: fetchError } = await supabase
        .from('memories')
        .select(`
          *,
          tags:memory_tags(
            tag:tags(
              *,
              category:categories(*)
            )
          )
        `)
        .eq('id', memory.id)
        .single();

      if (fetchError) throw fetchError;

      const memoryWithTags: MemoryWithTags = {
        ...completeMemory,
        tags: completeMemory.tags?.map((t: any) => t.tag).filter(Boolean) || [],
      };

      store.addMemory(memoryWithTags);
      return memoryWithTags;
    } catch (error: any) {
      console.error('Error creating memory:', error);
      store.setError(error.message);
      throw error;
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Update a memory
  const updateMemory = useCallback(async (id: string, updates: UpdateMemoryInput) => {
    try {
      store.setLoading(true);
      store.setError(null);

      const { data, error } = await supabase
        .from('memories')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      store.updateMemory(id, data);
      return data;
    } catch (error: any) {
      console.error('Error updating memory:', error);
      store.setError(error.message);
      throw error;
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Delete a memory
  const deleteMemory = useCallback(async (id: string) => {
    try {
      store.setLoading(true);
      store.setError(null);

      const { error } = await supabase.from('memories').delete().eq('id', id);

      if (error) throw error;

      store.deleteMemory(id);
    } catch (error: any) {
      console.error('Error deleting memory:', error);
      store.setError(error.message);
      throw error;
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Refetch memories
  const refetch = useCallback(async () => {
    setRefetching(true);
    await fetchMemories();
    setRefetching(false);
  }, [fetchMemories]);

  // Fetch on mount
  useEffect(() => {
    fetchMemories();
  }, []);

  return {
    memories: store.memories,
    selectedMemory: store.selectedMemory,
    loading: store.loading || refetching,
    error: store.error,
    createMemory,
    updateMemory,
    deleteMemory,
    refetch,
    setSelectedMemory: store.setSelectedMemory,
  };
}
