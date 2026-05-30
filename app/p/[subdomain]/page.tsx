import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublishedApp } from "@/components/published/PublishedApp";
import type { Page, Theme } from "@/types";

type Props = { params: { subdomain: string } };

// Fetch via anon client — RLS policy allows reads for published projects
function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

async function fetchProject(subdomain: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("projects")
    .select("name, data")
    .eq("subdomain", subdomain)
    .not("published_at", "is", null)
    .single();

  if (error || !data) return null;
  return data as { name: string; data: { pages: Page[]; theme: Theme; tables: unknown[] } };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await fetchProject(params.subdomain);
  if (!project) return { title: "Not found" };
  return { title: project.name };
}

export default async function PublishedPage({ params }: Props) {
  const project = await fetchProject(params.subdomain);
  if (!project) notFound();

  const { pages = [], theme } = project.data ?? {};

  const defaultTheme: Theme = {
    primaryColor: "#534AB7",
    secondaryColor: "#5DCAA5",
    fontFamily: "Inter",
    borderRadius: 8,
    darkMode: false,
  };

  return (
    <PublishedApp
      name={project.name}
      pages={pages}
      theme={theme ?? defaultTheme}
    />
  );
}
