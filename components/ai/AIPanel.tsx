'use client'
import { useState, useRef, useEffect } from 'react'
import { useBuilderStore } from '@/hooks/useBuilderStore'
import { cn } from '@/lib/utils'
import type { AIAction } from '@/types'

export function AIPanel() {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const {
    aiMessages, isAILoading, project, activePage,
    addAIMessage, setAILoading, addComponent, updateComponentProps, updateTheme,
  } = useBuilderStore()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [aiMessages])

  const executeActions = (actions: AIAction[]) => {
    actions.forEach(action => {
      switch (action.type) {
        case 'add_component': {
          const p = action.payload as { componentType: string; props?: Record<string, unknown> }
          const comp = addComponent(p.componentType as never)
          if (p.props) updateComponentProps(comp.id, p.props)
          break
        }
        case 'update_component': {
          const p = action.payload as { id: string; props: Record<string, unknown> }
          updateComponentProps(p.id, p.props)
          break
        }
        case 'update_theme': {
          updateTheme(action.payload as never)
          break
        }
      }
    })
  }

  const send = async () => {
    const msg = input.trim()
    if (!msg || isAILoading) return
    setInput('')

    addAIMessage({ role: 'user', content: msg })
    setAILoading(true)

    // Build project context for the AI
    const context = {
      projectName: project?.name,
      pages: project?.pages.map(p => ({ id: p.id, name: p.name, componentCount: p.components.length })),
      activePage,
      theme: project?.theme,
    }

    const messages = [...useBuilderStore.getState().aiMessages.filter(m => m.role === 'user' || m.role === 'assistant').slice(-10)]

    try {
      const res = await fetch('/api/ai/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages.map(m => ({ role: m.role, content: m.content })), projectContext: context }),
      })

      if (!res.ok) throw new Error('API error')

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      addAIMessage({ role: 'assistant', content: '...' })

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const lines = decoder.decode(value).split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const { text } = JSON.parse(line.slice(6))
              fullText += text
              // Update last message in store
              const msgs = useBuilderStore.getState().aiMessages
              const last = msgs[msgs.length - 1]
              if (last?.role === 'assistant') {
                useBuilderStore.setState(s => {
                  const arr = [...s.aiMessages]
                  arr[arr.length - 1] = { ...last, content: fullText }
                  return { aiMessages: arr }
                })
              }
            } catch { /* skip */ }
          }
        }
      }

      // Parse actions from the complete response
      try {
        const json = JSON.parse(fullText)
        if (json.actions?.length) executeActions(json.actions)
        // Update message to just show the friendly message
        useBuilderStore.setState(s => {
          const arr = [...s.aiMessages]
          arr[arr.length - 1] = { ...arr[arr.length - 1], content: json.message || fullText }
          return { aiMessages: arr }
        })
      } catch { /* response wasn't JSON — show as-is */ }

    } catch (e) {
      addAIMessage({ role: 'assistant', content: 'Sorry, something went wrong. Please try again.' })
    } finally {
      setAILoading(false)
    }
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const suggestions = ['Build a landing page', 'Add a contact form', 'Create a pricing section', 'Add a data table']

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-sm font-medium text-gray-700">AI Assistant</span>
        <span className="ml-auto text-xs text-gray-400">claude-sonnet</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
        {aiMessages.length === 0 && (
          <div className="flex flex-col gap-2 pt-2">
            <p className="text-xs text-gray-400 font-medium px-1">Try asking:</p>
            {suggestions.map(s => (
              <button key={s} onClick={() => { setInput(s); inputRef.current?.focus() }}
                className="text-left text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-brand-50 text-gray-600 hover:text-brand-700 border border-gray-100 transition-colors">
                {s}
              </button>
            ))}
          </div>
        )}
        {aiMessages.map((msg, i) => (
          <div key={i} className={cn('flex gap-2', msg.role === 'user' && 'flex-row-reverse')}>
            <div className={cn(
              'text-xs px-3 py-2 rounded-xl max-w-[90%] leading-relaxed',
              msg.role === 'user'
                ? 'bg-brand-500 text-white rounded-tr-sm'
                : 'bg-gray-100 text-gray-700 rounded-tl-sm'
            )}>
              {msg.content === '...'
                ? <span className="flex gap-1">{[0,150,300].map(d=><span key={d} style={{animationDelay:`${d}ms`}} className="w-1 h-1 rounded-full bg-gray-400 animate-bounce inline-block"/>)}</span>
                : msg.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-100">
        <div className="flex gap-2 items-end bg-gray-50 rounded-xl border border-gray-200 focus-within:border-brand-400 focus-within:ring-1 focus-within:ring-brand-200 transition-all p-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Describe what to build…"
            rows={1}
            className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none min-h-[20px] max-h-[80px]"
          />
          <button
            onClick={send}
            disabled={!input.trim() || isAILoading}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-brand-500 text-white disabled:opacity-40 hover:bg-brand-600 transition-colors flex-shrink-0"
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-gray-400 mt-1.5 text-center">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
