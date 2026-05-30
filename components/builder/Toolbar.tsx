"use client";

import {
  Monitor, Smartphone, Tablet, Undo2, Redo2, Eye, EyeOff, Rocket,
  Users, ChevronDown, Check, Loader2, AlertCircle, Save, Globe, ArrowLeft,
} from "lucide-react";
import { useBuilder } from "@/lib/hooks/useBuilder";
import type { DeviceMode } from "@/types";
import type { SaveStatus } from "@/hooks/useAutoSave";

const devices: { mode: DeviceMode; Icon: typeof Smartphone; label: string; width: string }[] = [
  { mode: "mobile",  Icon: Smartphone, label: "Mobile",  width: "375px"  },
  { mode: "tablet",  Icon: Tablet,     label: "Tablet",  width: "768px"  },
  { mode: "desktop", Icon: Monitor,    label: "Desktop", width: "1280px" },
];

interface BuilderToolbarProps {
  saveStatus?: SaveStatus;
  onSave?: () => void;
  onPublish?: () => void;
  isPublishing?: boolean;
  publishedUrl?: string | null;
  onShowPublishModal?: () => void;
}

// ── Preview toolbar ───────────────────────────────────────────────────────────
function PreviewToolbar() {
  const { project, deviceMode, setDeviceMode, setPreviewMode } = useBuilder();
  const device = devices.find((d) => d.mode === deviceMode) ?? devices[2];

  return (
    <header className="flex h-12 items-center gap-3 border-b border-neutral-800 bg-neutral-950 px-4">
      {/* Exit preview */}
      <button
        onClick={() => setPreviewMode(false)}
        className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Edit
      </button>

      <div className="h-5 w-px bg-neutral-800" />

      {/* Device switcher */}
      <div className="flex rounded-md border border-neutral-800 bg-neutral-900">
        {devices.map(({ mode, Icon, label }) => (
          <button
            key={mode}
            onClick={() => setDeviceMode(mode)}
            title={label}
            className={`rounded-md p-1.5 transition-colors ${
              deviceMode === mode
                ? "bg-neutral-700 text-white"
                : "text-neutral-500 hover:text-neutral-300"
            }`}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>

      {/* Device label */}
      <span className="text-xs text-neutral-500">
        {device.label} — {device.width}
      </span>

      <div className="ml-auto flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-md border border-neutral-800 px-2.5 py-1 text-xs text-neutral-400">
          <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
          Preview
        </div>
        <span className="text-xs text-neutral-600">{project?.name}</span>
      </div>
    </header>
  );
}

// ── Edit toolbar ──────────────────────────────────────────────────────────────
function EditToolbar({
  saveStatus = "idle",
  onSave,
  onPublish,
  isPublishing = false,
  publishedUrl,
  onShowPublishModal,
}: BuilderToolbarProps) {
  const {
    project, deviceMode, setDeviceMode,
    undo, redo, historyIndex, history,
    setPreviewMode,
  } = useBuilder();

  return (
    <header className="flex h-12 items-center gap-3 border-b border-neutral-800 bg-neutral-950 px-4">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-brand-400" />
        <span className="text-sm font-medium text-white">BuildAI</span>
      </div>

      {/* Project name */}
      <div className="flex items-center gap-1 rounded-md px-2 py-1 hover:bg-neutral-800 cursor-pointer">
        <span className="text-sm text-neutral-300">{project?.name ?? "Untitled"}</span>
        <ChevronDown className="h-3 w-3 text-neutral-500" />
      </div>

      {/* Save status */}
      <div className="flex items-center gap-1.5 text-xs min-w-[64px]">
        {saveStatus === "saving" && (
          <><Loader2 className="h-3 w-3 animate-spin text-neutral-400" /><span className="text-neutral-400">Saving…</span></>
        )}
        {saveStatus === "saved" && (
          <><Check className="h-3 w-3 text-green-400" /><span className="text-green-400">Saved</span></>
        )}
        {saveStatus === "error" && (
          <><AlertCircle className="h-3 w-3 text-red-400" /><span className="text-red-400">Save failed</span></>
        )}
      </div>

      <div className="h-5 w-px bg-neutral-800" />

      {/* Undo / Redo */}
      <button onClick={undo} disabled={historyIndex <= 0}
        className="rounded p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-30" title="Undo (⌘Z)">
        <Undo2 className="h-4 w-4" />
      </button>
      <button onClick={redo} disabled={historyIndex >= history.length - 1}
        className="rounded p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-30" title="Redo (⌘⇧Z)">
        <Redo2 className="h-4 w-4" />
      </button>

      <div className="h-5 w-px bg-neutral-800" />

      {/* Device switcher */}
      <div className="flex rounded-md border border-neutral-800 bg-neutral-900">
        {devices.map(({ mode, Icon, label }) => (
          <button key={mode} onClick={() => setDeviceMode(mode)} title={label}
            className={`rounded-md p-1.5 transition-colors ${
              deviceMode === mode ? "bg-neutral-700 text-white" : "text-neutral-500 hover:text-neutral-300"
            }`}>
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        {onSave && (
          <button onClick={onSave} disabled={saveStatus === "saving"} title="Save now (⌘S)"
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-50">
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
        )}

        <button className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-neutral-400 hover:bg-neutral-800 hover:text-white">
          <Users className="h-3.5 w-3.5" />
          Collaborate
        </button>

        {/* Preview button */}
        <button
          onClick={() => setPreviewMode(true)}
          className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          title="Preview (⌘⇧P)"
        >
          <Eye className="h-3.5 w-3.5" />
          Preview
        </button>

        {/* Live URL indicator when already published */}
        {publishedUrl && onShowPublishModal && (
          <button onClick={onShowPublishModal} title="View live URL"
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-green-400 hover:bg-neutral-800 transition-colors">
            <Globe className="h-3.5 w-3.5" />
            Live
          </button>
        )}

        {/* Publish / Update button */}
        <button
          onClick={onPublish}
          disabled={isPublishing}
          className="flex items-center gap-1.5 rounded-md bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-800 disabled:opacity-60 transition-colors"
        >
          {isPublishing
            ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Publishing…</>
            : <><Rocket className="h-3.5 w-3.5" />{publishedUrl ? "Update" : "Publish"}</>
          }
        </button>
      </div>
    </header>
  );
}

// ── Public export ─────────────────────────────────────────────────────────────
export function BuilderToolbar(props: BuilderToolbarProps) {
  const { isPreviewMode } = useBuilder();
  return isPreviewMode ? <PreviewToolbar /> : <EditToolbar {...props} />;
}
