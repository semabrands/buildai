"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useBuilder } from "@/lib/hooks/useBuilder";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export function useAutoSave(projectId: string, intervalMs = 30_000) {
  const { project } = useBuilder();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const lastSavedRef = useRef("");
  const savedTimerRef = useRef<NodeJS.Timeout>();

  const save = useCallback(async () => {
    if (!project) return;

    const snapshot = JSON.stringify({
      name: project.name,
      pages: project.pages,
      theme: project.theme,
    });

    if (snapshot === lastSavedRef.current) return;

    setSaveStatus("saving");
    clearTimeout(savedTimerRef.current);

    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: project.name,
          data: {
            pages: project.pages,
            tables: project.tables ?? [],
            theme: project.theme,
          },
        }),
      });

      if (!res.ok) throw new Error("Save failed");

      lastSavedRef.current = snapshot;
      setSaveStatus("saved");
      savedTimerRef.current = setTimeout(() => setSaveStatus("idle"), 2500);
    } catch {
      setSaveStatus("error");
    }
  }, [project, projectId]);

  useEffect(() => {
    const timer = setInterval(save, intervalMs);
    return () => {
      clearInterval(timer);
      clearTimeout(savedTimerRef.current);
    };
  }, [save, intervalMs]);

  return { save, saveStatus };
}
