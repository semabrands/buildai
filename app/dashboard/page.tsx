"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Layers, Clock, LayoutTemplate } from "lucide-react";
import { TemplateGallery } from "@/components/dashboard/TemplateGallery";

interface ProjectRow {
  id: string;
  name: string;
  description: string;
  updated_at: string;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/projects");
        if (res.status === 401) { router.push("/auth/login"); return; }
        if (res.ok) setProjects(await res.json());
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [router]);

  async function createProject() {
    setIsCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "My New App" }),
      });
      if (res.status === 401) { router.push("/auth/login"); return; }
      if (res.ok) {
        const project = await res.json();
        router.push(`/builder/${project.id}`);
      }
    } finally {
      setIsCreating(false);
    }
  }

  function handleTemplateCreated(projectId: string) {
    router.push(`/builder/${projectId}`);
  }

  return (
    <>
      <div className="min-h-screen bg-neutral-950 p-8">
        <div className="mx-auto max-w-5xl">

          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">My Apps</h1>
              <p className="text-sm text-neutral-500">
                {isLoading ? "Loading…" : `${projects.length} project${projects.length !== 1 ? "s" : ""}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowGallery(true)}
                className="flex items-center gap-2 rounded-xl border border-neutral-800 px-4 py-2.5 text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
              >
                <LayoutTemplate className="h-4 w-4" />
                Templates
              </button>
              <button
                onClick={createProject}
                disabled={isCreating}
                className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 transition-colors disabled:opacity-60"
              >
                <PlusCircle className="h-4 w-4" />
                {isCreating ? "Creating…" : "New app"}
              </button>
            </div>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="flex justify-center py-24">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-brand-400" />
            </div>
          ) : projects.length === 0 ? (
            /* Empty state — prompt templates */
            <div className="flex flex-col items-center justify-center gap-6 py-20 text-center">
              <Layers className="h-10 w-10 text-neutral-700" />
              <div>
                <p className="text-neutral-400 font-medium">No apps yet</p>
                <p className="text-sm text-neutral-600 mt-1">Start from scratch or pick a ready-made template</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowGallery(true)}
                  className="flex items-center gap-2 rounded-xl border border-neutral-800 px-5 py-2.5 text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
                >
                  <LayoutTemplate className="h-4 w-4" />
                  Browse templates
                </button>
                <button
                  onClick={createProject}
                  disabled={isCreating}
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60 transition-colors"
                >
                  {isCreating ? "Creating…" : "Blank project"}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {projects.map(p => (
                <button
                  key={p.id}
                  onClick={() => router.push(`/builder/${p.id}`)}
                  className="rounded-xl border border-neutral-800 bg-neutral-900 p-5 text-left hover:border-brand-600/50 transition-colors"
                >
                  <Layers className="h-5 w-5 text-brand-400 mb-3" />
                  <p className="font-medium text-white">{p.name}</p>
                  {p.description && (
                    <p className="mt-1 text-xs text-neutral-500 line-clamp-2">{p.description}</p>
                  )}
                  <div className="mt-3 flex items-center gap-1 text-xs text-neutral-600">
                    <Clock className="h-3 w-3" />
                    {timeAgo(p.updated_at)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {showGallery && (
        <TemplateGallery
          onClose={() => setShowGallery(false)}
          onCreated={handleTemplateCreated}
        />
      )}
    </>
  );
}
