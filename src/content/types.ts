export type Point = [title: string, body: string, icon?: string]
export type Chapter = 'start' | 'gen' | 'a2ui' | 'react' | 'decision'
export type Visual =
  | { kind: 'cover' }
  | { kind: 'cards'; items: Point[] }
  | { kind: 'flow'; items: Point[] }
  | { kind: 'code'; label: string; language?: 'json' | 'typescript'; code: string; items: Point[] }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'references'; groups: { title: string; sources: string[] }[] }
  | { kind: 'familiar' | 'lab' | 'retry' | 'selector' | 'a2ui-overview' }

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
