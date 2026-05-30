import type { DeviceMode } from '@/types'

export const DEVICE_WIDTHS: Record<DeviceMode, number> = {
  mobile:  375,
  tablet:  768,
  desktop: 1280,
}

export const COMPONENT_CATEGORIES = [
  {
    name: 'Layout',
    items: ['navbar', 'hero', 'footer', 'container', 'columns', 'divider', 'spacer'] as const,
  },
  {
    name: 'Content',
    items: ['heading', 'text', 'image', 'card', 'list'] as const,
  },
  {
    name: 'Forms',
    items: ['form', 'input', 'textarea', 'button'] as const,
  },
  {
    name: 'Data',
    items: ['table', 'chart', 'map'] as const,
  },
]

export const COMPONENT_ICONS: Record<string, string> = {
  navbar:    '🔲',
  hero:      '🌟',
  footer:    '⬛',
  container: '📦',
  columns:   '⬜',
  divider:   '➖',
  spacer:    '↕️',
  heading:   'H',
  text:      'T',
  image:     '🖼',
  card:      '🃏',
  list:      '📋',
  form:      '📝',
  input:     '⬜',
  textarea:  '📄',
  button:    '🔘',
  table:     '🗂',
  chart:     '📊',
  map:       '🗺',
}
