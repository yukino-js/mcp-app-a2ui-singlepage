import type { IconName } from '../components/icons'
import type { SourceId } from './sources'

export type Point = [title: string, body: string, icon?: IconName]
export type Chapter = 'start' | 'gen' | 'a2ui' | 'react' | 'decision'
export type Visual =
  | { kind: 'cover' }
  | { kind: 'cards'; items: Point[] }
  | { kind: 'flow'; items: Point[] }
  | { kind: 'code'; label: string; language?: 'json' | 'typescript'; code: string; items: Point[] }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'references'; groups: { title: string; sources: SourceId[] }[] }
  | { kind: 'familiar' | 'lab' | 'selector' | 'a2ui-overview' }

export interface Slide {
  id: string
  chapter: Chapter
  title: string
  nav?: string
  summary?: string
  visual: Visual
  notes: string[]
  sources: SourceId[]
}

export const chapterSlides = (chapter: Chapter, slides: Omit<Slide, 'chapter'>[]): Slide[] =>
  slides.map((slide) => ({ ...slide, chapter }))
