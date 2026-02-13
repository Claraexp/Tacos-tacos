import { create } from 'zustand';
import { Memory, MemoryWithTags } from '../lib/types';

interface MemoryState {
  memories: MemoryWithTags[];
  selectedMemory: MemoryWithTags | null;
  loading: boolean;
  error: string | null;
  setMemories: (memories: MemoryWithTags[]) => void;
  addMemory: (memory: MemoryWithTags) => void;
  updateMemory: (id: string, updates: Partial<Memory>) => void;
  deleteMemory: (id: string) => void;
  setSelectedMemory: (memory: MemoryWithTags | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useMemoryStore = create<MemoryState>((set) => ({
  memories: [],
  selectedMemory: null,
  loading: false,
  error: null,

  setMemories: (memories) => set({ memories }),

  addMemory: (memory) =>
    set((state) => ({
      memories: [memory, ...state.memories],
    })),

  updateMemory: (id, updates) =>
    set((state) => ({
      memories: state.memories.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
      selectedMemory:
        state.selectedMemory?.id === id
          ? { ...state.selectedMemory, ...updates }
          : state.selectedMemory,
    })),

  deleteMemory: (id) =>
    set((state) => ({
      memories: state.memories.filter((m) => m.id !== id),
      selectedMemory: state.selectedMemory?.id === id ? null : state.selectedMemory,
    })),

  setSelectedMemory: (memory) => set({ selectedMemory: memory }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
