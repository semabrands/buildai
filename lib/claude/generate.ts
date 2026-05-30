import Anthropic from "@anthropic-ai/sdk";
import type { CanvasComponent, AIMessage, AIGenerationResult, Page } from "@/types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// ─── System prompt that shapes Claude's builder behaviour ────────────────────
function buildSystemPrompt(currentPage: Page): string {
  return `You are the AI engine inside BuildAI, a no-code app builder.
You help users build web apps by adding, editing, and deleting UI components on a canvas.

CURRENT PAGE STATE:
${JSON.stringify(currentPage, null, 2)}

COMPONENT TYPES AVAILABLE:
button, input, text, heading, image, card, table, chart, form, map, navbar, sidebar, hero, grid, divider

GRID SYSTEM:
- The canvas uses a 12-column grid
- Each component has: x (col 0-11), y (row), w (cols wide 1-12), h (rows tall)
- Mobile default row height = 40px

YOUR RESPONSE FORMAT (always valid JSON, no markdown):
{
  "action": "add" | "update" | "delete" | "explain",
  "message": "Short human-readable explanation of what you did",
  "components": [
    {
      "id": "new UUID or existing ID for updates",
      "type": "component type",
      "props": { ...props },
      "x": 0, "y": 0, "w": 12, "h": 2
    }
  ]
}

RULES:
- For "add": always include all required fields and generate a UUID for id
- For "update": only include the fields that change, always include the id
- For "delete": only include the id
- For "explain": no components needed, just a helpful message
- Keep components mobile-first (full width w:12 unless specified otherwise)
- Use sensible defaults for colors and spacing
- If the user asks something unrelated to building, set action to "explain"
`;
}

// ─── Main generation function ─────────────────────────────────────────────────
export async function generateWithClaude(
  messages: AIMessage[],
  currentPage: Page,
): Promise<AIGenerationResult> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    system: buildSystemPrompt(currentPage),
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  });

  const raw = response.content[0].type === "text" ? response.content[0].text : "";

  try {
    // Strip any accidental markdown fences
    const clean = raw.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(clean) as AIGenerationResult;
  } catch {
    return {
      action: "explain",
      message: raw || "I couldn't process that. Try rephrasing your request.",
    };
  }
}

// ─── Streaming version for real-time UI feedback ──────────────────────────────
export async function streamWithClaude(
  messages: AIMessage[],
  currentPage: Page,
  onChunk: (text: string) => void,
): Promise<AIGenerationResult> {
  let fullText = "";

  const stream = anthropic.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    system: buildSystemPrompt(currentPage),
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  });

  for await (const chunk of stream) {
    if (
      chunk.type === "content_block_delta" &&
      chunk.delta.type === "text_delta"
    ) {
      fullText += chunk.delta.text;
      onChunk(chunk.delta.text);
    }
  }

  try {
    const clean = fullText.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(clean) as AIGenerationResult;
  } catch {
    return { action: "explain", message: fullText };
  }
}
