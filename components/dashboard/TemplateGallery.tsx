"use client";

import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { TEMPLATES, CATEGORIES, type AppTemplate, type Category } from "@/lib/templates";
import type { CanvasComponent } from "@/types";

// ── Category badge colours ────────────────────────────────────────────────────
const CATEGORY_STYLES: Record<string, string> = {
  Marketing:    "bg-violet-500/20 text-violet-400",
  Dashboard:    "bg-blue-500/20   text-blue-400",
  Form:         "bg-emerald-500/20 text-emerald-400",
  Content:      "bg-amber-500/20  text-amber-400",
  "E-commerce": "bg-red-500/20    text-red-400",
};

// ── Wireframe thumbnail ───────────────────────────────────────────────────────
const THUMB_ROWS = 24;

function compColor(type: string, accent: string): string {
  switch (type) {
    case "navbar":  return accent;
    case "hero":    return accent + "55";
    case "button":  return accent;
    case "chart":   return accent + "66";
    case "card":    return "#E5E7EB";
    case "table":   return "#F3F4F6";
    case "form":    return "#F3F4F6";
    case "image":   return "#E5E7EB";
    case "heading": return "#D1D5DB";
    case "text":    return "#E5E7EB";
    case "divider": return "#E5E7EB";
    default:        return "#E5E7EB";
  }
}

function TemplateThumbnail({ components, accent }: { components: CanvasComponent[]; accent: string }) {
  return (
    <div className="relative w-full overflow-hidden rounded-t-xl bg-gray-50" style={{ paddingBottom: "56%" }}>
      <div className="absolute inset-0 p-1.5">
        {components.map((c) => (
          <div
            key={c.id}
            className="absolute"
            style={{
              left:   `${(c.x / 12) * 100}%`,
              top:    `${(c.y / THUMB_ROWS) * 100}%`,
              width:  `${(c.w / 12) * 100}%`,
              height: `${(c.h / THUMB_ROWS) * 100}%`,
              backgroundColor: compColor(c.type, accent),
              borderRadius: c.type === "button" ? "4px" : "2px",
              minHeight: "2px",
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ── Template card ─────────────────────────────────────────────────────────────
function TemplateCard({
  template,
  onUse,
  isLoading,
}: {
  template: AppTemplate;
  onUse: (t: AppTemplate) => void;
  isLoading: boolean;
}) {
  const components = template.data.pages[0]?.components ?? [];

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 transition-colors hover:border-neutral-600">
      <TemplateThumbnail components={components} accent={template.accentColor} />

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${CATEGORY_STYLES[template.category] ?? "bg-neutral-700 text-neutral-300"}`}
          >
            {template.category}
          </span>
        </div>

        <p className="text-sm font-semibold text-white">{template.name}</p>
        <p className="flex-1 text-xs text-neutral-400 leading-relaxed">{template.description}</p>

        <button
          onClick={() => onUse(template)}
          disabled={isLoading}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-800 py-2 text-xs font-medium text-white transition-colors hover:bg-brand-600 disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          {isLoading ? "Creating…" : "Use template"}
        </button>
      </div>
    </div>
  );
}

// ── Gallery modal ─────────────────────────────────────────────────────────────
interface Props {
  onClose: () => void;
  onCreated: (projectId: string) => void;
}

export function TemplateGallery({ onClose, onCreated }: Props) {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const filtered =
    activeCategory === "All"
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.category === activeCategory);

  async function handleUse(template: AppTemplate) {
    if (loadingId) return;
    setLoadingId(template.id);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: template.name,
          description: template.description,
          data: {
            pages: template.data.pages,
            tables: [],
            theme: template.data.theme,
          },
        }),
      });
      if (!res.ok) return;
      const project = await res.json();
      onCreated(project.id);
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl"
        style={{ maxHeight: "90vh" }}>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-white">Start from a template</h2>
            <p className="text-xs text-neutral-500 mt-0.5">Choose a template and customise it in the builder</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-1 border-b border-neutral-800 px-6 py-2 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-neutral-800 text-white"
                  : "text-neutral-500 hover:text-neutral-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-3 gap-4">
            {filtered.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onUse={handleUse}
                isLoading={loadingId === template.id}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
              <p className="text-sm text-neutral-500">No templates in this category yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
