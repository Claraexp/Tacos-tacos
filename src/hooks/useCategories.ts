import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Category, CreateCategoryInput, SYSTEM_CATEGORIES } from '../lib/types';

/**
 * Hook to manage categories
 */
export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all categories for the current user
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('categories')
        .select('*')
        .order('is_system', { ascending: false })
        .order('created_at', { ascending: true });

      if (fetchError) throw fetchError;

      setCategories(data || []);
    } catch (err: any) {
      console.error('Error fetching categories:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create system categories for new users
  const createSystemCategories = useCallback(async () => {
    try {
      const categoriesToCreate = SYSTEM_CATEGORIES.map((cat) => ({
        name: cat.name,
        description: `System category for ${cat.name.toLowerCase()}`,
        is_system: true,
        color: cat.color,
        icon: cat.icon,
      }));

      const { data, error: createError } = await supabase
        .from('categories')
        .insert(categoriesToCreate)
        .select();

      if (createError) throw createError;

      setCategories(data || []);
      return data;
    } catch (err: any) {
      console.error('Error creating system categories:', err);
      throw err;
    }
  }, []);

  // Create a custom category
  const createCategory = useCallback(async (input: CreateCategoryInput) => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: createError } = await supabase
        .from('categories')
        .insert({
          name: input.name,
          description: input.description || null,
          color: input.color,
          icon: input.icon || null,
          is_system: false,
        })
        .select()
        .single();

      if (createError) throw createError;

      setCategories((prev) => [...prev, data]);
      return data;
    } catch (err: any) {
      console.error('Error creating category:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update a category
  const updateCategory = useCallback(
    async (id: string, updates: Partial<CreateCategoryInput>) => {
      try {
        setLoading(true);
        setError(null);

        const { data, error: updateError } = await supabase
          .from('categories')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (updateError) throw updateError;

        setCategories((prev) => prev.map((c) => (c.id === id ? data : c)));
        return data;
      } catch (err: any) {
        console.error('Error updating category:', err);
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Delete a category (only custom categories)
  const deleteCategory = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      const { error: deleteError } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)
        .eq('is_system', false); // Only allow deleting custom categories

      if (deleteError) throw deleteError;

      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      console.error('Error deleting category:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    categories,
    loading,
    error,
    createCategory,
    updateCategory,
    deleteCategory,
    createSystemCategories,
    refetch: fetchCategories,
  };
}
