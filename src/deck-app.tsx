import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactElement,
} from 'react'
import { animate } from 'motion'
import { Icon, type IconName } from './components/icons'
import { SlideView, SourceLink } from './components/slide-view'
import { Button } from './components/ui/button'
import { Item } from './components/ui/item'
import { Progress } from './components/ui/progress'
import { ScrollArea } from './components/ui/scroll-area'
import { Separator } from './components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './components/ui/sheet'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './components/ui/tooltip'
import { indexOfSlide, slides, toc } from './content'
import { brandIcons } from './lib/favicon'

type Theme = 'light' | 'dark'
type Panel = 'outline' | 'notes'
type SlideLinkHandler = (id: string, event: MouseEvent<HTMLAnchorElement>) => void

const formatPage = (page: number) => String(page).padStart(2, '0')
const storageKey = 'generative-ui-deck-theme'

function initialTheme(): Theme {
  try {
    return localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function pageFromLocation() {
  return Math.max(0, indexOfSlide(location.hash.slice(1)))
}

function Hint({ label, children }: { label: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side="bottom" sideOffset={7}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

function ToolbarButton({
  symbol,
  label,
  onClick,
  text = false,
  panel = false,
  className = '',
  shortcut,
}: {
  symbol: IconName
  label: string
  onClick: () => void
  text?: boolean
  panel?: boolean
  className?: string
  shortcut?: string
}) {
  const button = (
    <Button
      variant="ghost"
      size={text ? 'default' : 'icon'}
      className={`toolbar-button ${text ? 'toolbar-text' : ''} ${className}`}
      aria-label={label}
      aria-keyshortcuts={shortcut}
      onClick={onClick}
    >
      <Icon name={symbol} size={18} />
      {text && <span>{label}</span>}
    </Button>
  )
  return (
    <Hint label={shortcut ? `${label}（${shortcut}）` : label}>
      {panel ? <SheetTrigger render={button} /> : button}
    </Hint>
  )
}

function Outline({
  page,
  expanded = false,
  onNavigate,
}: {
  page: number
  expanded?: boolean
  onNavigate: SlideLinkHandler
}) {
  const active = slides[page]
  return (
    <nav className="deck-outline" aria-label="章节目录">
      {toc.map((chapter) => {
        const selected = chapter.id === active.chapter
        const first = chapter.slides[0]
        return (
          <section key={chapter.id} className={selected ? 'outline-group is-current' : 'outline-group'}>
            <Item
              className="chapter-link"
              aria-current={chapter.slides.length === 1 && selected ? 'page' : undefined}
              render={<a href={`#${first.id}`} onClick={(event) => onNavigate(first.id, event)} />}
            >
              <Icon name={chapter.icon} size={17} />
              <span>{chapter.label}</span>
            </Item>
            {chapter.slides.length > 1 && (selected || expanded) && (
              <div className="outline-slides">
                {chapter.slides.map((slide) => (
                  <Item
                    key={slide.id}
                    className="outline-slide"
                    render={<a href={`#${slide.id}`} onClick={(event) => onNavigate(slide.id, event)} />}
                    aria-current={slide.id === active.id ? 'page' : undefined}
                  >
                    {slide.nav ?? slide.title}
                  </Item>
                ))}
              </div>
            )}
          </section>
        )
      })}
    </nav>
  )
}

export function DeckApp() {
  const [page, setPage] = useState(pageFromLocation)
  const [theme, setTheme] = useState(initialTheme)
  const [presenting, setPresenting] = useState(false)
  const [panel, setPanel] = useState<Panel>('outline')
  const [panelOpen, setPanelOpen] = useState(false)
  const pageRef = useRef(page)
  const stage = useRef<HTMLDivElement>(null)
  const notesStage = useRef<HTMLDivElement>(null)
  const sidebar = useRef<HTMLElement>(null)
  const direction = useRef(1)
  const focusTitle = useRef(false)
  const panelNavigate = useRef(false)
  const slide = slides[page]
  const chapter = toc.find(({ id }) => id === slide.chapter)!
  const light = theme === 'light'

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        getComputedStyle(document.documentElement).getPropertyValue('--shell').trim(),
      )
  }, [theme])

  function toggleTheme() {
    const next = light ? 'dark' : 'light'
    setTheme(next)
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      /* Standalone documents may lack storage access. */
    }
  }

  const go = useCallback((next: number, { push = true, focus = true } = {}) => {
    const previous = pageRef.current
    if (next < 0 || next >= slides.length || next === previous) return
    direction.current = next > previous ? 1 : -1
    focusTitle.current = focus
    pageRef.current = next
    setPage(next)
    if (push && location.hash !== '#' + slides[next].id) location.hash = slides[next].id
  }, [])

  useEffect(() => {
    const onHash = () => go(pageFromLocation(), { push: false })
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [go])

  useLayoutEffect(() => {
    if (!stage.current) return
    stage.current.scrollTop = 0
    if (notesStage.current) notesStage.current.scrollTop = 0
    sidebar.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
    const article = stage.current.querySelector('.slide')
    if (!article) return
    if (focusTitle.current) {
      if (!panelNavigate.current) article.querySelector('h1')?.focus({ preventScroll: true })
      focusTitle.current = false
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const transition = animate(
      article,
      { opacity: [0.3, 1], x: [direction.current * 16, 0] },
      { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
    )
    return () => transition.stop()
  }, [page])

  const toggleFullscreen = useCallback(async () => {
    if (presenting) {
      setPresenting(false)
      if (document.fullscreenElement) await document.exitFullscreen()
    } else {
      setPresenting(true)
      try {
        await document.documentElement.requestFullscreen?.()
      } catch {
        // The presentation layout is also usable without the browser fullscreen API.
      }
    }
  }, [presenting])

  useEffect(() => {
    const onFullscreen = () => setPresenting(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => document.removeEventListener('fullscreenchange', onFullscreen)
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return
      if (event.key === 'Escape' && presenting && !panelOpen) {
        event.preventDefault()
        void toggleFullscreen()
        return
      }
      const target = event.target
      if (
        target instanceof Element &&
        (target.closest(
          'input, textarea, select, [role="textbox"], [role="tablist"], [role="toolbar"], [data-slot="toggle-group"], .code-scroll, .table-scroll, .lab-event',
        ) ||
          (target instanceof HTMLElement && target.isContentEditable))
      )
        return

      if (event.key.toLowerCase() === 'n' && (!panelOpen || panel === 'notes')) {
        event.preventDefault()
        if (!event.repeat) {
          setPanel('notes')
          setPanelOpen(!panelOpen)
        }
        return
      }
      if (panelOpen) return

      const current = pageRef.current
      if (
        event.key === 'ArrowRight' ||
        event.key === 'PageDown' ||
        (event.key === ' ' && !(target instanceof Element && target.closest('button, a')))
      ) {
        event.preventDefault()
        go(current + 1)
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault()
        go(current - 1)
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        go(event.key === 'Home' ? 0 : slides.length - 1)
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault()
        void toggleFullscreen()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, panel, panelOpen, presenting, toggleFullscreen])

  function followSlide(id: string, event: MouseEvent<HTMLAnchorElement>, inSheet = false) {
    if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    if (inSheet) {
      panelNavigate.current = true
      setPanelOpen(false)
    }
    go(indexOfSlide(id))
  }

  return (
    <TooltipProvider delay={350}>
      <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
        <div className={presenting ? 'deck-shell is-presenting' : 'deck-shell'}>
          <header className="topbar flex items-center justify-between">
            <div className="topbar-leading flex items-center">
              <ToolbarButton
                symbol="menu"
                label="目录"
                className="mobile-menu"
                panel
                onClick={() => setPanel('outline')}
              />
              <a className="wordmark" href="#cover" onClick={(event) => followSlide('cover', event)}>
                <span className="wordmark-icon">
                  <img src={brandIcons[theme]} alt="" draggable={false} />
                </span>
                <span>生成式 UI</span>
              </a>
            </div>
            <div className="top-actions flex items-center">
              <ToolbarButton
                symbol="file"
                label="讲稿与来源"
                shortcut="N"
                text
                panel
                onClick={() => setPanel('notes')}
              />
              <Separator orientation="vertical" className="top-divider" />
              <ToolbarButton
                symbol={light ? 'moon' : 'sun'}
                label={light ? '切换深色主题' : '切换浅色主题'}
                onClick={toggleTheme}
              />
              <ToolbarButton
                symbol={presenting ? 'minimize' : 'maximize'}
                label={presenting ? '退出全屏' : '全屏演示'}
                onClick={() => void toggleFullscreen()}
              />
            </div>
          </header>
          <div className="workspace-grid">
            <aside className="sidebar" ref={sidebar}>
              <div className="outline-heading flex items-center justify-between">
                <span>章节目录</span>
                <Icon name="list-tree" size={16} />
              </div>
              <ScrollArea
                className="min-h-0 flex-1"
                viewportProps={{
                  tabIndex: -1,
                  className: 'overscroll-contain',
                }}
              >
                <Outline page={page} onNavigate={followSlide} />
              </ScrollArea>
            </aside>
            <main className="presentation" aria-label="演示文稿">
              <div className="stage-meta flex items-center justify-between">
                <div className="stage-location">
                  <Icon name={chapter.icon} size={15} />
                  <span>{chapter.label}</span>
                </div>
                <Hint label="打开完整目录">
                  <SheetTrigger
                    render={
                      <Button
                        variant="outline"
                        size="xs"
                        className="chapter-counter"
                        aria-label="打开完整目录"
                        onClick={() => setPanel('outline')}
                      />
                    }
                  >
                    目录
                    <Icon name="layout-grid" size={13} />
                  </SheetTrigger>
                </Hint>
              </div>
              <ScrollArea className="stage-scroll" viewportProps={{ ref: stage, tabIndex: -1 }}>
                <SlideView
                  key={slide.id}
                  slide={slide}
                  onStart={() => go(1)}
                  onDemo={() => go(indexOfSlide('react-lab'))}
                />
              </ScrollArea>
              <footer className="deck-footer">
                <div className="progress-group">
                  <div className="progress-caption mono">
                    <span className="current-page" aria-live="polite">
                      {formatPage(page + 1)}
                    </span>
                    <span>/ {formatPage(slides.length)}</span>
                  </div>
                  <Progress
                    className="deck-progress"
                    value={page + 1}
                    max={slides.length}
                    aria-label="演示进度"
                  />
                </div>
                <div className="page-actions">
                  {presenting && (
                    <>
                      <SheetTrigger
                        render={
                          <Button
                            variant="outline"
                            size="icon-lg"
                            aria-label="讲稿与来源"
                            onClick={() => setPanel('notes')}
                          />
                        }
                      >
                        <Icon name="file" size={19} />
                      </SheetTrigger>
                      <Button
                        variant="outline"
                        size="icon-lg"
                        aria-label="退出全屏"
                        onClick={() => void toggleFullscreen()}
                      >
                        <Icon name="minimize" size={19} />
                      </Button>
                    </>
                  )}
                  <span className="key-hint">
                    <kbd>←</kbd>
                    <kbd>→</kbd> 键盘翻页
                  </span>
                  <Hint label="上一页">
                    <Button
                      variant="outline"
                      size="icon-lg"
                      aria-label="上一页"
                      disabled={page === 0}
                      onClick={() => go(page - 1)}
                    >
                      <Icon name="chevron-left" size={19} />
                    </Button>
                  </Hint>
                  <Button
                    size="lg"
                    className="page-next"
                    disabled={page === slides.length - 1}
                    onClick={() => go(page + 1)}
                  >
                    下一页 <Icon name="chevron-right" />
                  </Button>
                </div>
              </footer>
            </main>
          </div>
        </div>
        <SheetContent
          side={panel === 'outline' ? 'left' : 'right'}
          className="deck-sheet"
          finalFocus={() => {
            if (!panelNavigate.current) return true
            panelNavigate.current = false
            return stage.current?.querySelector('h1') ?? true
          }}
        >
          <SheetHeader className="deck-sheet-header">
            <SheetTitle>{panel === 'outline' ? '完整目录' : '讲稿与来源'}</SheetTitle>
          </SheetHeader>
          <ScrollArea className="min-h-0 flex-1" viewportProps={{ ref: notesStage }}>
            {panel === 'outline' ? (
              <div className="sheet-body">
                <Outline page={page} expanded onNavigate={(id, event) => followSlide(id, event, true)} />
              </div>
            ) : (
              <div className="notes-content sheet-body">
                <h3 aria-live="polite">{slide.title}</h3>
                <ul>
                  {slide.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
                {slide.sources.length > 0 && (
                  <>
                    <h4>本页出处</h4>
                    <div className="notes-sources">
                      {slide.sources.map((id) => (
                        <SourceLink key={id} id={id} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </ScrollArea>
          {panel === 'notes' && (
            <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => go(page - 1, { focus: false })}
              >
                <Icon name="chevron-left" size={16} /> 上一页
              </Button>
              <span className="mono text-xs text-muted-foreground">
                {page + 1} / {slides.length}
              </span>
              <Button
                size="sm"
                disabled={page === slides.length - 1}
                onClick={() => go(page + 1, { focus: false })}
              >
                下一页 <Icon name="chevron-right" size={16} />
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </TooltipProvider>
  )
}
