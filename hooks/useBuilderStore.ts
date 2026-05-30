import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { nanoid } from 'nanoid'
import type {
  BuilderState, Project, CanvasComponent, ComponentType,
  AIMessage, DeviceMode, PanelTab, SidebarTab, Page, Theme,
} from '@/types'
import { DEFAULT_THEME } from '@/types'

interface BuilderStore extends BuilderState {
  // Project actions
  setProject: (project: Project) => void
  updateProjectName: (name: string) => void
  updateTheme: (theme: Partial<Theme>) => void

  // Page actions
  setActivePage: (pageId: string) => void
  addPage: (name: string) => void
  renamePage: (pageId: string, name: string) => void
  deletePage: (pageId: string) => void

  // Component actions
  addComponent: (type: ComponentType, pageId?: string) => CanvasComponent
  updateComponent: (id: string, updates: Partial<CanvasComponent>, pageId?: string) => void
  updateComponentProps: (id: string, props: Record<string, unknown>, pageId?: string) => void
  removeComponent: (id: string, pageId?: string) => void
  selectComponent: (id: string | null) => void
  duplicateComponent: (id: string, pageId?: string) => void
  updateLayout: (layouts: Array<{i:string;x:number;y:number;w:number;h:number}>, pageId?: string) => void

  // UI state
  setDeviceMode: (mode: DeviceMode) => void
  setPanelTab: (tab: PanelTab) => void
  setSidebarTab: (tab: SidebarTab) => void
  setPreviewMode: (on: boolean) => void
  setIsSaving: (on: boolean) => void

  // AI
  addAIMessage: (msg: Omit<AIMessage, 'timestamp'>) => void
  setAILoading: (on: boolean) => void
  clearAIMessages: () => void

  // Helpers
  getActivePage: () => Page | null
  getSelectedComponent: () => CanvasComponent | null
}

// ─── Default component sizes per type ───────────────────
const DEFAULT_SIZES: Record<ComponentType, { w: number; h: number }> = {
  button:    { w: 3, h: 2 },
  text:      { w: 6, h: 2 },
  heading:   { w: 8, h: 2 },
  input:     { w: 4, h: 2 },
  textarea:  { w: 6, h: 4 },
  card:      { w: 4, h: 5 },
  image:     { w: 4, h: 6 },
  divider:   { w: 12, h: 1 },
  spacer:    { w: 12, h: 2 },
  list:      { w: 6, h: 6 },
  table:     { w: 12, h: 8 },
  chart:     { w: 6, h: 6 },
  map:       { w: 8, h: 8 },
  navbar:    { w: 12, h: 3 },
  footer:    { w: 12, h: 4 },
  hero:      { w: 12, h: 8 },
  form:      { w: 6, h: 10 },
  container: { w: 6, h: 8 },
  columns:   { w: 12, h: 6 },
}

// ─── Default props per type ───────────────────────────────
function defaultProps(type: ComponentType): Record<string, unknown> {
  switch (type) {
    case 'button':   return { text: 'Click me', variant: 'primary', size: 'md' }
    case 'heading':  return { text: 'Heading', fontSize: '2rem', fontWeight: '600' }
    case 'text':     return { text: 'Your text here', fontSize: '1rem' }
    case 'input':    return { label: 'Label', placeholder: 'Enter value...' }
    case 'textarea': return { label: 'Message', placeholder: 'Enter message...' }
    case 'card':     return { text: 'Card content' }
    case 'image':    return { src: '/placeholder.png', alt: 'Image', objectFit: 'cover' }
    case 'chart':    return { chartType: 'bar', chartData: [{ label: 'A', value: 40 }, { label: 'B', value: 70 }, { label: 'C', value: 55 }] }
    case 'navbar':   return { text: 'My App' }
    case 'hero':     return { text: 'Welcome to my app', label: 'Hero section' }
    case 'form':     return { fields: [{ id: 'f1', label: 'Name', type: 'text', placeholder: 'Your name', required: true }, { id: 'f2', label: 'Email', type: 'email', placeholder: 'your@email.com', required: true }] }
    default:         return {}
  }
}

export const useBuilderStore = create<BuilderStore>()(
  immer((set, get) => ({
    // ── Initial state ──────────────────────────────────────
    project: null,
    activePage: null,
    selectedComponentId: null,
    deviceMode: 'desktop',
    panelTab: 'properties',
    sidebarTab: 'components',
    isPreviewMode: false,
    isDragging: false,
    aiMessages: [],
    isSaving: false,
    isAILoading: false,

    // ── Project ────────────────────────────────────────────
    setProject: (project) => set(state => { state.project = project; state.activePage = project.pages[0]?.id ?? null }),
    updateProjectName: (name) => set(state => { if (state.project) state.project.name = name }),
    updateTheme: (theme) => set(state => { if (state.project) Object.assign(state.project.theme, theme) }),

    // ── Pages ──────────────────────────────────────────────
    setActivePage: (id) => set(state => { state.activePage = id; state.selectedComponentId = null }),
    addPage: (name) => set(state => {
      if (!state.project) return
      const page: Page = { id: nanoid(), name, slug: name.toLowerCase().replace(/\s+/g, '-'), components: [] }
      state.project.pages.push(page)
      state.activePage = page.id
    }),
    renamePage: (id, name) => set(state => {
      const page = state.project?.pages.find(p => p.id === id)
      if (page) { page.name = name; page.slug = name.toLowerCase().replace(/\s+/g, '-') }
    }),
    deletePage: (id) => set(state => {
      if (!state.project || state.project.pages.length <= 1) return
      state.project.pages = state.project.pages.filter(p => p.id !== id)
      if (state.activePage === id) state.activePage = state.project.pages[0].id
    }),

    // ── Components ─────────────────────────────────────────
    addComponent: (type, pageId) => {
      const size = DEFAULT_SIZES[type] ?? { w: 4, h: 3 }
      const component: CanvasComponent = {
        id: nanoid(),
        type,
        props: defaultProps(type),
        layout: { x: 0, y: Infinity, w: size.w, h: size.h, minW: 1, minH: 1 },
      }
      set(state => {
        const pid = pageId ?? state.activePage
        const page = state.project?.pages.find(p => p.id === pid)
        page?.components.push(component)
      })
      return component
    },
    updateComponent: (id, updates, pageId) => set(state => {
      const pid = pageId ?? state.activePage
      const page = state.project?.pages.find(p => p.id === pid)
      const comp = page?.components.find(c => c.id === id)
      if (comp) Object.assign(comp, updates)
    }),
    updateComponentProps: (id, props, pageId) => set(state => {
      const pid = pageId ?? state.activePage
      const page = state.project?.pages.find(p => p.id === pid)
      const comp = page?.components.find(c => c.id === id)
      if (comp) Object.assign(comp.props, props)
    }),
    removeComponent: (id, pageId) => set(state => {
      const pid = pageId ?? state.activePage
      const page = state.project?.pages.find(p => p.id === pid)
      if (page) {
        page.components = page.components.filter(c => c.id !== id)
        if (state.selectedComponentId === id) state.selectedComponentId = null
      }
    }),
    selectComponent: (id) => set(state => { state.selectedComponentId = id }),
    duplicateComponent: (id, pageId) => set(state => {
      const pid = pageId ?? state.activePage
      const page = state.project?.pages.find(p => p.id === pid)
      const comp = page?.components.find(c => c.id === id)
      if (!comp) return
      const clone: CanvasComponent = {
        ...JSON.parse(JSON.stringify(comp)),
        id: nanoid(),
        layout: { ...comp.layout, y: comp.layout.y + comp.layout.h },
      }
      page!.components.push(clone)
      state.selectedComponentId = clone.id
    }),
    updateLayout: (layouts, pageId) => set(state => {
      const pid = pageId ?? state.activePage
      const page = state.project?.pages.find(p => p.id === pid)
      if (!page) return
      layouts.forEach(l => {
        const comp = page.components.find(c => c.id === l.i)
        if (comp) comp.layout = { ...comp.layout, x: l.x, y: l.y, w: l.w, h: l.h }
      })
    }),

    // ── UI ─────────────────────────────────────────────────
    setDeviceMode: (mode) => set(state => { state.deviceMode = mode }),
    setPanelTab: (tab) => set(state => { state.panelTab = tab }),
    setSidebarTab: (tab) => set(state => { state.sidebarTab = tab }),
    setPreviewMode: (on) => set(state => { state.isPreviewMode = on }),
    setIsSaving: (on) => set(state => { state.isSaving = on }),

    // ── AI ─────────────────────────────────────────────────
    addAIMessage: (msg) => set(state => { state.aiMessages.push({ ...msg, timestamp: new Date() }) }),
    setAILoading: (on) => set(state => { state.isAILoading = on }),
    clearAIMessages: () => set(state => { state.aiMessages = [] }),

    // ── Helpers ────────────────────────────────────────────
    getActivePage: () => {
      const { project, activePage } = get()
      return project?.pages.find(p => p.id === activePage) ?? null
    },
    getSelectedComponent: () => {
      const { selectedComponentId, getActivePage } = get()
      if (!selectedComponentId) return null
      return getActivePage()?.components.find(c => c.id === selectedComponentId) ?? null
    },
  }))
)
