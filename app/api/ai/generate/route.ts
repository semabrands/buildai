import { NextRequest, NextResponse } from "next/server";
import { generateWithClaude } from "@/lib/claude/generate";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const schema = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })),
  currentPage: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    components: z.array(z.any()),
    variables: z.array(z.any()),
    isHome: z.boolean(),
  }),
});

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const result = await generateWithClaude(parsed.data.messages, parsed.data.currentPage);
  return NextResponse.json(result);
}
