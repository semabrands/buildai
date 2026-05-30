'use client'
import type { CanvasComponent, Theme } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  component: CanvasComponent
  theme: Theme
  isSelected: boolean
  isPreview: boolean
  onClick: () => void
}

export function ComponentRenderer({ component, theme, isSelected, isPreview, onClick }: Props) {
  const { type, props } = component

  const wrapperClass = cn(
    'relative w-full h-full overflow-hidden',
    !isPreview && 'cursor-pointer',
    !isPreview && isSelected && 'ring-2 ring-brand-500 ring-offset-1',
    !isPreview && !isSelected && 'hover:ring-1 hover:ring-brand-300',
  )

  const rendered = renderComponent(type, props, theme)

  return (
    <div className={wrapperClass} onClick={isPreview ? undefined : onClick}>
      {rendered}
      {!isPreview && isSelected && (
        <div className="absolute top-0 left-0 bg-brand-500 text-white text-[10px] px-1.5 py-0.5 rounded-br-md font-medium z-10">
          {type}
        </div>
      )}
    </div>
  )
}

function renderComponent(type: string, props: Record<string, unknown>, theme: Theme) {
  const p = props as Record<string, string>

  switch (type) {
    case 'heading':
      return (
        <h1 style={{ fontSize: p.fontSize || '2rem', fontWeight: p.fontWeight || '600', color: p.textColor || theme.textColor, textAlign: (p.textAlign as 'left') || 'left' }}
          className="w-full">
          {p.text || 'Heading'}
        </h1>
      )

    case 'text':
      return (
        <p style={{ fontSize: p.fontSize || '1rem', color: p.textColor || theme.textColor }} className="w-full leading-relaxed">
          {p.text || 'Text content'}
        </p>
      )

    case 'button':
      const btnStyles: Record<string, string> = {
        primary:   `bg-[${theme.primaryColor}] text-white`,
        secondary: `bg-[${theme.secondaryColor}] text-gray-800`,
        outline:   `border-2 border-[${theme.primaryColor}] text-[${theme.primaryColor}] bg-transparent`,
        ghost:     `text-[${theme.primaryColor}] bg-transparent`,
        danger:    'bg-red-500 text-white',
      }
      const sizeClass = { sm: 'px-3 py-1.5 text-sm', md: 'px-5 py-2.5 text-base', lg: 'px-8 py-3.5 text-lg' }[p.size || 'md'] || 'px-5 py-2.5'
      return (
        <button style={{ borderRadius: theme.borderRadius, backgroundColor: p.variant === 'primary' ? theme.primaryColor : undefined }}
          className={cn('font-medium transition-all hover:opacity-90 active:scale-95', sizeClass,
            p.variant !== 'primary' && btnStyles[p.variant || 'primary'])}>
          {p.text || 'Button'}
        </button>
      )

    case 'input':
      return (
        <div className="w-full">
          {p.label && <label className="block text-sm font-medium mb-1.5" style={{ color: theme.textColor }}>{p.label}</label>}
          <input type="text" placeholder={p.placeholder || 'Enter value...'}
            style={{ borderRadius: theme.borderRadius }}
            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white text-gray-800"
            readOnly />
        </div>
      )

    case 'textarea':
      return (
        <div className="w-full">
          {p.label && <label className="block text-sm font-medium mb-1.5" style={{ color: theme.textColor }}>{p.label}</label>}
          <textarea placeholder={p.placeholder || 'Enter text...'}
            style={{ borderRadius: theme.borderRadius }}
            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white text-gray-800 resize-none h-full"
            readOnly />
        </div>
      )

    case 'card':
      return (
        <div style={{ borderRadius: theme.borderRadius, backgroundColor: p.backgroundColor || '#f9fafb', borderColor: '#e5e7eb' }}
          className="w-full h-full p-4 border flex flex-col gap-2">
          <h3 className="font-semibold text-gray-800">{p.text || 'Card title'}</h3>
          <p className="text-gray-500 text-sm flex-1">{p.label || 'Card content goes here'}</p>
        </div>
      )

    case 'image':
      return (
        <div className="w-full h-full bg-gray-100 flex items-center justify-center" style={{ borderRadius: theme.borderRadius }}>
          {p.src && p.src !== '/placeholder.png'
            ? <img src={p.src} alt={p.alt || ''} className="w-full h-full" style={{ objectFit: (p.objectFit as 'cover') || 'cover' }} />
            : <div className="flex flex-col items-center gap-2 text-gray-400">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <span className="text-xs">Image</span>
              </div>
          }
        </div>
      )

    case 'divider':
      return <hr className="w-full border-gray-200" />

    case 'spacer':
      return <div className="w-full h-full" />

    case 'navbar':
      return (
        <nav style={{ backgroundColor: p.backgroundColor || theme.primaryColor, borderRadius: theme.borderRadius }}
          className="w-full h-full flex items-center justify-between px-6 text-white">
          <span className="font-bold text-lg">{p.text || 'My App'}</span>
          <div className="flex gap-6 text-sm opacity-90">
            <span>Home</span><span>About</span><span>Contact</span>
          </div>
        </nav>
      )

    case 'hero':
      return (
        <div style={{ backgroundColor: p.backgroundColor || theme.secondaryColor, borderRadius: theme.borderRadius }}
          className="w-full h-full flex flex-col items-center justify-center text-center p-8 gap-4">
          <h1 style={{ color: theme.textColor }} className="text-4xl font-bold">{p.text || 'Welcome to my app'}</h1>
          <p className="text-gray-500 max-w-md">{p.label || 'Build something amazing today'}</p>
          <button style={{ backgroundColor: theme.primaryColor, borderRadius: theme.borderRadius }}
            className="px-6 py-3 text-white font-medium hover:opacity-90">
            Get Started
          </button>
        </div>
      )

    case 'footer':
      return (
        <footer style={{ backgroundColor: p.backgroundColor || '#111827' }}
          className="w-full h-full flex items-center justify-between px-6 text-gray-400 text-sm">
          <span>© 2025 {p.text || 'My App'}</span>
          <div className="flex gap-4"><span>Privacy</span><span>Terms</span></div>
        </footer>
      )

    case 'chart':
      const data = (props.chartData as Array<{label:string;value:number}>) || []
      const max = Math.max(...data.map(d => d.value), 1)
      return (
        <div className="w-full h-full flex flex-col gap-2 p-2">
          <div className="flex items-end gap-2 flex-1">
            {data.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1 flex-1">
                <span className="text-xs text-gray-500">{d.value}</span>
                <div style={{ height: `${(d.value / max) * 100}%`, backgroundColor: theme.primaryColor, borderRadius: '4px 4px 0 0' }}
                  className="w-full min-h-[4px]" />
                <span className="text-xs text-gray-400">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      )

    case 'form':
      const fields = (props.fields as Array<{id:string;label:string;type:string;placeholder?:string}>) || []
      return (
        <div className="w-full h-full flex flex-col gap-3 p-2">
          {fields.map(f => (
            <div key={f.id}>
              <label className="block text-sm font-medium mb-1 text-gray-700">{f.label}</label>
              <input type={f.type} placeholder={f.placeholder} readOnly
                style={{ borderRadius: theme.borderRadius }}
                className="w-full px-3 py-2 border border-gray-300 bg-white text-sm" />
            </div>
          ))}
          <button style={{ backgroundColor: theme.primaryColor, borderRadius: theme.borderRadius }}
            className="w-full py-2.5 text-white font-medium text-sm mt-1">
            Submit
          </button>
        </div>
      )

    case 'table':
      return (
        <div className="w-full h-full overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Name','Email','Status','Date'].map(h=><th key={h} className="px-3 py-2 text-left font-medium text-gray-600 border-b">{h}</th>)}</tr>
            </thead>
            <tbody>
              {[['John Doe','john@example.com','Active','Jan 1'],['Jane Smith','jane@example.com','Pending','Jan 2']].map((row,i)=>(
                <tr key={i} className="border-b hover:bg-gray-50">{row.map((cell,j)=><td key={j} className="px-3 py-2 text-gray-700">{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )

    default:
      return <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded">{type}</div>
  }
}
