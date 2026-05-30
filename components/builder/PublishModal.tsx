"use client";

import { useState, useEffect } from "react";
import { X, Copy, Check, ExternalLink, Rocket } from "lucide-react";

interface Props {
  url: string;
  onClose: () => void;
}

export function PublishModal({ url, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  async function copyUrl() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-1 text-neutral-500 hover:bg-neutral-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="mb-5 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600/20">
            <Rocket className="h-6 w-6 text-brand-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Your app is live!</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Share this link with anyone — no sign-in required.
            </p>
          </div>
        </div>

        {/* URL row */}
        <div className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 p-3">
          <span className="flex-1 truncate text-sm text-neutral-300">{url}</span>
          <button
            onClick={copyUrl}
            className="flex shrink-0 items-center gap-1.5 rounded-md bg-neutral-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-green-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-3">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-800 py-2.5 text-sm text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Open app
          </a>
          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-800 transition-colors"
          >
            Back to editor
          </button>
        </div>
      </div>
    </div>
  );
}
