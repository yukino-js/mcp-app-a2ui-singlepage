import { icon } from './icons'
import { sources } from '../content/sources'
import type { Point, Slide, Visual } from '../content/types'
import './code-block'
import './diagrams'
import './lab'
import './selection'

export function SourceLink({ id }: { id: string }) {
  const source = sources[id]
  if (!source) return null
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer">
      {source.label}
      {icon('arrow-up-right', 13)}
    </a>
  )
}

function Cover({ onStart }: { onStart: () => void }) {
  return (
    <div class="cover-grid">
      <div class="cover-copy">
        <h1 id="slide-heading" tabindex="-1">
          <span class="cover-line">MCP Apps</span>
          <span class="cover-line">
            <span class="cover-cross">×</span> A2UI
          </span>
        </h1>
        <p class="cover-tagline">从工具到界面</p>
        <button class="cover-start" onClick={onStart}>
          开始演示 {icon('arrow-right', 17)}
        </button>
      </div>
      <div class="cover-visual">
        <div class="visual-grid"></div>
        <div class="visual-orbit orbit-one"></div>
        <div class="visual-orbit orbit-two"></div>
        <div class="visual-vertical"></div>
        <div class="protocol-card protocol-mcp">
          <span class="protocol-icon">{icon('box', 24)}</span>
          <div>
            <strong>MCP Apps</strong>
            <small>Tool → HTML View</small>
          </div>
          <span class="protocol-arrow">{icon('arrow-up-right', 17)}</span>
        </div>
        <div class="visual-connector">
          <span></span>
          {icon('git-compare-arrows', 18)}
          <span></span>
        </div>
        <div class="protocol-card protocol-a2ui">
          <span class="protocol-icon">{icon('layers', 24)}</span>
          <div>
            <strong>A2UI</strong>
            <small>Agent → JSON → React</small>
          </div>
          <span class="protocol-arrow">{icon('arrow-up-right', 17)}</span>
        </div>
        <div class="visual-marker marker-left"></div>
        <div class="visual-marker marker-right"></div>
      </div>
      <div class="cover-baselines">
        <span>{icon('box', 15)}MCP Apps Stable · 2026-01-26</span>
        <span>{icon('layers', 15)}A2UI v1.0 · React 0.16.1</span>
      </div>
    </div>
  )
}

function Points({ items, variant }: { items: Point[]; variant: 'cards' | 'flow' | 'detail' }) {
  return (
    <ol class={`points points-${variant}`} style={{ '--point-count': String(items.length) }}>
      {items.map(([title, body, symbol], index) => (
        <li>
          <div class="point-mark">
            {variant === 'flow' ? (
              <span class="mono">{String(index + 1).padStart(2, '0')}</span>
            ) : (
              icon(symbol ?? 'chevron-right', variant === 'detail' ? 16 : 22)
            )}
          </div>
          <div>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function VisualBody({ visual, light }: { visual: Visual; light: boolean }) {
  switch (visual.kind) {
    case 'cards':
    case 'flow':
      return <Points items={visual.items} variant={visual.kind} />
    case 'code':
      return (
        <div class="split-layout">
          <deck-code
            code={visual.code}
            label={visual.label}
            language={
              /TypeScript|JSON Pointer|绝对路径|React|\.tsx/.test(visual.label) ? 'typescript' : 'json'
            }
          ></deck-code>
          <Points items={visual.items} variant="detail" />
        </div>
      )
    case 'diagram':
      return (
        <div class="split-layout split-diagram">
          <deck-diagram graph={visual.graph} label={visual.label} light={light}></deck-diagram>
          <Points items={visual.items} variant="detail" />
        </div>
      )
    case 'table':
      return (
        <div class="table-scroll" tabindex="0" aria-label="对照表">
          <table>
            <thead>
              <tr>
                {visual.headers.map((header) => (
                  <th scope="col">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visual.rows.map((row) => (
                <tr>
                  {row.map((value, index) =>
                    index === 0 ? <th scope="row">{value}</th> : <td>{value}</td>,
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'chart':
      return <deck-paper-chart light={light}></deck-paper-chart>
    case 'lab':
      return <deck-a2ui-lab></deck-a2ui-lab>
    case 'retry':
      return <deck-retry></deck-retry>
    case 'selector':
      return <deck-selector></deck-selector>
    case 'sources':
      return (
        <div class="source-grid">
          {visual.groups.map((group) => (
            <section>
              <h3>{group.label}</h3>
              {group.sources.map((id) => (
                <SourceLink id={id} />
              ))}
            </section>
          ))}
        </div>
      )
    case 'cover':
      return null
  }
}

export function SlideView({
  slide,
  light,
  onStart,
}: {
  slide: Slide
  light: boolean
  onStart: () => void
}) {
  if (slide.visual.kind === 'cover')
    return (
      <article class="slide slide-cover" aria-labelledby="slide-heading">
        <Cover onStart={onStart} />
      </article>
    )

  return (
    <article class="slide content-slide" aria-labelledby="slide-heading">
      <div class="slide-header">
        <h1 id="slide-heading" tabindex="-1">
          {slide.title}
        </h1>
        {slide.summary ? <p>{slide.summary}</p> : null}
      </div>
      <div class="slide-body">
        <VisualBody visual={slide.visual} light={light} />
      </div>
      {slide.takeaway ? (
        <div class="slide-takeaway">
          {icon('arrow-right', 17)}
          <p>{slide.takeaway}</p>
        </div>
      ) : null}
      <div class="slide-sources" aria-label="本页出处">
        {icon('book-open', 15)}
        {slide.sources.slice(0, 3).map((id) => (
          <SourceLink id={id} />
        ))}
      </div>
    </article>
  )
}
