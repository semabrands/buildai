"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Wand2, RotateCcw, ChevronRight, Check, AlertCircle } from "lucide-react";
import { useBuilder } from "@/lib/hooks/useBuilder";
import type { AIGenerationResult, Page, Theme } from "@/types";
import { v4 as uuidv4 } from "uuid";

// ── Types ─────────────────────────────────────────────────────────────────────
type BarMode = "generate" | "edit";
type GenPhase =
  | { status: "idle" }
  | { status: "generating"; description: string; step: number }
  | { status: "success"; name: string; pages: number; components: number; description: string }
  | { status: "error"; message: string };

const GEN_STEPS = [
  "Analysing your description…",
  "Planning page structure…",
  "Designing component layouts…",
  "Writing realistic content…",
  "Finalising your app…",
];

const EXAMPLE_APPS = [
  "CRM for a real estate agency",
  "SaaS analytics dashboard",
  "E-commerce admin panel",
  "Project management tool",
  "Healthcare patient portal",
  "Blog & content platform",
];

const EDIT_CHIPS = [
  "Add a hero section",
  "Create a contact form",
  "Add stats cards",
  "Add a navbar",
];

// ── Animated step counter during generation ───────────────────────────────────
function useGeneratingSteps(active: boolean) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) { setStep(0); return; }
    const id = setInterval(() => setStep((s) => Math.min(s + 1, GEN_STEPS.length - 1)), 3200);
    return () => clearInterval(id);
  }, [active]);
  return step;
}

// ── Generate-App tab ──────────────────────────────────────────────────────────
function GeneratePanel({
  phase,
  onGenerate,
}: {
  phase: GenPhase;
  onGenerate: (desc: string) => void;
}) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const step = useGeneratingSteps(phase.status === "generating");

  function submit() {
    const desc = input.trim();
    if (!desc || phase.status === "generating") return;
    onGenerate(desc);
    setInput("");
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
  }

  // Generating overlay
  if (phase.status === "generating") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-4 px-6">
        <div className="flex items-center gap-2">
          <Wand2 className="h-4 w-4 text-brand-400 animate-pulse" />
          <span className="text-sm font-medium text-white">Building your app…</span>
        </div>

        {/* Progress bar */}
        <div className="w-full max-w-sm rounded-full bg-neutral-800 h-1.5 overflow-hidden">
          <div
            className="h-full bg-brand-500 rounded-full transition-all duration-1000"
            style={{ width: `${((step + 1) / GEN_STEPS.length) * 85 + 5}%` }}
          />
        </div>

        <p className="text-xs text-neutral-500 h-4 transition-all">{GEN_STEPS[step]}</p>
        <p className="text-[11px] text-neutral-700 truncate max-w-xs">"{phase.description}"</p>
      </div>
    );
  }

  // Success banner (after generation completed, before user interacts)
  if (phase.status === "success") {
    return (
      <div className="flex flex-col gap-2 px-4 py-3">
        <div className="flex items-center justify-between rounded-lg bg-green-950/60 border border-green-800/40 px-3 py-2">
          <div className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-green-400 shrink-0" />
            <span className="text-xs text-green-300 font-medium">
              "{phase.name}" — {phase.pages} pages, {phase.components} components
            </span>
          </div>
          <button
            onClick={() => onGenerate(phase.description)}
            className="flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-300 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Regenerate
          </button>
        </div>

        <div className="flex items-end gap-2">
          <div className="flex flex-1 items-end rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 focus-within:border-brand-600">
            <Wand2 className="mb-1 mr-2 h-4 w-4 shrink-0 text-brand-400" />
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Describe a different app to regenerate…"
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-neutral-200 placeholder-neutral-600 outline-none"
              style={{ maxHeight: 60 }}
            />
          </div>
          <button
            onClick={submit}
            disabled={!input.trim()}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white hover:bg-brand-800 disabled:opacity-40 transition-colors"
          >
            <Wand2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // Error state
  if (phase.status === "error") {
    return (
      <div className="flex flex-col gap-2 px-4 py-3">
        <div className="flex items-center gap-2 rounded-lg bg-red-950/40 border border-red-800/40 px-3 py-2">
          <AlertCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />
          <span className="text-xs text-red-300">{phase.message}</span>
        </div>
        <GenerateInput
          value={input}
          onChange={setInput}
          onSubmit={submit}
          onKey={handleKey}
          textareaRef={textareaRef}
          disabled={false}
        />
      </div>
    );
  }

  // Default idle state
  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <GenerateInput
        value={input}
        onChange={setInput}
        onSubmit={submit}
        onKey={handleKey}
        textareaRef={textareaRef}
        disabled={false}
      />
      {/* Example chips */}
      <div className="flex gap-1.5 flex-wrap">
        {EXAMPLE_APPS.map((ex) => (
          <button
            key={ex}
            onClick={() => { setInput(ex); textareaRef.current?.focus(); }}
            className="flex items-center gap-1 rounded-full border border-neutral-800 px-2.5 py-0.5 text-[11px] text-neutral-500 hover:border-brand-600/50 hover:text-neutral-300 transition-colors"
          >
            {ex}
            <ChevronRight className="h-2.5 w-2.5 opacity-50" />
          </button>
        ))}
      </div>
    </div>
  );
}

function GenerateInput({
  value, onChange, onSubmit, onKey, textareaRef, disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onKey: (e: React.KeyboardEvent) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  disabled: boolean;
}) {
  return (
    <div className="flex items-end gap-2">
      <div className="flex flex-1 items-end rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 focus-within:border-brand-600">
        <Wand2 className="mb-1 mr-2 h-4 w-4 shrink-0 text-brand-400" />
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKey}
          placeholder='Describe your app — e.g. "A CRM for our real estate team with contacts, deals pipeline, and reports"'
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm text-neutral-200 placeholder-neutral-600 outline-none"
          style={{ maxHeight: 80 }}
          disabled={disabled}
        />
      </div>
      <button
        onClick={onSubmit}
        disabled={!value.trim() || disabled}
        className="flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3 text-xs font-medium text-white hover:bg-brand-800 disabled:opacity-40 transition-colors whitespace-nowrap"
      >
        <Wand2 className="h-3.5 w-3.5" />
        Generate
      </button>
    </div>
  );
}

// ── Edit-Canvas tab ───────────────────────────────────────────────────────────
function EditPanel() {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    currentPage, aiMessages, addAIMessage,
    addComponent, updateComponent, deleteComponent,
    isAILoading, setIsAILoading,
  } = useBuilder();

  async function handleSend() {
    const msg = input.trim();
    if (!msg || !currentPage || isAILoading) return;
    setInput("");
    addAIMessage({ role: "user", content: msg });
    setIsAILoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...aiMessages, { role: "user", content: msg }],
          currentPage,
        }),
      });
      const result: AIGenerationResult = await res.json();
      addAIMessage({ role: "assistant", content: result.message });
      if (result.components) {
        result.components.forEach((comp) => {
          if (result.action === "add") {
            const { id: _id, ...rest } = comp;
            addComponent({ ...rest, x: rest.x ?? 0, y: rest.y ?? 0, w: rest.w ?? 12, h: rest.h ?? 2, type: rest.type!, props: rest.props ?? {} });
          } else if (result.action === "update" && comp.id) {
            updateComponent(comp.id, comp);
          } else if (result.action === "delete" && comp.id) {
            deleteComponent(comp.id);
          }
        });
      }
    } catch {
      addAIMessage({ role: "assistant", content: "Something went wrong. Please try again." });
    } finally {
      setIsAILoading(false);
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  const lastAssistant = [...aiMessages].reverse().find((m) => m.role === "assistant");

  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      {lastAssistant && (
        <div className="flex items-start gap-2 rounded-lg bg-neutral-900 px-3 py-2">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-400" />
          <p className="text-xs text-neutral-300 leading-relaxed line-clamp-2">{lastAssistant.content}</p>
        </div>
      )}
      <div className="flex items-end gap-2">
        <div className="flex flex-1 items-end rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 focus-within:border-brand-600">
          <Sparkles className="mb-1 mr-2 h-4 w-4 shrink-0 text-brand-400" />
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Describe a change — e.g. 'Add a hero section' or 'Change the button colour to red'"
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm text-neutral-200 placeholder-neutral-600 outline-none"
            style={{ maxHeight: 80 }}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!input.trim() || isAILoading}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white hover:bg-brand-800 disabled:opacity-40 transition-colors"
        >
          {isAILoading
            ? <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            : <Send className="h-4 w-4" />}
        </button>
      </div>
      <div className="flex gap-1.5 flex-wrap">
        {EDIT_CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => { setInput(chip); textareaRef.current?.focus(); }}
            className="rounded-full border border-neutral-800 px-2.5 py-0.5 text-xs text-neutral-500 hover:border-brand-600/50 hover:text-neutral-300 transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Main AIBar ────────────────────────────────────────────────────────────────
export function AIBar() {
  const { project, replaceApp, setCurrentPage } = useBuilder();
  const [mode, setMode] = useState<BarMode>("generate");
  const [phase, setPhase] = useState<GenPhase>({ status: "idle" });

  // If project already has meaningful content, default to edit mode
  const totalComponents = project?.pages.reduce((n, p) => n + p.components.length, 0) ?? 0;
  const hasContent = totalComponents > 0;

  // Start in edit mode when opening an existing populated project
  useEffect(() => {
    if (hasContent && phase.status === "idle") setMode("edit");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleGenerate(description: string) {
    setPhase({ status: "generating", description, step: 0 });

    try {
      const res = await fetch("/api/ai/generate-app", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? "Generation failed");
      }

      const result = await res.json() as {
        name: string;
        theme: Theme;
        pages: Array<{
          name: string;
          slug: string;
          isHome: boolean;
          components: Array<{ id: string; type: string; x: number; y: number; w: number; h: number; props: Record<string, unknown> }>;
        }>;
      };

      // Normalise pages into the store's Page type
      const pages: Page[] = result.pages.map((p) => ({
        id: uuidv4(),
        name: p.name,
        slug: p.slug,
        isHome: p.isHome,
        variables: [],
        components: p.components.map((c) => ({
          id: c.id ?? uuidv4(),
          type: c.type as Page["components"][number]["type"],
          x: c.x ?? 0,
          y: c.y ?? 0,
          w: c.w ?? 12,
          h: c.h ?? 3,
          props: c.props ?? {},
        })),
      }));

      const totalComps = pages.reduce((n, p) => n + p.components.length, 0);

      replaceApp(pages, result.theme, result.name);
      if (pages[0]) setCurrentPage(pages[0].id);

      setPhase({
        status: "success",
        name: result.name,
        pages: pages.length,
        components: totalComps,
        description,
      });
      setMode("generate"); // stay on generate tab to show success banner
    } catch (err) {
      setPhase({
        status: "error",
        message: err instanceof Error ? err.message : "Something went wrong — please try again.",
      });
    }
  }

  const isGenerating = phase.status === "generating";

  return (
    <div className="border-t border-neutral-800 bg-neutral-950">
      {/* Tab strip — hidden while generating */}
      {!isGenerating && (
        <div className="flex items-center border-b border-neutral-800 px-4">
          <button
            onClick={() => setMode("generate")}
            className={`flex items-center gap-1.5 border-b-2 px-1 py-2.5 text-xs font-medium transition-colors ${
              mode === "generate"
                ? "border-brand-500 text-white"
                : "border-transparent text-neutral-500 hover:text-neutral-300"
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            Generate App
          </button>
          <button
            onClick={() => setMode("edit")}
            className={`ml-4 flex items-center gap-1.5 border-b-2 px-1 py-2.5 text-xs font-medium transition-colors ${
              mode === "edit"
                ? "border-brand-500 text-white"
                : "border-transparent text-neutral-500 hover:text-neutral-300"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Edit Canvas
          </button>
        </div>
      )}

      {/* Panel content */}
      {mode === "generate" || isGenerating ? (
        <GeneratePanel phase={phase} onGenerate={handleGenerate} />
      ) : (
        <EditPanel />
      )}
    </div>
  );
}
