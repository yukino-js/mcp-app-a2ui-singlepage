import type { CSSProperties } from 'react'
import { Icon } from './icons'
import { sources, type SourceId } from '../content/sources'
import type { Point, Slide, Visual } from '../content/types'
import { CodeBlock } from './code-block'
import { A2uiLab } from './lab'
import { FamiliarUiShowcase, ScenarioSelector } from './selection'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

export function SourceLink({ id }: { id: SourceId }) {
  const source = sources[id]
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
        <div className="visual-orbit"></div>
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
      <Card className="a2ui-overview-catalog">
        <div className="point-mark" aria-hidden="true">
          <Icon name="layers" size={21} />
        </div>
        <div className="min-w-0">
          <h2>
            <span className="mono">Catalog</span>
            <span>共享组件目录</span>
          </h2>
          <p>约定双方可用的组件属性 Schema、受控函数（@call）与校验规则（@checks）</p>
        </div>
      </Card>
      <Card className="a2ui-overview-role">
        <div className="point-mark" aria-hidden="true">
          <Icon name="sparkles" size={21} />
        </div>
        <h2>Agent 与业务服务</h2>
        <p>在目录约束下按任务生成组件与初始数据，接收回传动作并推进业务状态。</p>
        <div className="a2ui-overview-sub">
          <h3>生成与服务端职责</h3>
          <ul>
            <li>按 Catalog Schema 受限生成</li>
            <li>校验业务权限并幂等落库</li>
          </ul>
        </div>
      </Card>
      <div className="a2ui-overview-wire" aria-label="双向协议消息">
        <div className="a2ui-wire-track is-outbound">
          <div className="a2ui-wire-head">
            <span>下发结构与数据</span>
            <Icon name="arrow-right" size={15} />
          </div>
          <code>createSurface · update*</code>
        </div>
        <div className="a2ui-wire-track is-inbound">
          <div className="a2ui-wire-head">
            <Icon name="arrow-right" size={15} />
            <span>回传交互与诊断</span>
          </div>
          <code>action · error</code>
        </div>
      </div>
      <Card className="a2ui-overview-role">
        <div className="point-mark" aria-hidden="true">
          <Icon name="panels" size={21} />
        </div>
        <h2>宿主渲染器</h2>
        <p>校验入站消息，映射为本地组件渲染，并在前端求值数据绑定与校验规则。</p>
        <div className="a2ui-overview-sub">
          <h3>
            <span className="mono">Surface</span>
            <span>按 surfaceId 隔离区域</span>
          </h3>
          <ul>
            <li>扁平组件表（ID 引用与占位）</li>
            <li>数据模型（路径级局部刷新）</li>
          </ul>
        </div>
      </Card>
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
