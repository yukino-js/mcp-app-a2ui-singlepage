import { opening } from './opening'
import { generative } from './generative'
import { mcp } from './mcp'
import { a2ui } from './a2ui'
import { reactSlides } from './react'
import { decision, references } from './decision'
import type { Chapter } from './types'

const chapters: { id: Chapter; label: string; icon: string }[] = [
  { id: 'start', label: '封面', icon: 'layout-grid' },
  { id: 'mcp', label: 'MCP Apps', icon: 'box' },
  { id: 'gen', label: '生成式 UI', icon: 'sparkles' },
  { id: 'a2ui', label: 'A2UI 入门', icon: 'layers' },
  { id: 'react', label: 'React 渲染器', icon: 'workflow' },
  { id: 'decision', label: '场景与选型', icon: 'git-compare-arrows' },
  { id: 'sources', label: '参考资料', icon: 'book-open' },
]

export const slides = [
  ...opening,
  ...mcp,
  ...generative,
  ...a2ui,
  ...reactSlides,
  ...decision,
  ...references,
]
export const toc = chapters.map((chapter) => ({
  ...chapter,
  slides: slides.filter((slide) => slide.chapter === chapter.id),
}))

const movedSlides: Record<string, string> = {
  'mcp-registration': 'mcp-architecture',
  'mcp-lifecycle': 'mcp-architecture',
  'mcp-view-sdk': 'mcp-architecture',
  'mcp-data': 'mcp-architecture',
  'mcp-host-routing': 'mcp-architecture',
  'mcp-sandbox': 'mcp-scenarios',
  'mcp-version': 'mcp-scenarios',
  'mcp-open-issues': 'mcp-scenarios',
  'gen-study': 'generative-ui',
  'gen-output-shapes': 'generative-ui',
  'two-contracts': 'technical-selection',
  'a2ui-example': 'react-lab',
  'a2ui-catalog': 'react-catalog',
  'a2ui-action-wire': 'a2ui-events',
  'a2ui-inference': 'a2ui-validation',
  'a2ui-version': 'a2ui-messages',
  'react-resolution': 'react-entry',
  'react-binder': 'react-signals',
  'react-gaps': 'react-catalog',
  comparison: 'technical-selection',
  composition: 'technical-selection',
  evaluation: 'a2ui-boundaries',
}

export function indexOfSlide(id: string) {
  const target = movedSlides[id] ?? id
  return slides.findIndex((slide) => slide.id === target)
}
