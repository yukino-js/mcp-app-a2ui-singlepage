import type { IconName } from '../components/icons'
import { a2ui } from './a2ui'
import { decision } from './decision'
import { generative } from './generative'
import { opening } from './opening'
import { reactSlides } from './react'
import type { Chapter } from './types'

const chapters: { id: Chapter; label: string; icon: IconName }[] = [
  { id: 'start', label: '封面', icon: 'layout-grid' },
  { id: 'gen', label: '生成式 UI', icon: 'sparkles' },
  { id: 'a2ui', label: 'A2UI', icon: 'layers' },
  { id: 'react', label: 'React 渲染器', icon: 'workflow' },
  { id: 'decision', label: '场景与选型', icon: 'git-compare-arrows' },
]

export const slides = [...opening, ...generative, ...a2ui, ...reactSlides, ...decision]
export const toc = chapters.map((chapter) => ({
  ...chapter,
  slides: slides.filter((slide) => slide.chapter === chapter.id),
}))

export const indexOfSlide = (id: string) => slides.findIndex((slide) => slide.id === id)
