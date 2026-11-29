import { LitElement } from 'lit'
import { customElement, state } from 'lit/decorators.js'
import { keyed } from 'lit/directives/keyed.js'
import { animate } from 'motion'
import { icon } from './components/icons'
import { SlideView, SourceLink } from './components/slide-view'
import { slides, toc } from './content'
import './index.css'

type Theme = 'light' | 'dark'
type Panel = 'outline' | 'notes'

const formatPage = (page: number) => String(page).padStart(2, '0')
const storageKey = 'generative-ui-deck-theme'

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* Storage is optional for standalone HTML. */
  }
  return 'dark'
}

function pageFromLocation() {
  return Math.max(
    0,
    slides.findIndex(({ id }) => '#' + id === location.hash),
  )
}

@customElement('research-deck')
export class ResearchDeck extends LitElement {
  @state() private accessor page = pageFromLocation()
  @state() private accessor theme = initialTheme()
  @state() private accessor presenting = false
  @state() private accessor panel: Panel = 'outline'
  private direction = 1
  private focusTitle = false
  private returnFocus?: HTMLElement
  private transition?: ReturnType<typeof animate>

  createRenderRoot() {
    return this
  }

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('hashchange', this.onHash)
    window.addEventListener('keydown', this.onKey)
    document.addEventListener('fullscreenchange', this.onFullscreen)
    this.applyTheme()
  }

  disconnectedCallback() {
    window.removeEventListener('hashchange', this.onHash)
    window.removeEventListener('keydown', this.onKey)
    document.removeEventListener('fullscreenchange', this.onFullscreen)
    this.transition?.stop()
    super.disconnectedCallback()
  }

  protected updated(changes: Map<PropertyKey, unknown>) {
    if (changes.has('theme')) this.applyTheme()
    if (!changes.has('page')) return
    this.transition?.stop()
    const stage = this.querySelector<HTMLElement>('.stage-scroll')
    const slide = this.querySelector<HTMLElement>('.slide')
    const current = this.querySelector<HTMLElement>('.sidebar [aria-current="page"]')
    if (stage) stage.scrollTop = 0
    current?.scrollIntoView({ block: 'nearest' })
    if (this.focusTitle) {
      slide?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
      this.focusTitle = false
    }
    if (slide && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.transition = animate(
        slide,
        { opacity: [0, 1], x: [this.direction * 16, 0] },
        { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
      )
    }
  }

  private applyTheme() {
    document.documentElement.dataset.theme = this.theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', this.theme === 'light' ? '#f2f3f8' : '#10111a')
  }

  private toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(storageKey, this.theme)
    } catch {
      /* Storage is optional. */
    }
  }

  private readonly onHash = () => {
    this.go(pageFromLocation(), false)
  }

  private go(page: number, push = true, focus = true) {
    if (page < 0 || page >= slides.length || page === this.page) return
    this.direction = page > this.page ? 1 : -1
    this.focusTitle = focus
    this.page = page
    if (push) location.hash = slides[page].id
  }

  private goTo(id: string, event: MouseEvent, fromDialog: boolean) {
    if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    if (fromDialog) {
      this.returnFocus = undefined
      this.querySelector('dialog')?.close()
    }
    this.go(slides.findIndex((slide) => slide.id === id))
  }

  private readonly onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return
    if (this.querySelector('dialog')?.open) return
    const target = event.composedPath()[0]
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest('input, textarea, select, [role="textbox"], .code-scroll, .table-scroll'))
    )
      return
    if (
      event.key === 'ArrowRight' ||
      event.key === 'PageDown' ||
      (event.key === ' ' && !(target instanceof HTMLElement && target.closest('button, a')))
    ) {
      event.preventDefault()
      this.go(this.page + 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault()
      this.go(this.page - 1)
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      this.go(event.key === 'Home' ? 0 : slides.length - 1)
    } else if (event.key.toLowerCase() === 'f') {
      event.preventDefault()
      void this.toggleFullscreen()
    } else if (event.key === 'Escape' && this.presenting && !document.fullscreenElement) {
      this.presenting = false
    }
  }

  private readonly onFullscreen = () => {
    this.presenting = Boolean(document.fullscreenElement)
  }

  private async toggleFullscreen() {
    if (this.presenting) {
      this.presenting = false
      if (document.fullscreenElement) await document.exitFullscreen()
    } else {
      this.presenting = true
      if (this.requestFullscreen) {
        try {
          await this.requestFullscreen()
        } catch {
          /* Keep the focused presentation layout. */
        }
      }
    }
  }

  private async openPanel(panel: Panel) {
    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
    this.panel = panel
    await this.updateComplete
    const dialog = this.querySelector('dialog')
    if (dialog && !dialog.open) dialog.showModal()
  }

  private closePanel() {
    this.querySelector('dialog')?.close()
  }

  private outline(inDialog = false) {
    const active = slides[this.page]
    return (
      <nav class="deck-outline" aria-label="章节目录">
        {toc.map((chapter) => {
          const selected = chapter.id === active.chapter
          const first = chapter.slides[0]
          return (
            <section class={selected ? 'outline-group is-current' : 'outline-group'}>
              <a
                class="chapter-link"
                href={`#${first.id}`}
                onClick={(event: MouseEvent) => this.goTo(first.id, event, inDialog)}
              >
                {icon(chapter.icon, 17)}
                <span>{chapter.label}</span>
              </a>
              {selected || inDialog ? (
                <div class="outline-slides">
                  {chapter.slides.map((slide) => (
                    <a
                      class="outline-slide"
                      href={`#${slide.id}`}
                      aria-current={slide.id === active.id ? 'page' : null}
                      onClick={(event: MouseEvent) => this.goTo(slide.id, event, inDialog)}
                    >
                      {slide.nav ?? slide.title}
                    </a>
                  ))}
                </div>
              ) : null}
            </section>
          )
        })}
      </nav>
    )
  }

  private toolbarButton(symbol: string, label: string, action: () => void, text = false) {
    return (
      <button
        class={text ? 'toolbar-button toolbar-text' : 'toolbar-button'}
        aria-label={label}
        title={label}
        onClick={action}
      >
        {icon(symbol, 18)}
        {text ? <span>{label}</span> : null}
      </button>
    )
  }

  render() {
    const slide = slides[this.page]
    const current = toc.find((chapter) => chapter.id === slide.chapter)!
    const chapterPage = current.slides.indexOf(slide) + 1
    return (
      <div class={this.presenting ? 'deck-shell is-presenting' : 'deck-shell'}>
        <header class="topbar flex items-center justify-between">
          <div class="topbar-leading flex items-center">
            <button
              class="toolbar-button mobile-menu"
              title="目录"
              aria-label="目录"
              onClick={() => void this.openPanel('outline')}
            >
              {icon('menu')}
            </button>
            <a
              class="wordmark"
              href="#cover"
              onClick={(event: MouseEvent) => this.goTo('cover', event, false)}
            >
              <span class="wordmark-icon">{icon('layers', 20)}</span>
              <span>生成式界面</span>
            </a>
          </div>
          <div class="top-actions flex items-center">
            {this.toolbarButton('file', '讲稿与来源', () => void this.openPanel('notes'), true)}
            <span class="top-divider"></span>
            {this.toolbarButton(
              this.theme === 'light' ? 'moon' : 'sun',
              this.theme === 'light' ? '切换深色主题' : '切换浅色主题',
              () => this.toggleTheme(),
            )}
            {this.toolbarButton(
              this.presenting ? 'minimize' : 'maximize',
              this.presenting ? '退出全屏' : '全屏演示',
              () => void this.toggleFullscreen(),
            )}
          </div>
        </header>
        <div class="workspace-grid">
          <aside class="sidebar">
            <div class="outline-heading flex items-center justify-between">
              <span>章节目录</span>
              {icon('list-tree', 16)}
            </div>
            {this.outline()}
          </aside>
          <main class="presentation" aria-label="演示文稿">
            <div class="stage-meta flex items-center justify-between">
              <div class="stage-location">
                <span class="stage-dot"></span>
                <span>{current.label}</span>
              </div>
              <button
                class="chapter-counter mono"
                aria-label="打开完整目录"
                title="打开完整目录"
                onClick={() => void this.openPanel('outline')}
              >
                {formatPage(chapterPage)} / {formatPage(current.slides.length)}
                {icon('layout-grid', 15)}
              </button>
            </div>
            <div class="stage-scroll">
              {keyed(
                slide.id,
                <SlideView slide={slide} light={this.theme === 'light'} onStart={() => this.go(1)} />,
              )}
            </div>
            <footer class="deck-footer">
              <div class="progress-group">
                <div class="progress-caption">
                  <span class="mono current-page" aria-live="polite">
                    {formatPage(this.page + 1)}
                  </span>
                  <span class="mono">/ {formatPage(slides.length)}</span>
                </div>
                <div
                  class="progress-track"
                  role="progressbar"
                  aria-label="演示进度"
                  aria-valuenow={this.page + 1}
                  aria-valuemin="0"
                  aria-valuemax={slides.length}
                >
                  <div style={{ width: `${(100 * (this.page + 1)) / slides.length}%` }}></div>
                </div>
              </div>
              <div class="page-actions">
                <span class="key-hint">
                  <kbd>←</kbd>
                  <kbd>→</kbd> 键盘翻页
                </span>
                <button
                  class="page-button page-prev"
                  aria-label="上一页"
                  title="上一页"
                  disabled={this.page === 0}
                  onClick={() => this.go(this.page - 1)}
                >
                  {icon('chevron-left', 19)}
                </button>
                <button
                  class="page-button page-next"
                  aria-label="下一页"
                  title="下一页"
                  disabled={this.page === slides.length - 1}
                  onClick={() => this.go(this.page + 1)}
                >
                  下一页{icon('chevron-right', 18)}
                </button>
              </div>
            </footer>
          </main>
        </div>
        <dialog
          class="deck-dialog"
          aria-labelledby="panel-heading"
          onClose={() => {
            this.returnFocus?.focus()
            this.returnFocus = undefined
          }}
          onClick={(event: MouseEvent) => {
            if (event.target === event.currentTarget) this.closePanel()
          }}
        >
          <div class="dialog-inner">
            <header class="dialog-header">
              <h2 id="panel-heading">{this.panel === 'notes' ? '讲稿与来源' : '完整目录'}</h2>
              {this.toolbarButton('x', '关闭', () => this.closePanel())}
            </header>
            {this.panel === 'outline' ? (
              this.outline(true)
            ) : (
              <div class="notes-content">
                <h3>{slide.title}</h3>
                <ul>
                  {slide.notes.map((note) => (
                    <li>{note}</li>
                  ))}
                </ul>
                <h4>本页出处</h4>
                <div class="notes-sources">
                  {slide.sources.map((id) => (
                    <SourceLink id={id} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </dialog>
      </div>
    )
  }
}
