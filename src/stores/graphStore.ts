import { create } from 'zustand';
import { GraphData, GraphNode, FilterState } from '../lib/types';

interface GraphState {
  graphData: GraphData;
  selectedNode: GraphNode | null;
  selectedNodes: GraphNode[]; // for multi-selection
  filters: FilterState;
  zoomLevel: number;
  loading: boolean;
  setGraphData: (data: GraphData) => void;
  setSelectedNode: (node: GraphNode | null) => void;
  toggleNodeSelection: (node: GraphNode) => void;
  clearSelection: () => void;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  setZoomLevel: (level: number) => void;
  setLoading: (loading: boolean) => void;
}

const defaultFilters: FilterState = {
  activeCategories: [],
  mediaTypes: [],
  dateRange: undefined,
  searchQuery: undefined,
};

export const useGraphStore = create<GraphState>((set) => ({
  graphData: { nodes: [], links: [] },
  selectedNode: null,
  selectedNodes: [],
  filters: defaultFilters,
  zoomLevel: 1,
  loading: false,

  setGraphData: (data) => set({ graphData: data }),

  setSelectedNode: (node) =>
    set({
      selectedNode: node,
      selectedNodes: node ? [node] : [],
    }),

  toggleNodeSelection: (node) =>
    set((state) => {
      const isSelected = state.selectedNodes.some((n) => n.id === node.id);
      const newSelection = isSelected
        ? state.selectedNodes.filter((n) => n.id !== node.id)
        : [...state.selectedNodes, node];

      return {
        selectedNodes: newSelection,
        selectedNode: newSelection.length === 1 ? newSelection[0] : null,
      };
    }),

  clearSelection: () =>
    set({
      selectedNode: null,
      selectedNodes: [],
    }),

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),

  resetFilters: () => set({ filters: defaultFilters }),

  setZoomLevel: (level) => set({ zoomLevel: level }),

  setLoading: (loading) => set({ loading }),
}));
