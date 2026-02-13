import { useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useGraphStore } from '../stores/graphStore';
import { useTags } from './useTags';
import { MemoryTag } from '../lib/types';
import {
  buildGraphData,
  filterGraphByCategories,
  getNodeSubgraph,
  searchNodes,
} from '../utils/graphAlgorithms';

/**
 * Hook to manage graph data - fetches tags and memory relationships,
 * builds the graph structure, and provides filtering/search capabilities
 */
export function useGraphData() {
  const { tags, loading: tagsLoading } = useTags();
  const store = useGraphStore();

  // Fetch memory-tag relationships
  const fetchGraphData = useCallback(async () => {
    try {
      store.setLoading(true);

      // Fetch all memory-tag relationships
      const { data: memoryTags, error } = await supabase
        .from('memory_tags')
        .select('memory_id, tag_id, created_at');

      if (error) throw error;

      // Build graph from tags and relationships
      const graphData = buildGraphData(tags, memoryTags || []);

      // Apply active category filters if any
      const filteredData =
        store.filters.activeCategories.length > 0
          ? filterGraphByCategories(graphData, store.filters.activeCategories)
          : graphData;

      store.setGraphData(filteredData);
    } catch (error) {
      console.error('Error fetching graph data:', error);
    } finally {
      store.setLoading(false);
    }
  }, [tags, store.filters.activeCategories]);

  // Refetch graph data when tags change
  useEffect(() => {
    if (tags.length > 0) {
      fetchGraphData();
    }
  }, [tags, fetchGraphData]);

  // Search graph nodes
  const search = useCallback(
    (query: string) => {
      return searchNodes(store.graphData, query);
    },
    [store.graphData]
  );

  // Get subgraph for a specific node
  const getSubgraph = useCallback(
    (nodeId: string) => {
      return getNodeSubgraph(store.graphData, nodeId);
    },
    [store.graphData]
  );

  // Toggle category filter
  const toggleCategoryFilter = useCallback(
    (categoryId: string) => {
      const current = store.filters.activeCategories;
      const isActive = current.includes(categoryId);

      const newCategories = isActive
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId];

      store.setFilters({ activeCategories: newCategories });
    },
    [store.filters.activeCategories]
  );

  return {
    graphData: store.graphData,
    selectedNode: store.selectedNode,
    selectedNodes: store.selectedNodes,
    loading: store.loading || tagsLoading,
    filters: store.filters,
    search,
    getSubgraph,
    toggleCategoryFilter,
    setSelectedNode: store.setSelectedNode,
    toggleNodeSelection: store.toggleNodeSelection,
    clearSelection: store.clearSelection,
    refetch: fetchGraphData,
  };
}
