import { create } from 'zustand';

type ViewMode = 'graph' | 'gallery' | 'timeline';
type ModalType = 'createMemory' | 'memoryDetail' | 'categoryManager' | null;

interface UIState {
  viewMode: ViewMode;
  activeModal: ModalType;
  modalData: any;
  sidebarOpen: boolean;
  setViewMode: (mode: ViewMode) => void;
  openModal: (type: ModalType, data?: any) => void;
  closeModal: () => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  viewMode: 'graph',
  activeModal: null,
  modalData: null,
  sidebarOpen: true,

  setViewMode: (mode) => set({ viewMode: mode }),

  openModal: (type, data = null) =>
    set({ activeModal: type, modalData: data }),

  closeModal: () =>
    set({ activeModal: null, modalData: null }),

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
