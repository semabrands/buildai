"use client";

import { useCallback } from "react";
import GridLayout, { Layout } from "react-grid-layout";
import { useBuilder } from "@/lib/hooks/useBuilder";
import { ComponentRenderer as EditRenderer } from "./ComponentRenderer";
import { ComponentRenderer as PreviewRenderer } from "@/components/canvas/ComponentRenderer";
import type { Theme } from "@/types";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const DEVICE_WIDTHS: Record<string, number> = { mobile: 375, tablet: 768, desktop: 1280 };
const COL_COUNT = 12;
const ROW_HEIGHT = 40;

const DEFAULT_THEME: Theme = {
  primaryColor: "#534AB7",
  secondaryColor: "#5DCAA5",
  fontFamily: "Inter",
  borderRadius: 8,
  darkMode: false,
};

// ── Edit canvas ───────────────────────────────────────────────────────────────
function EditCanvas() {
  const { currentPage, selectedId, setSelectedId, updateComponent, deviceMode } = useBuilder();
  const width = DEVICE_WIDTHS[deviceMode] ?? 1280;

  const handleLayoutChange = useCallback(
    (layout: Layout[]) => {
      layout.forEach((item) => {
        updateComponent(item.i, { x: item.x, y: item.y, w: item.w, h: item.h });
      });
    },
    [updateComponent]
  );

  if (!currentPage) return null;

  const layout: Layout[] = currentPage.components.map((c) => ({
    i: c.id, x: c.x, y: c.y, w: c.w, h: c.h,
    minW: c.minW ?? 1, minH: c.minH ?? 1,
  }));

  return (
    <div className="flex flex-1 items-start justify-center overflow-auto bg-neutral-900 p-8">
      <div
        className="relative rounded-xl border border-neutral-700 bg-white shadow-2xl transition-all duration-300"
        style={{ width }}
        onClick={(e) => { if (e.target === e.currentTarget) setSelectedId(null); }}
      >
        <GridLayout
          layout={layout}
          cols={COL_COUNT}
          rowHeight={ROW_HEIGHT}
          width={width}
          onLayoutChange={handleLayoutChange}
          isDraggable
          isResizable
          compactType={null}
          preventCollision={false}
          margin={[4, 4]}
        >
          {currentPage.components.map((component) => (
            <div
              key={component.id}
              onClick={(e) => { e.stopPropagation(); setSelectedId(component.id); }}
              className={`relative cursor-pointer rounded transition-all ${
                selectedId === component.id
                  ? "ring-2 ring-brand-600 ring-offset-1"
                  : "hover:ring-1 hover:ring-brand-400/50"
              }`}
            >
              <EditRenderer component={component} />
            </div>
          ))}
        </GridLayout>

        {currentPage.components.length === 0 && (
          <div className="flex h-64 flex-col items-center justify-center gap-2 text-neutral-400">
            <p className="text-sm">Canvas is empty</p>
            <p className="text-xs">Drag components or ask the AI to build something</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Preview canvas ────────────────────────────────────────────────────────────
function PreviewCanvas() {
  const {
    project, currentPage, currentPageId, setCurrentPage, deviceMode,
  } = useBuilder();

  const width = DEVICE_WIDTHS[deviceMode] ?? 1280;
  const rawTheme = project?.theme ?? DEFAULT_THEME;
  const theme = { ...rawTheme, textColor: rawTheme.darkMode ? "#f9fafb" : "#111827" } as Theme & { textColor: string };

  if (!currentPage) return null;

  const layout: Layout[] = currentPage.components.map((c) => ({
    i: c.id, x: c.x, y: c.y, w: c.w, h: c.h,
    minW: c.minW ?? 1, minH: c.minH ?? 1,
    static: true,
  }));

  const pages = project?.pages ?? [];

  return (
    <div
      className="flex flex-1 flex-col overflow-hidden"
      style={{ backgroundColor: rawTheme.darkMode ? "#111827" : "#f3f4f6" }}
    >
      {/* Page tabs — shown only when project has multiple pages */}
      {pages.length > 1 && (
        <div className="flex items-center gap-1 border-b border-neutral-200 bg-white px-4 py-1.5 overflow-x-auto">
          {pages.map((p) => (
            <button
              key={p.id}
              onClick={() => setCurrentPage(p.id)}
              className={`shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                p.id === currentPageId
                  ? "bg-brand-600 text-white"
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {/* Scrollable canvas area */}
      <div className="flex flex-1 items-start justify-center overflow-auto py-8">
        <div
          className="relative bg-white shadow-xl"
          style={{
            width,
            minHeight: 400,
            borderRadius: deviceMode !== "desktop" ? "2rem" : "0.75rem",
            border: deviceMode !== "desktop" ? "8px solid #1f2937" : "1px solid #e5e7eb",
          }}
        >
          <GridLayout
            layout={layout}
            cols={COL_COUNT}
            rowHeight={ROW_HEIGHT}
            width={width}
            isDraggable={false}
            isResizable={false}
            compactType={null}
            preventCollision={false}
            margin={[4, 4]}
          >
            {currentPage.components.map((component) => (
              <div key={component.id} style={{ overflow: "hidden" }}>
                <PreviewRenderer
                  component={component}
                  theme={theme as unknown as Theme}
                  isSelected={false}
                  isPreview={true}
                  onClick={() => {}}
                />
              </div>
            ))}
          </GridLayout>

          {currentPage.components.length === 0 && (
            <div className="flex h-64 flex-col items-center justify-center gap-2 text-neutral-400">
              <p className="text-sm">No components on this page</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Public export ─────────────────────────────────────────────────────────────
export function BuilderCanvas() {
  const { isPreviewMode } = useBuilder();
  return isPreviewMode ? <PreviewCanvas /> : <EditCanvas />;
}
