import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("projects").select("*").eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const defaultProject = {
    id: uuidv4(), user_id: user.id,
    name: body.name || "My App",
    description: body.description || "",
    // Allow callers (e.g. template gallery) to supply pre-populated data
    data: body.data ?? {
      pages: [{ id: uuidv4(), name: "Home", slug: "home", components: [], variables: [], isHome: true }],
      tables: [],
      theme: { primaryColor: "#534AB7", secondaryColor: "#5DCAA5", fontFamily: "Inter", borderRadius: 8, darkMode: false },
    },
  };

  const { data, error } = await supabase.from("projects").insert(defaultProject).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
