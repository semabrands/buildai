// ─── Component Types ──────────────────────────────────────────────────────────

export type ComponentType =
  | "button" | "input" | "text" | "heading" | "image"
  | "card" | "table" | "chart" | "form" | "map"
  | "navbar" | "sidebar" | "hero" | "grid" | "divider";

export interface ComponentProps {
  // Shared
  label?:       string;
  placeholder?: string;
  text?:        string;
  src?:         string;
  alt?:         string;
  href?:        string;
  variant?:     "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?:        "sm" | "md" | "lg";
  color?:       string;
  bgColor?:     string;
  borderRadius?: number;
  padding?:     number;
  fontSize?:    number;
  fontWeight?:  "normal" | "medium" | "bold";
  align?:       "left" | "center" | "right";
  // Data binding
  dataSource?:  string;
  dataField?:   string;
  // Events
  onClick?:     ActionConfig;
  onChange?:    ActionConfig;
  onSubmit?:    ActionConfig;
  // Visibility
  hidden?:      boolean;
  // Custom
  [key: string]: unknown;
}

export interface CanvasComponent {
  id:         string;
  type:       ComponentType;
  props:      ComponentProps;
  // Grid layout (react-grid-layout)
  x:          number;
  y:          number;
  w:          number;
  h:          number;
  minW?:      number;
  minH?:      number;
  // Children (for containers)
  children?:  string[];
  parentId?:  string;
}

// ─── Action / Logic Types ─────────────────────────────────────────────────────

export type ActionType =
  | "navigate" | "openModal" | "closeModal"
  | "submitForm" | "runQuery" | "runAI"
  | "setVariable" | "showToast" | "openURL" | "copyToClipboard";

export interface ActionConfig {
  type:    ActionType;
  payload: Record<string, unknown>;
}

// ─── Page Types ───────────────────────────────────────────────────────────────

export interface Page {
  id:         string;
  name:       string;
  slug:       string;
  components: CanvasComponent[];
  variables:  Variable[];
  isHome:     boolean;
}

export interface Variable {
  id:           string;
  name:         string;
  type:         "string" | "number" | "boolean" | "array" | "object";
  defaultValue: unknown;
}

// ─── Database / Data Source Types ─────────────────────────────────────────────

export interface DataTable {
  id:      string;
  name:    string;
  columns: DataColumn[];
}

export interface DataColumn {
  id:       string;
  name:     string;
  type:     "text" | "number" | "boolean" | "date" | "json" | "relation";
  required: boolean;
  default?: unknown;
}

// ─── Project Types ────────────────────────────────────────────────────────────

export type DeviceMode = "mobile" | "tablet" | "desktop";

export interface Project {
  id:          string;
  name:        string;
  description: string;
  pages:       Page[];
  tables:      DataTable[];
  theme:       Theme;
  createdAt:   string;
  updatedAt:   string;
  publishedAt?: string;
  subdomain?:  string;
  userId:      string;
}

export interface Theme {
  primaryColor:   string;
  secondaryColor: string;
  fontFamily:     string;
  borderRadius:   number;
  darkMode:       boolean;
}

// ─── AI Types ─────────────────────────────────────────────────────────────────

export interface AIMessage {
  role:    "user" | "assistant";
  content: string;
}

export interface AIGenerationResult {
  action:     "add" | "update" | "delete" | "navigate" | "explain";
  components?: Partial<CanvasComponent>[];
  targetId?:  string;
  message:    string;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface UserProfile {
  id:        string;
  email:     string;
  fullName:  string;
  avatarUrl?: string;
  plan:      "free" | "pro" | "team";
  createdAt: string;
}
