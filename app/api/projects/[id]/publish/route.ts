import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { nanoid } from "nanoid";

type Params = { params: { id: string } };

function toSlug(name: string) {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "app"
  );
}

export async function POST(_: Request, { params }: Params) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Fetch current project to reuse existing subdomain if already published
  const { data: existing, error: fetchError } = await supabase
    .from("projects")
    .select("name, subdomain, data")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (fetchError) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const subdomain =
    (existing.subdomain as string | null) ??
    `${toSlug(existing.name)}-${nanoid(6)}`;

  const { data, error } = await supabase
    .from("projects")
    .update({
      subdomain,
      published_at: new Date().toISOString(),
    })
    .eq("id", params.id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
