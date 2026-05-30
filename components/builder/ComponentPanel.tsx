"use client";

import { useBuilder } from "@/lib/hooks/useBuilder";
import type { ComponentType } from "@/types";
import {
  Square, Type, Heading1, Image, LayoutDashboard,
  Table2, BarChart2, FormInput, Map, Minus, Navigation,
  MousePointer2, PlusCircle
} from "lucide-react";

const COMPONENT_GROUPS = [
  {
    label: "Layout",
    items: [
      { type: "navbar" as ComponentType, icon: Navigation, label: "Navbar", w: 12, h: 2 },
      { type: "card"   as ComponentType, icon: LayoutDashboard, label: "Card", w: 6, h: 3 },
      { type: "divider" as ComponentType, icon: Minus,  label: "Divider", w: 12, h: 1 },
    ],
  },
  {
    label: "Basic",
    items: [
      { type: "heading" as ComponentType, icon: Heading1,    label: "Heading", w: 12, h: 2 },
      { type: "text"    as ComponentType, icon: Type,        label: "Text",    w: 12, h: 2 },
      { type: "button"  as ComponentType, icon: Square,      label: "Button",  w: 6,  h: 2 },
      { type: "input"   as ComponentType, icon: FormInput,   label: "Input",   w: 12, h: 2 },
      { type: "image"   as ComponentType, icon: Image,       label: "Image",   w: 12, h: 5 },
    ],
  },
  {
    label: "Data",
    items: [
      { type: "table" as ComponentType, icon: Table2,   label: "Table",  w: 12, h: 6 },
      { type: "chart" as ComponentType, icon: BarChart2, label: "Chart",  w: 12, h: 6 },
      { type: "map"   as ComponentType, icon: Map,      label: "Map",    w: 12, h: 7 },
    ],
  },
];

export function ComponentPanel() {
  const { addComponent, currentPage } = useBuilder();

  // Find lowest y to stack new component below existing ones
  const nextY = currentPage?.components.reduce((max, c) => Math.max(max, c.y + c.h), 0) ?? 0;

  function handleAdd(type: ComponentType, w: number, h: number) {
    addComponent({
      type, x: 0, y: nextY, w, h,
      props: getDefaultProps(type),
    });
  }

  return (
    <aside className="flex w-52 flex-col border-r border-neutral-800 bg-neutral-950 overflow-y-auto">
      <div className="px-3 py-3 border-b border-neutral-800">
        <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Components</p>
      </div>
      {COMPONENT_GROUPS.map(group => (
        <div key={group.label} className="px-2 py-2">
          <p className="mb-1 px-1 text-xs text-neutral-600">{group.label}</p>
          <div className="grid grid-cols-2 gap-1">
            {group.items.map(({ type, icon: Icon, label, w, h }) => (
              <button
                key={type}
                onClick={() => handleAdd(type, w, h)}
                className="flex flex-col items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 p-2.5 text-neutral-400 transition-all hover:border-brand-600/50 hover:bg-neutral-800 hover:text-white"
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs">{label}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}

function getDefaultProps(type: ComponentType): Record<string, unknown> {
  const defaults: Record<ComponentType, Record<string, unknown>> = {
    button:  { label: "Click me", variant: "primary" },
    input:   { placeholder: "Enter text..." },
    text:    { text: "Add your text here" },
    heading: { text: "New Heading" },
    image:   { src: "", alt: "Image" },
    card:    { label: "Card Title", text: "Card description" },
    table:   { label: "Data Table" },
    chart:   { label: "Chart" },
    form:    { label: "Form" },
    map:     { label: "Map" },
    navbar:  { label: "My App" },
    sidebar: { label: "Sidebar" },
    hero:    { label: "Hero Section", text: "Subtitle text" },
    grid:    { label: "Grid" },
    divider: {},
  };
  return defaults[type] ?? {};
}
