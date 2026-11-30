import type { CSSProperties } from 'react'
import { Icon } from './icons'
import { sources } from '../content/sources'
import type { Point, Slide, Visual } from '../content/types'
import { CodeBlock } from './code-block'
import { Diagram, PaperChart } from './diagrams'
import { A2uiLab, RetryLab } from './lab'
import { FamiliarUiShowcase, ScenarioSelector } from './selection'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Alert, AlertDescription } from './ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

export function SourceLink({ id }: { id: string }) {
  const source = sources[id]
  if (!source) return null
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer">
      {source.label}
      <Icon name="arrow-up-right" size={13} />
    </a>
  )
}

function Cover({ onStart }: { onStart: () => void }) {
  return (
    <div className="cover-grid">
      <div className="cover-copy">
        <h1 id="slide-heading" tabIndex={-1}>
          <span className="cover-line">MCP Apps</span>
          <span className="cover-line">
            <span className="cover-cross">×</span> A2UI
          </span>
        </h1>
        <p className="cover-tagline">从工具到界面</p>
        <Button size="lg" className="cover-start" onClick={onStart}>
          开始演示 <Icon name="arrow-right" size={17} />
        </Button>
      </div>
      <div className="cover-visual">
        <div className="visual-grid"></div>
        <div className="visual-orbit orbit-one"></div>
        <div className="visual-orbit orbit-two"></div>
        <div className="visual-vertical"></div>
        <Card className="protocol-card protocol-mcp">
          <span className="protocol-icon">
            <Icon name="box" size={24} />
          </span>
          <div>
            <strong>MCP Apps</strong>
            <small>Tool → HTML View</small>
          </div>
          <span className="protocol-arrow">
            <Icon name="arrow-up-right" size={17} />
          </span>
        </Card>
        <div className="visual-connector">
          <span></span>
          <Icon name="git-compare-arrows" size={18} />
          <span></span>
        </div>
        <Card className="protocol-card protocol-a2ui">
          <span className="protocol-icon">
            <Icon name="layers" size={24} />
          </span>
          <div>
            <strong>A2UI</strong>
            <small>Agent → JSON → React</small>
          </div>
          <span className="protocol-arrow">
            <Icon name="arrow-up-right" size={17} />
          </span>
        </Card>
        <div className="visual-marker marker-left"></div>
        <div className="visual-marker marker-right"></div>
      </div>
      <div className="cover-baselines">
        <span>
          <Icon name="box" size={15} />
          MCP Apps Stable · 2026-01-26
        </span>
        <span>
          <Icon name="layers" size={15} />
          A2UI v1.0 · React 0.16.1
        </span>
      </div>
    </div>
  )
}

function Points({ items, variant }: { items: Point[]; variant: 'cards' | 'flow' | 'detail' }) {
  return (
    <ol
      className={`points points-${variant}`}
      style={{ '--point-count': items.length } as CSSProperties}
    >
      {items.map(([title, body, symbol], index) => (
        <li key={title}>
          <Card className="point-card">
            <div className="point-mark">
              {variant === 'flow' ? (
                <span className="mono">{String(index + 1).padStart(2, '0')}</span>
              ) : (
                <Icon name={symbol ?? 'chevron-right'} size={variant === 'detail' ? 16 : 22} />
              )}
            </div>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </Card>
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
        <div className="split-layout">
          <CodeBlock
            code={visual.code}
            label={visual.label}
            language={
              visual.language ??
              (/TypeScript|JSON Pointer|绝对路径|React|\.tsx/.test(visual.label) ? 'typescript' : 'json')
            }
          />
          <Points items={visual.items} variant="detail" />
        </div>
      )
    case 'diagram':
      return (
        <div className="split-layout split-diagram">
          <Diagram graph={visual.graph} label={visual.label} light={light} />
          <Points items={visual.items} variant="detail" />
        </div>
      )
    case 'table':
      return (
        <Table
          className="comparison-table"
          containerProps={{
            className: 'table-scroll',
            tabIndex: 0,
            role: 'region',
            'aria-label': '对照表',
          }}
        >
          <TableHeader>
            <TableRow>
              {visual.headers.map((header) => (
                <TableHead key={header} scope="col">
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visual.rows.map(([label, ...cells]) => (
              <TableRow key={label}>
                <TableHead scope="row">{label}</TableHead>
                {cells.map((value, index) => (
                  <TableCell key={visual.headers[index + 1]}>{value}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )
    case 'chart':
      return <PaperChart light={light} />
    case 'familiar':
      return <FamiliarUiShowcase />
    case 'lab':
      return <A2uiLab />
    case 'retry':
      return <RetryLab />
    case 'selector':
      return <ScenarioSelector />
    case 'sources':
      return (
        <div className="source-grid">
          {visual.groups.map((group) => (
            <section key={group.label}>
              <h3>{group.label}</h3>
              {group.sources.map((id) => (
                <SourceLink key={id} id={id} />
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
      <article className="slide slide-cover" aria-labelledby="slide-heading">
        <Cover onStart={onStart} />
      </article>
    )

  return (
    <article className="slide content-slide" aria-labelledby="slide-heading">
      <div className="slide-header">
        <h1 id="slide-heading" tabIndex={-1}>
          {slide.title}
        </h1>
        {slide.summary ? <p>{slide.summary}</p> : null}
      </div>
      <div className="slide-body">
        <VisualBody visual={slide.visual} light={light} />
      </div>
      {slide.takeaway ? (
        <Alert className="slide-takeaway" role="note">
          <Icon name="arrow-right" size={17} />
          <AlertDescription>{slide.takeaway}</AlertDescription>
        </Alert>
      ) : null}
      <div className="slide-sources" aria-label="本页出处">
        <Icon name="book-open" size={15} />
        {slide.sources.slice(0, 3).map((id) => (
          <SourceLink key={id} id={id} />
        ))}
      </div>
    </article>
  )
}
