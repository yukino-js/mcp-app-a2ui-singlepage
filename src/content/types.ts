export type Point = [title: string, body: string, icon?: string]
export type Chapter = 'start' | 'gen' | 'mcp' | 'a2ui' | 'react' | 'decision' | 'sources'
export type Visual =
  | { kind: 'cover' }
  | { kind: 'cards'; items: Point[] }
  | { kind: 'flow'; items: Point[] }
  | { kind: 'code'; label: string; language?: 'json' | 'typescript'; code: string; items: Point[] }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'familiar' | 'lab' | 'retry' | 'selector' }
  | { kind: 'sources'; groups: { label: string; sources: string[] }[] }

export interface Slide {
  id: string
  chapter: Chapter
  title: string
  nav?: string
  summary?: string
  visual: Visual
  notes: string[]
  sources: string[]
}

export type ChapterSlide = Omit<Slide, 'chapter'>
export const chapterSlides = (chapter: Chapter, slides: ChapterSlide[]): Slide[] =>
  slides.map((slide) => ({ ...slide, chapter }))
