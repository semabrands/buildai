'use client'
import { useCallback } from 'react'
import GridLayout, { Layout } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import { useBuilderStore } from '@/hooks/useBuilderStore'
import { ComponentRenderer } from './ComponentRenderer'
import { DEVICE_WIDTHS } from '@/lib/constants'

const COLS = 12
const ROW_HEIGHT = 40

export function Canvas() {
  const {
    project, activePage, selectedComponentId, deviceMode, isPreviewMode,
    selectComponent, updateLayout, getActivePage,
  } = useBuilderStore()

  const page = getActivePage()
  const theme = project?.theme
  const canvasWidth = DEVICE_WIDTHS[deviceMode]

  const onLayoutChange = useCallback((layouts: Layout[]) => {
    updateLayout(layouts.map(l => ({ i: l.i, x: l.x, y: l.y, w: l.w, h: l.h })))
  }, [updateLayout])

  if (!page || !theme) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        <p>No page selected</p>
      </div>
    )
  }

  const layout = page.components.map(c => ({
    i: c.id,
    x: c.layout.x,
    y: c.layout.y,
    w: c.layout.w,
    h: c.layout.h,
    minW: c.layout.minW ?? 1,
    minH: c.layout.minH ?? 1,
    static: isPreviewMode || c.locked,
  }))

  return (
    <div
      className="flex-1 overflow-auto p-6 flex justify-center"
      style={{ backgroundColor: '#f1f5f9' }}
      onClick={(e) => { if (e.target === e.currentTarget) selectComponent(null) }}
    >
      <div
        className="relative shadow-xl transition-all duration-300"
        style={{
          width: canvasWidth,
          minHeight: 600,
          backgroundColor: theme.backgroundColor,
          fontFamily: theme.fontFamily,
        }}
      >
        {page.components.length === 0 && !isPreviewMode && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gray-300 pointer-events-none">
            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <p className="text-sm font-medium">Drag components here or ask the AI</p>
          </div>
        )}

        <GridLayout
          className="layout"
          layout={layout}
          cols={COLS}
          rowHeight={ROW_HEIGHT}
          width={canvasWidth}
          onLayoutChange={onLayoutChange}
          isDraggable={!isPreviewMode}
          isResizable={!isPreviewMode}
          margin={[0, 0]}
          containerPadding={[0, 0]}
          compactType="vertical"
          preventCollision={false}
          draggableHandle=".drag-handle"
        >
          {page.components.map(component => (
            <div key={component.id} className="group">
              {!isPreviewMode && (
                <div className="drag-handle absolute top-0 left-0 right-0 h-4 cursor-move opacity-0 group-hover:opacity-100 bg-brand-500/10 z-10 transition-opacity" />
              )}
              <ComponentRenderer
                component={component}
                theme={theme}
                isSelected={selectedComponentId === component.id}
                isPreview={isPreviewMode}
                onClick={() => selectComponent(component.id)}
              />
            </div>
          ))}
        </GridLayout>
      </div>
    </div>
  )
}
