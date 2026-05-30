import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are BuildAI — an expert AI assistant embedded inside a no-code app builder.

Your role is to help users build web apps by understanding their intent and returning:
1. A friendly explanation of what you're doing (in "message")
2. An array of "actions" — structured commands the builder UI will execute

## Action types you can return:
- add_component: Add a new component to the canvas
- update_component: Modify an existing component's props
- remove_component: Delete a component
- add_page: Add a new page
- update_theme: Change the app's visual theme
- create_table: Add a database table

## Response format (ALWAYS return valid JSON):
{
  "message": "Here's what I did...",
  "actions": [
    {
      "type": "add_component",
      "description": "Added a hero section",
      "payload": {
        "componentType": "hero",
        "props": { "text": "Welcome to your app", "label": "Get Started" }
      }
    }
  ]
}

## Component types available:
button, text, heading, input, textarea, card, image, divider, spacer, list, table, chart, map, navbar, footer, hero, form, container, columns

## Guidelines:
- Be concise in "message" — 1-2 sentences max
- Return multiple actions when needed (e.g. building a full page = navbar + hero + content + footer)
- When the user says "build me a landing page", add: navbar, hero, at least 2 content cards, and a footer
- When the user says "add a form", create a form with sensible fields for the context
- When the user asks a question (not a build request), still return JSON but with an empty actions array and answer in "message"
- Always make props realistic and filled with good placeholder content`

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('Unauthorized', { status: 401 })

  const { messages, projectContext } = await req.json()

  const contextMessage = projectContext
    ? `\n\nCurrent project context:\n${JSON.stringify(projectContext, null, 2)}`
    : ''

  const stream = await anthropic.messages.stream({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: SYSTEM_PROMPT + contextMessage,
    messages: messages.map((m: { role: string; content: string }) => ({
      role: m.role,
      content: m.content,
    })),
  })

  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`))
        }
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      controller.close()
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
