import { LitElement } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { unsafeSVG } from 'lit/directives/unsafe-svg.js'
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js'

let diagramQueue: Promise<unknown> = Promise.resolve()
let nextDiagramId = 0

@customElement('deck-diagram')
export class DeckDiagram extends LitElement {
  @property({ attribute: false }) accessor graph = ''
  @property({ type: String }) accessor label = ''
  @property({ type: Boolean }) accessor light = false
  @state() private accessor markup = ''
  @state() private accessor failed = false
  private request = 0

  createRenderRoot() {
    return this
  }

  protected updated(changes: Map<PropertyKey, unknown>) {
    if (!changes.has('graph') && !changes.has('light')) return
    const request = ++this.request
    const dark = !this.light
    const graph = this.graph
    this.failed = false
    diagramQueue = diagramQueue
      .then(async () => {
        if (!this.isConnected || request !== this.request) return
        const { default: mermaid } = await import('mermaid')
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          darkMode: dark,
          flowchart: { htmlLabels: false, useMaxWidth: true, padding: 14 },
          sequence: {
            useMaxWidth: true,
            actorMargin: 45,
            diagramMarginY: 8,
            messageMargin: 23,
            mirrorActors: false,
            height: 33,
          },
          themeVariables: {
            fontFamily: 'system-ui, sans-serif',
            fontSize: '14px',
            primaryColor: dark ? '#202e4a' : '#eef0ff',
            primaryBorderColor: dark ? '#57678e' : '#a4adda',
            primaryTextColor: dark ? '#f3f5ff' : '#20264d',
            lineColor: dark ? '#9eaed5' : '#5b6798',
            secondaryColor: dark ? '#1c2a44' : '#e7f5fa',
            tertiaryColor: dark ? '#172238' : '#f8f8ff',
            edgeLabelBackground: dark ? '#172238' : '#f5f6ff',
            actorBkg: dark ? '#253253' : '#e8eaff',
            actorBorder: dark ? '#67749c' : '#a4adda',
            actorTextColor: dark ? '#f2f4ff' : '#20264d',
            actorLineColor: dark ? '#7282ad' : '#7180b2',
            signalColor: dark ? '#b8c6ef' : '#394b77',
            signalTextColor: dark ? '#e9eeff' : '#263456',
          },
        })
        const { svg } = await mermaid.render('deck-diagram-' + ++nextDiagramId, graph)
        if (this.isConnected && request === this.request) this.markup = svg
      })
      .catch(() => {
        if (this.isConnected && request === this.request) this.failed = true
      })
  }

  render() {
    return (
      <figure class="diagram-panel">
        <figcaption class="panel-label">{this.label}</figcaption>
        <div class="diagram-drawing" role="img" aria-label={this.label}>
          {this.failed ? (
            <pre>{this.graph}</pre>
          ) : this.markup ? (
            unsafeSVG(this.markup)
          ) : (
            <span class="muted">正在绘制协议图…</span>
          )}
        </div>
      </figure>
    )
  }
}

const preference = [
  ['专家网页', 1800.3],
  ['生成式 UI', 1736.2],
  ['生成式 Markdown', 1437.7],
  ['搜索首条网页', 1352.2],
  ['生成式纯文本', 1173.7],
] as const

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)

@customElement('deck-paper-chart')
export class DeckPaperChart extends LitElement {
  @property({ type: Boolean }) accessor light = false
  private chart?: Chart<'bar'>

  createRenderRoot() {
    return this
  }

  protected updated() {
    const canvas = this.querySelector('canvas')
    if (!canvas) return
    this.chart?.destroy()
    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: preference.map(([label]) => label),
        datasets: [
          {
            data: preference.map(([, score]) => score),
            backgroundColor: this.light
              ? ['#6978aa', '#6b53d8', '#8a9ac5', '#a5afd0', '#b8c4dc']
              : ['#61759c', '#ab98ff', '#64789f', '#536589', '#455779'],
            borderRadius: 5,
            barThickness: 19,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        locale: 'zh-CN',
        animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 450 },
        scales: {
          x: {
            min: 0,
            max: 2000,
            ticks: { color: this.light ? '#53617b' : '#aebcdd', maxTicksLimit: 5 },
            grid: { color: this.light ? '#dbe1ef' : '#31405d' },
            border: { display: false },
          },
          y: {
            ticks: { color: this.light ? '#26324b' : '#d7e1f8' },
            grid: { display: false },
            border: { display: false },
          },
        },
        plugins: { tooltip: { callbacks: { label: (item) => 'Elo ' + item.parsed.x?.toFixed(1) } } },
      },
    })
  }

  disconnectedCallback() {
    this.chart?.destroy()
    this.chart = undefined
    super.disconnectedCallback()
  }

  render() {
    return (
      <div class="study-layout">
        <figure class="chart-panel">
          <figcaption class="panel-label">LMArena · 用户偏好 Elo（表 1）</figcaption>
          <div class="chart-drawing">
            <canvas
              role="img"
              aria-label={preference.map(([name, score]) => name + ' ' + score).join('，')}
            ></canvas>
          </div>
        </figure>
        <div class="study-stats">
          <div>
            <strong>
              82.8<span>%</span>
            </strong>
            <p>LMArena 对 Markdown 的成对偏好胜率</p>
          </div>
          <div>
            <strong>
              90.5<span>%</span>
            </strong>
            <p>Information Seeking 对 Markdown 的成对偏好胜率</p>
          </div>
        </div>
      </div>
    )
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'deck-diagram': DeckDiagram
    'deck-paper-chart': DeckPaperChart
  }
}
