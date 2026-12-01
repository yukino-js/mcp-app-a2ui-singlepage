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
          <span className="cover-line">Generative UI</span>
          <span className="cover-line">
            <span className="cover-cross">×</span> A2UI
          </span>
        </h1>
        <p className="cover-tagline">对话中的生成式界面与组件渲染</p>
        <div className="cover-actions flex flex-wrap gap-2.5">
          <Button size="lg" onClick={onStart}>
            开始演示 <Icon name="arrow-right" size={17} />
          </Button>
          <Button size="lg" variant="outline" onClick={onDemo}>
            动手演示
          </Button>
        </div>
      </div>
      <div className="cover-visual">
        <div className="visual-grid"></div>
        <div className="visual-orbit orbit-one"></div>
        <div className="visual-orbit orbit-two"></div>
        <div className="visual-vertical"></div>
        <Card className="protocol-card protocol-mcp">
          <span className="protocol-icon">
            <Icon name="sparkles" size={24} />
          </span>
          <div>
            <strong>Generative UI</strong>
            <small>Prompt → Interactive UI</small>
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
          <Icon name="layers" size={15} />
          A2UI v1.0 · @a2ui/react 0.16.1
        </span>
        <span>
          <Icon name="box" size={15} />
          MCP Apps Stable · 2026-01-26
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

function A2uiOverview() {
  return (
    <div className="a2ui-overview">
      <section className="a2ui-overview-catalog">
        <Icon name="layers" size={21} />
        <div>
          <h2>
            Catalog <span>共享组件目录</span>
          </h2>
          <p>约定双方可用的组件、属性和函数</p>
        </div>
      </section>
      <div className="a2ui-overview-branches" aria-hidden="true" />
      <section className="a2ui-overview-role a2ui-overview-agent">
        <Icon name="sparkles" size={23} />
        <h2>Agent</h2>
        <p>按任务生成布局和数据</p>
      </section>
      <section className="a2ui-overview-messages">
        <p className="a2ui-overview-outbound">
          <span>
            下发界面与更新 <code>JSON</code>
          </span>
          <span className="a2ui-overview-arrow" aria-hidden="true">
            <Icon name="chevron-right" size={16} />
          </span>
        </p>
        <p>
          <span>
            回传用户动作 <code>action</code>
          </span>
          <span className="a2ui-overview-arrow a2ui-overview-return" aria-hidden="true">
            <Icon name="chevron-left" size={16} />
          </span>
        </p>
      </section>
      <section className="a2ui-overview-role a2ui-overview-renderer">
        <Icon name="panels" size={23} />
        <h2>前端渲染器</h2>
        <p>用本地组件渲染界面</p>
        <div className="a2ui-overview-surface">
          <h3>
            Surface <span>界面区域</span>
          </h3>
          <ul>
            <li>组件树</li>
            <li>数据模型</li>
          </ul>
        </div>
      </section>
    </div>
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
    case 'references':
      return (
        <div className="reference-groups">
          {visual.groups.map(({ title, sources }) => (
            <section key={title}>
              <h2>{title}</h2>
              <ul>
                {sources.map((id) => (
                  <li key={id}>
                    <SourceLink id={id} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )
    case 'familiar':
      return <FamiliarUiShowcase />
    case 'lab':
      return <A2uiLab />
    case 'a2ui-overview':
      return <A2uiOverview />
    case 'retry':
      return <RetryLab />
    case 'selector':
      return <ScenarioSelector />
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
