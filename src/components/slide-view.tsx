import type { CSSProperties } from 'react'
import { Icon } from './icons'
import { sources } from '../content/sources'
import type { Point, Slide, Visual } from '../content/types'
import { CodeBlock } from './code-block'
import { A2uiLab, RetryLab } from './lab'
import { FamiliarUiShowcase, ScenarioSelector } from './selection'
import { Button } from './ui/button'
import { Card } from './ui/card'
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

function Cover({ onStart, onDemo }: { onStart: () => void; onDemo: () => void }) {
  return (
    <div className="cover-grid">
      <div className="cover-copy">
        <h1 id="slide-heading" tabIndex={-1}>
          从 MCP Apps
          <br />到 A2UI
        </h1>
        <p className="cover-tagline">用 React 渲染第一张生成式界面</p>
        <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8">
          <Button size="lg" onClick={onStart}>
            开始演示 <Icon name="arrow-right" size={17} />
          </Button>
          <Button size="lg" variant="outline" onClick={onDemo}>
            动手演示
          </Button>
        </div>
      </div>
      <figure className="cover-visual" aria-label="JSON 将差旅审批的预算输入框绑定到预算数据">
        <div className="cover-example cover-example-code">
          <div className="panel-label">
            <Icon name="braces" size={16} /> A2UI JSON
          </div>
          <pre>
            <code>
              {'{\n  "component": "TextField",\n  "label": "预算（元）",\n  "value": { '}
              <span>{'"@path": "/budget"'}</span>
              {' }\n}'}
            </code>
          </pre>
        </div>
        <div className="cover-connector" aria-hidden="true">
          <Icon name="arrow-down" size={18} />
        </div>
        <div className="cover-example cover-example-ui">
          <div className="panel-label">
            <Icon name="panels" size={16} /> React 界面
          </div>
          <div className="cover-form">
            <strong>差旅审批</strong>
            <div className="cover-route">
              <span>上海</span>
              <Icon name="arrow-right" size={14} />
              <span>杭州</span>
            </div>
            <span className="cover-field-label">预算（元）</span>
            <span className="cover-budget mono">680</span>
          </div>
        </div>
      </figure>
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
            <div className="point-mark" aria-hidden="true">
              {variant === 'flow' ? (
                <span className="mono">{index + 1}</span>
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

function VisualBody({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'cards':
    case 'flow':
      return <Points items={visual.items} variant={visual.kind} />
    case 'code':
      return (
        <div className="split-layout">
          <CodeBlock code={visual.code} label={visual.label} language={visual.language} />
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
  onStart,
  onDemo,
}: {
  slide: Slide
  onStart: () => void
  onDemo: () => void
}) {
  if (slide.visual.kind === 'cover')
    return (
      <article className="slide slide-cover" aria-labelledby="slide-heading">
        <Cover onStart={onStart} onDemo={onDemo} />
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
        <VisualBody visual={slide.visual} />
      </div>
      {slide.sources.length > 0 && (
        <div className="slide-sources" aria-label="本页出处">
          <Icon name="book-open" size={15} />
          {slide.sources.slice(0, 3).map((id) => (
            <SourceLink key={id} id={id} />
          ))}
        </div>
      )}
    </article>
  )
}
