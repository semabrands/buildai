"use client";

import { useBuilder } from "@/lib/hooks/useBuilder";
import { Trash2 } from "lucide-react";

export function PropertiesPanel() {
  const { currentPage, selectedId, setSelectedId, updateComponent, deleteComponent } = useBuilder();

  const selected = currentPage?.components.find(c => c.id === selectedId);

  if (!selected) {
    return (
      <aside className="flex w-64 flex-col border-l border-neutral-800 bg-neutral-950 items-center justify-center">
        <p className="text-xs text-neutral-600 text-center px-4">
          Click a component on the canvas to edit its properties
        </p>
      </aside>
    );
  }

  function update(key: string, value: unknown) {
    if (!selectedId) return;
    updateComponent(selectedId, { props: { ...selected!.props, [key]: value } });
  }

  return (
    <aside className="flex w-64 flex-col border-l border-neutral-800 bg-neutral-950 overflow-y-auto">
      <div className="flex items-center justify-between px-3 py-3 border-b border-neutral-800">
        <p className="text-xs font-medium text-neutral-400 capitalize">{selected.type}</p>
        <button
          onClick={() => { deleteComponent(selected.id); }}
          className="rounded p-1 text-neutral-600 hover:bg-red-900/20 hover:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-4 p-3">
        {/* Label / Text */}
        {(selected.type === "button" || selected.type === "navbar" || selected.type === "card") && (
          <Field label="Label">
            <input value={String(selected.props.label ?? "")} onChange={e => update("label", e.target.value)}
              className="input-field" />
          </Field>
        )}
        {(selected.type === "text" || selected.type === "heading" || selected.type === "hero") && (
          <Field label="Text">
            <textarea value={String(selected.props.text ?? "")} onChange={e => update("text", e.target.value)}
              rows={3} className="input-field resize-none" />
          </Field>
        )}
        {selected.type === "input" && (
          <Field label="Placeholder">
            <input value={String(selected.props.placeholder ?? "")} onChange={e => update("placeholder", e.target.value)}
              className="input-field" />
          </Field>
        )}

        {/* Variant (button) */}
        {selected.type === "button" && (
          <Field label="Variant">
            <select value={String(selected.props.variant ?? "primary")} onChange={e => update("variant", e.target.value)}
              className="input-field">
              <option value="primary">Primary</option>
              <option value="secondary">Secondary</option>
              <option value="outline">Outline</option>
              <option value="ghost">Ghost</option>
              <option value="danger">Danger</option>
            </select>
          </Field>
        )}

        {/* Size */}
        <Field label="Size (grid cols)">
          <input type="number" min={1} max={12} value={selected.w}
            onChange={e => updateComponent(selected.id, { w: Number(e.target.value) })}
            className="input-field" />
        </Field>

        {/* Colors */}
        <Field label="Text color">
          <input type="color" value={String(selected.props.color ?? "#111827")}
            onChange={e => update("color", e.target.value)}
            className="h-8 w-full cursor-pointer rounded border border-neutral-700 bg-transparent" />
        </Field>
        <Field label="Background">
          <input type="color" value={String(selected.props.bgColor ?? "#ffffff")}
            onChange={e => update("bgColor", e.target.value)}
            className="h-8 w-full cursor-pointer rounded border border-neutral-700 bg-transparent" />
        </Field>

        {/* Font size */}
        <Field label="Font size (px)">
          <input type="number" min={10} max={72} value={Number(selected.props.fontSize ?? 14)}
            onChange={e => update("fontSize", Number(e.target.value))}
            className="input-field" />
        </Field>

        {/* Border radius */}
        <Field label="Border radius (px)">
          <input type="number" min={0} max={48} value={Number(selected.props.borderRadius ?? 8)}
            onChange={e => update("borderRadius", Number(e.target.value))}
            className="input-field" />
        </Field>
      </div>

      {/* Style block needed for input-field utility */}
      <style>{`
        .input-field {
          width: 100%;
          background: #171717;
          border: 1px solid #262626;
          border-radius: 6px;
          padding: 5px 8px;
          font-size: 12px;
          color: #e5e5e5;
          outline: none;
          font-family: inherit;
        }
        .input-field:focus { border-color: #534AB7; }
      `}</style>
    </aside>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-neutral-500">{label}</p>
      {children}
    </div>
  );
}
