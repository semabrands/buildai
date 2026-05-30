"use client";

import { useState, useRef } from "react";
import { Send, Sparkles, X } from "lucide-react";
import { useBuilder } from "@/lib/hooks/useBuilder";
import type { AIGenerationResult } from "@/types";
import { v4 as uuidv4 } from "uuid";

export function AIBar() {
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

      // Apply changes to canvas
      if (result.components) {
        result.components.forEach(comp => {
          if (result.action === "add") {
            const { id, ...rest } = comp;
            addComponent({ ...rest, x: rest.x ?? 0, y: rest.y ?? 0, w: rest.w ?? 12, h: rest.h ?? 2, type: rest.type!, props: rest.props ?? {} });
          } else if (result.action === "update" && comp.id) {
            updateComponent(comp.id, comp);
          } else if (result.action === "delete" && comp.id) {
            deleteComponent(comp.id);
          }
        });
      }
    } catch {
      addAIMessage({ role: "assistant", content: "Sorry, something went wrong. Please try again." });
    } finally {
      setIsAILoading(false);
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  const lastAssistant = [...aiMessages].reverse().find(m => m.role === "assistant");

  return (
    <div className="border-t border-neutral-800 bg-neutral-950 px-4 py-3">
      {/* Last AI response */}
      {lastAssistant && (
        <div className="mb-2 flex items-start gap-2 rounded-lg bg-neutral-900 px-3 py-2">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-brand-400" />
          <p className="text-xs text-neutral-300 leading-relaxed">{lastAssistant.content}</p>
        </div>
      )}

      {/* Input row */}
      <div className="flex items-end gap-2">
        <div className="flex flex-1 items-end rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 focus-within:border-brand-600">
          <Sparkles className="mb-1 mr-2 h-4 w-4 flex-shrink-0 text-brand-400" />
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Describe what to build… e.g. 'Add a login form with email and password'"
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm text-neutral-200 placeholder-neutral-600 outline-none"
            style={{ maxHeight: 80 }}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!input.trim() || isAILoading}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white transition-colors hover:bg-brand-800 disabled:opacity-40"
        >
          {isAILoading
            ? <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            : <Send className="h-4 w-4" />
          }
        </button>
      </div>

      {/* Quick prompts */}
      <div className="mt-2 flex gap-1.5 flex-wrap">
        {["Add a hero section", "Create a contact form", "Add a stats row", "Add a navbar"].map(prompt => (
          <button
            key={prompt}
            onClick={() => { setInput(prompt); textareaRef.current?.focus(); }}
            className="rounded-full border border-neutral-800 px-2.5 py-0.5 text-xs text-neutral-500 hover:border-brand-600/50 hover:text-neutral-300 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
