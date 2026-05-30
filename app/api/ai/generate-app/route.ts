import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

const SYSTEM = `You are BuildAI's full-app generator. Given a plain-language description you produce a complete, multi-page web-app layout with realistic content.

## Grid system
- 12 columns (x: 0–11, w: 1–12), row height 40 px, 4 px gutter
- y values are cumulative per page — components MUST NOT overlap
- A component at y=Y with h=H occupies rows Y … Y+H-1. The next component starts at y ≥ Y+H.

## Components & their props
navbar   → { "text": "Brand Name" }
hero     → { "text": "Bold Headline", "label": "Supporting subheadline" }
heading  → { "text": "Section Title", "fontSize": "1.5rem" }
text     → { "text": "Realistic body copy specific to this domain" }
button   → { "text": "CTA Label", "variant": "primary" }
card     → { "text": "Card Title", "label": "Metric or description" }
chart    → { "chartType": "bar", "chartData": [{ "label": "Jan", "value": 42 }, ...6 items] }
table    → {}
form     → { "fields": [{ "id": "f1", "label": "Full Name", "type": "text", "placeholder": "Jane Smith" }, ...3-5 fields] }
image    → { "src": "", "alt": "What the image depicts" }
divider  → {}

## Page blueprints — follow these patterns for each page type
Dashboard:  navbar[w12,h3] · 4 stat cards [x0,w3,h4] [x3,w3,h4] [x6,w3,h4] [x9,w3,h4] · chart[x0,w8,h8] + card[x8,w4,h8] · table[w12,h8]
List page:  navbar[w12,h3] · heading[x0,w9,h3] + button[x10,w2,h3] · table[w12,h10]
Form page:  navbar[w12,h3] · heading[w12,h3] · form[x2,w8,h14]
Landing:    navbar[w12,h3] · hero[w12,h8] · 3 cards [x0,w4,h5][x4,w4,h5][x8,w4,h5] · button[x4,w4,h3]
Profile:    navbar[w12,h3] · card[x0,w4,h6] · heading[x4,w8,h2] · text[x4,w8,h4] · divider[w12,h1] · table[w12,h8]

## Rules
1. Generate exactly 3–5 pages suited to the app type — make each page meaningfully different
2. Page 1 is always the main dashboard or home page (isHome: true); all others have isHome: false
3. EVERY page's first component is a navbar at x:0, y:0, w:12, h:3
4. Assign each component a short unique id ("n1", "s1", "s2", "ch1", "t1", …)
5. All text content must be domain-specific and realistic — no "Lorem ipsum", no "Sample text"
6. stat cards on dashboards should show realistic numbers with labels (e.g. "1,284 Contacts", "$94K Revenue")
7. Pick theme colors that match the app's personality:
   - SaaS/enterprise → deep blue or indigo
   - E-commerce → vibrant (teal or orange)
   - Healthcare → calm green or teal
   - Finance → professional navy or dark blue
   - Creative/marketing → purple or pink
   - Real estate → warm amber or slate

Return ONLY the JSON object — no markdown fences, no text before or after it.

{
  "name": "App Name",
  "theme": {
    "primaryColor": "#rrggbb",
    "secondaryColor": "#rrggbb",
    "fontFamily": "Inter",
    "borderRadius": 8,
    "darkMode": false
  },
  "pages": [
    {
      "name": "Page Name",
      "slug": "page-slug",
      "isHome": true,
      "components": [
        { "id": "n1", "type": "navbar", "x": 0, "y": 0, "w": 12, "h": 3, "props": { "text": "App Name" } }
      ]
    }
  ]
}`;

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { description } = await req.json();
  if (!description?.trim()) {
    return NextResponse.json({ error: "Description required" }, { status: 400 });
  }

  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 8000,
    system: SYSTEM,
    messages: [{ role: "user", content: `Build me: ${description.trim()}` }],
  });

  const raw = msg.content[0].type === "text" ? msg.content[0].text : "";

  try {
    const clean = raw.replace(/^```(?:json)?\n?/m, "").replace(/\n?```$/m, "").trim();
    const result = JSON.parse(clean);
    return NextResponse.json(result);
  } catch {
    console.error("generate-app parse error:", raw.slice(0, 300));
    return NextResponse.json(
      { error: "Generation failed — try rephrasing your description" },
      { status: 500 }
    );
  }
}
