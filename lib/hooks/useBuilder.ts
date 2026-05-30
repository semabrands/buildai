import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import type {
  Project, Page, CanvasComponent, DeviceMode,
  AIMessage, Theme
} from "@/types";

interface BuilderState {
  // Project
  project:          Project | null;
  setProject:       (p: Project) => void;

  // Pages
  currentPageId:    string | null;
  currentPage:      Page | null;
  setCurrentPage:   (id: string) => void;
  addPage:          (name: string) => void;
  deletePage:       (id: string) => void;
  replaceApp:       (pages: Page[], theme: Theme, name: string) => void;

  // Components
  selectedId:       string | null;
  setSelectedId:    (id: string | null) => void;
  addComponent:     (c: Omit<CanvasComponent, "id">) => string;
  updateComponent:  (id: string, updates: Partial<CanvasComponent>) => void;
  deleteComponent:  (id: string) => void;
  moveComponent:    (id: string, x: number, y: number) => void;

  // Canvas
  deviceMode:       DeviceMode;
  setDeviceMode:    (m: DeviceMode) => void;
  zoom:             number;
  setZoom:          (z: number) => void;
  isPreviewMode:    boolean;
  setPreviewMode:   (v: boolean) => void;

  // AI
  aiMessages:       AIMessage[];
  addAIMessage:     (m: AIMessage) => void;
  clearAIMessages:  () => void;
  isAILoading:      boolean;
  setIsAILoading:   (v: boolean) => void;

  // History (undo/redo)
  history:          Page[][];
  historyIndex:     number;
  pushHistory:      () => void;
  undo:             () => void;
  redo:             () => void;
}

export const useBuilder = create<BuilderState>((set, get) => ({
  // ── Project ────────────────────────────────────────────────────────────────
  project: null,
  setProject: (project) => {
    const currentPage = project.pages[0] ?? null;
    set({ project, currentPageId: currentPage?.id ?? null, currentPage });
  },

  // ── Pages ──────────────────────────────────────────────────────────────────
  currentPageId: null,
  currentPage: null,

  setCurrentPage: (id) => {
    const { project } = get();
    const page = project?.pages.find(p => p.id === id) ?? null;
    set({ currentPageId: id, currentPage: page });
  },

  addPage: (name) => {
    const { project } = get();
    if (!project) return;
    const newPage: Page = {
      id: uuidv4(), name, slug: name.toLowerCase().replace(/\s+/g, "-"),
      components: [], variables: [], isHome: false,
    };
    const updated = { ...project, pages: [...project.pages, newPage] };
    set({ project: updated });
  },

  deletePage: (id) => {
    const { project } = get();
    if (!project || project.pages.length <= 1) return;
    const pages = project.pages.filter(p => p.id !== id);
    set({ project: { ...project, pages }, currentPageId: pages[0].id, currentPage: pages[0] });
  },

  replaceApp: (pages, theme, name) => {
    const { project } = get();
    if (!project) return;
    const updated = { ...project, name, pages, theme };
    const currentPage = pages[0] ?? null;
    set({
      project: updated,
      currentPageId: currentPage?.id ?? null,
      currentPage,
      selectedId: null,
      history: [],
      historyIndex: -1,
    });
  },

  // ── Components ─────────────────────────────────────────────────────────────
  selectedId: null,
  setSelectedId: (id) => set({ selectedId: id }),

  addComponent: (component) => {
    const { project, currentPageId } = get();
    if (!project || !currentPageId) return "";
    get().pushHistory();
    const id = uuidv4();
    const newComp: CanvasComponent = { id, ...component };
    const pages = project.pages.map(p =>
      p.id === currentPageId
        ? { ...p, components: [...p.components, newComp] }
        : p
    );
    const currentPage = pages.find(p => p.id === currentPageId) ?? null;
    set({ project: { ...project, pages }, currentPage, selectedId: id });
    return id;
  },

  updateComponent: (id, updates) => {
    const { project, currentPageId } = get();
    if (!project || !currentPageId) return;
    get().pushHistory();
    const pages = project.pages.map(p =>
      p.id === currentPageId
        ? { ...p, components: p.components.map(c => c.id === id ? { ...c, ...updates } : c) }
        : p
    );
    const currentPage = pages.find(p => p.id === currentPageId) ?? null;
    set({ project: { ...project, pages }, currentPage });
  },

  deleteComponent: (id) => {
    const { project, currentPageId } = get();
    if (!project || !currentPageId) return;
    get().pushHistory();
    const pages = project.pages.map(p =>
      p.id === currentPageId
        ? { ...p, components: p.components.filter(c => c.id !== id) }
        : p
    );
    const currentPage = pages.find(p => p.id === currentPageId) ?? null;
    set({ project: { ...project, pages }, currentPage, selectedId: null });
  },

  moveComponent: (id, x, y) => {
    get().updateComponent(id, { x, y });
  },

  // ── Canvas ─────────────────────────────────────────────────────────────────
  deviceMode: "mobile",
  setDeviceMode: (deviceMode) => set({ deviceMode }),
  zoom: 1,
  setZoom: (zoom) => set({ zoom }),
  isPreviewMode: false,
  setPreviewMode: (isPreviewMode) => set({ isPreviewMode }),

  // ── AI ─────────────────────────────────────────────────────────────────────
  aiMessages: [],
  addAIMessage: (m) => set(s => ({ aiMessages: [...s.aiMessages, m] })),
  clearAIMessages: () => set({ aiMessages: [] }),
  isAILoading: false,
  setIsAILoading: (v) => set({ isAILoading: v }),

  // ── History ────────────────────────────────────────────────────────────────
  history: [],
  historyIndex: -1,

  pushHistory: () => {
    const { project, currentPageId, history, historyIndex } = get();
    if (!project || !currentPageId) return;
    const snapshot = project.pages;
    const newHistory = [...history.slice(0, historyIndex + 1), snapshot];
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const { project, history, historyIndex } = get();
    if (!project || historyIndex <= 0) return;
    const idx = historyIndex - 1;
    const pages = history[idx];
    set({ project: { ...project, pages }, historyIndex: idx });
  },

  redo: () => {
    const { project, history, historyIndex } = get();
    if (!project || historyIndex >= history.length - 1) return;
    const idx = historyIndex + 1;
    const pages = history[idx];
    set({ project: { ...project, pages }, historyIndex: idx });
  },
}));
