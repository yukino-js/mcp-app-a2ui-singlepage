import { useEffect, useRef, useState } from 'react'
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js'
import { Card } from './ui/card'

let diagramQueue: Promise<unknown> = Promise.resolve()
let nextDiagramId = 0

export function Diagram({ graph, label, light }: { graph: string; label: string; light: boolean }) {
  const [result, setResult] = useState<{ graph: string; light: boolean; svg?: string }>()
  useEffect(() => {
    let active = true
    const dark = !light
    diagramQueue = diagramQueue
      .then(async () => {
        if (!active) return
        const { default: mermaid } = await import('mermaid')
        if (!active) return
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
            primaryColor: dark ? '#24334b' : '#eef0ff',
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
        if (active) setResult({ graph, light, svg })
      })
      .catch(() => {
        if (active) setResult({ graph, light })
      })
    return () => {
      active = false
    }
  }, [graph, light])

  const current = result?.graph === graph && result.light === light ? result : undefined
  return (
    <Card className="diagram-panel">
      <div className="panel-label">{label}</div>
      <div className="diagram-drawing" role="img" aria-label={label}>
        {current?.svg ? (
          <div dangerouslySetInnerHTML={{ __html: current.svg }} />
        ) : current ? (
          <pre>{graph}</pre>
        ) : (
          <span className="text-muted-foreground">正在绘制协议图…</span>
        )}
      </div>
    </Card>
  )
}

const preference = [
  ['专家网页', 1800.3],
  ['生成式 UI', 1736.2],
  ['生成式 Markdown', 1437.7],
  ['搜索首条网页', 1352.2],
  ['生成式纯文本', 1173.7],
] as const

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)

export function PaperChart({ light }: { light: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!canvas.current) return
    const chart = new Chart(canvas.current, {
      type: 'bar',
      data: {
        labels: preference.map(([label]) => label),
        datasets: [
          {
            data: preference.map(([, score]) => score),
            backgroundColor: light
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
            ticks: { color: light ? '#53617b' : '#aebcdd', maxTicksLimit: 5 },
            grid: { color: light ? '#dbe1ef' : '#31405d' },
            border: { display: false },
          },
          y: {
            ticks: { color: light ? '#26324b' : '#d7e1f8' },
            grid: { display: false },
            border: { display: false },
          },
        },
        plugins: { tooltip: { callbacks: { label: (item) => 'Elo ' + item.parsed.x?.toFixed(1) } } },
      },
    })
    return () => chart.destroy()
  }, [light])

  return (
    <div className="study-layout">
      <Card className="chart-panel">
        <div className="panel-label">LMArena · 用户偏好 Elo（表 1）</div>
        <div className="chart-drawing">
          <canvas
            ref={canvas}
            role="img"
            aria-label={preference.map(([name, score]) => name + ' ' + score).join('，')}
          ></canvas>
        </div>
      </Card>
      <div className="study-stats">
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
