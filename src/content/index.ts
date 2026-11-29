import { opening } from './opening'
import { mcp } from './mcp'
import { generative } from './generative'
import { a2ui } from './a2ui'
import { reactSlides } from './react'
import { decision, references } from './decision'
import type { Chapter } from './types'

const chapters: { id: Chapter; label: string; icon: string }[] = [
  { id: 'start', label: '报告导读', icon: 'layout-grid' },
  { id: 'mcp', label: 'MCP Apps', icon: 'box' },
  { id: 'gen', label: 'Generative UI', icon: 'sparkles' },
  { id: 'a2ui', label: 'A2UI 协议', icon: 'layers' },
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
