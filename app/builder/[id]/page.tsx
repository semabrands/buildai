"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useBuilder } from "@/lib/hooks/useBuilder";
import { useAutoSave } from "@/hooks/useAutoSave";
import { BuilderCanvas } from "@/components/builder/Canvas";
import { ComponentPanel } from "@/components/builder/ComponentPanel";
import { PropertiesPanel } from "@/components/builder/PropertiesPanel";
import { BuilderToolbar } from "@/components/builder/Toolbar";
import { AIBar } from "@/components/builder/AIBar";
import { PublishModal } from "@/components/builder/PublishModal";
import type { Project } from "@/types";

const DEFAULT_THEME = {
  primaryColor: "#534AB7",
  secondaryColor: "#5DCAA5",
  fontFamily: "Inter",
  borderRadius: 8,
  darkMode: false,
};

function dbRowToProject(row: Record<string, unknown>): Project {
  const d = (row.data as Record<string, unknown>) ?? {};
  return {
    id: row.id as string,
    name: row.name as string,
    description: (row.description as string) ?? "",
    userId: row.user_id as string,
    pages: (d.pages as Project["pages"]) ?? [],
    tables: (d.tables as Project["tables"]) ?? [],
    theme: (d.theme as Project["theme"]) ?? DEFAULT_THEME,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    publishedAt: row.published_at as string | undefined,
    subdomain: row.subdomain as string | undefined,
  };
}

function BuilderContent({ projectId }: { projectId: string }) {
  const { project, setProject, isPreviewMode, setPreviewMode } = useBuilder();
  const { save, saveStatus } = useAutoSave(projectId);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(
    project?.subdomain ? `${window.location.origin}/p/${project.subdomain}` : null
  );
  const [showPublishModal, setShowPublishModal] = useState(false);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const inInput = document.activeElement?.tagName === "INPUT" ||
                      document.activeElement?.tagName === "TEXTAREA" ||
                      document.activeElement?.tagName === "SELECT";

      // ⌘S — save
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        save();
        return;
      }
      // Escape — exit preview
      if (e.key === "Escape" && isPreviewMode) {
        setPreviewMode(false);
        return;
      }
      // ⌘⇧P — toggle preview (when not in an input)
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "p" && !inInput) {
        e.preventDefault();
        setPreviewMode(!isPreviewMode);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [save, isPreviewMode, setPreviewMode]);

  async function handlePublish() {
    setIsPublishing(true);
    try {
      // Flush current canvas state first
      await save();

      const res = await fetch(`/api/projects/${projectId}/publish`, {
        method: "POST",
      });

      if (!res.ok) return;

      const row = await res.json();
      const url = `${window.location.origin}/p/${row.subdomain}`;

      // Sync subdomain into store
      if (project) {
        setProject({ ...project, subdomain: row.subdomain, publishedAt: row.published_at });
      }

      setPublishedUrl(url);
      setShowPublishModal(true);
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <>
      <div className="flex h-screen flex-col overflow-hidden bg-neutral-950 text-white">
        <BuilderToolbar
          saveStatus={saveStatus}
          onSave={save}
          onPublish={handlePublish}
          isPublishing={isPublishing}
          publishedUrl={publishedUrl}
          onShowPublishModal={() => setShowPublishModal(true)}
        />
        <div className="flex flex-1 overflow-hidden">
          {!isPreviewMode && <ComponentPanel />}
          <div className="flex flex-1 flex-col overflow-hidden">
            <BuilderCanvas />
            {!isPreviewMode && <AIBar />}
          </div>
          {!isPreviewMode && <PropertiesPanel />}
        </div>
      </div>

      {showPublishModal && publishedUrl && (
        <PublishModal url={publishedUrl} onClose={() => setShowPublishModal(false)} />
      )}
    </>
  );
}

export default function BuilderPage({ params }: { params: { id: string } }) {
  const { setProject, project } = useBuilder();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProject() {
      try {
        const res = await fetch(`/api/projects/${params.id}`);
        if (res.status === 401) { router.push("/auth/login"); return; }
        if (!res.ok) { setError("Project not found"); setIsLoading(false); return; }
        setProject(dbRowToProject(await res.json()));
      } catch {
        setError("Failed to load project");
      } finally {
        setIsLoading(false);
      }
    }
    loadProject();
  }, [params.id, setProject, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-brand-400" />
          <p className="text-sm text-neutral-500">Loading project…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-950">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-white">{error}</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="rounded-md bg-brand-600 px-4 py-2 text-sm text-white hover:bg-brand-800"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!project) return null;

  return <BuilderContent projectId={params.id} />;
}
