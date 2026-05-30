"use client";

import GridLayout from "react-grid-layout";
import { ComponentRenderer } from "@/components/canvas/ComponentRenderer";
import type { Page, Theme } from "@/types";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const CANVAS_WIDTH = 1280;
const COL_COUNT = 12;
const ROW_HEIGHT = 40;

interface Props {
  name: string;
  pages: Page[];
  theme: Theme;
}

export function PublishedApp({ name, pages, theme }: Props) {
  const homePage = pages.find((p) => p.isHome) ?? pages[0];

  const enrichedTheme = {
    ...theme,
    textColor: theme.darkMode ? "#f9fafb" : "#111827",
  } as Theme & { textColor: string };

  const layout = (homePage?.components ?? []).map((c) => ({
    i: c.id,
    x: c.x,
    y: c.y,
    w: c.w,
    h: c.h,
    minW: c.minW ?? 1,
    minH: c.minH ?? 1,
    static: true,
  }));

  const hasComponents = (homePage?.components ?? []).length > 0;

  return (
    <div
      style={{
        backgroundColor: theme.darkMode ? "#111827" : "#ffffff",
        minHeight: "100vh",
        fontFamily: theme.fontFamily || "Inter, sans-serif",
      }}
    >
      <div style={{ maxWidth: CANVAS_WIDTH, margin: "0 auto", position: "relative" }}>
        {hasComponents ? (
          <GridLayout
            layout={layout}
            cols={COL_COUNT}
            rowHeight={ROW_HEIGHT}
            width={CANVAS_WIDTH}
            isDraggable={false}
            isResizable={false}
            compactType={null}
            preventCollision={false}
            margin={[4, 4]}
          >
            {(homePage?.components ?? []).map((component) => (
              <div key={component.id} style={{ overflow: "hidden" }}>
                <ComponentRenderer
                  component={component}
                  theme={enrichedTheme as unknown as Theme}
                  isSelected={false}
                  isPreview={true}
                  onClick={() => {}}
                />
              </div>
            ))}
          </GridLayout>
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100vh",
              color: "#9ca3af",
              fontSize: "1rem",
            }}
          >
            {name} — coming soon
          </div>
        )}
      </div>

      {/* Badge */}
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          position: "fixed",
          bottom: "1rem",
          right: "1rem",
          display: "flex",
          alignItems: "center",
          gap: "0.375rem",
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "9999px",
          padding: "0.25rem 0.75rem",
          fontSize: "0.75rem",
          color: "#6b7280",
          textDecoration: "none",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          zIndex: 50,
        }}
      >
        <span
          style={{
            width: "0.5rem",
            height: "0.5rem",
            borderRadius: "9999px",
            backgroundColor: "#534AB7",
            display: "inline-block",
          }}
        />
        Built with BuildAI
      </a>
    </div>
  );
}
