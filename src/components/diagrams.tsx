import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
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
  { name: '专家网页', score: 1800.3, darkFill: '#61759c', lightFill: '#6978aa' },
  { name: '生成式 UI', score: 1736.2, darkFill: '#ab98ff', lightFill: '#6b53d8' },
  { name: '生成式 Markdown', score: 1437.7, darkFill: '#64789f', lightFill: '#8a9ac5' },
  { name: '搜索首条网页', score: 1352.2, darkFill: '#536589', lightFill: '#a5afd0' },
  { name: '生成式纯文本', score: 1173.7, darkFill: '#455779', lightFill: '#b8c4dc' },
]

export function PaperChart({ light }: { light: boolean }) {
  const data = preference.map(({ name, score, darkFill, lightFill }) => ({
    name,
    score,
    fill: light ? lightFill : darkFill,
  }))

  return (
    <div className="study-layout">
      <Card className="chart-panel">
        <div className="panel-label">LMArena · 用户偏好 Elo（表 1）</div>
        <div
          className="chart-drawing"
          role="img"
          aria-label={data.map(({ name, score }) => name + ' ' + score).join('，')}
        >
          <BarChart
            responsive
            style={{ width: '100%', height: '100%' }}
            layout="vertical"
            data={data}
            accessibilityLayer={false}
            margin={{ top: 3, right: 16, bottom: 0, left: 0 }}
          >
            <CartesianGrid horizontal={false} stroke="var(--border)" />
            <XAxis
              type="number"
              domain={[0, 2000]}
              ticks={[0, 500, 1000, 1500, 2000]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width="auto"
              interval={0}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--ink)', fontSize: 12 }}
            />
            <Tooltip
              cursor={false}
              contentStyle={{ background: 'var(--panel)', borderColor: 'var(--border)' }}
              itemStyle={{ color: 'var(--ink)' }}
              formatter={(value) => Number(value).toFixed(1)}
            />
            <Bar dataKey="score" name="Elo" barSize={19} radius={[0, 5, 5, 0]} animationDuration={450} />
          </BarChart>
        </div>
      </Card>
      <div className="study-stats">
        <div>
          <strong>
            82.8<span>%</span>
          </strong>
          <p>生成式 UI 对比 Markdown 胜率（LMArena）</p>
        </div>
        <div>
          <strong>
            90.5<span>%</span>
          </strong>
          <p>生成式 UI 对比 Markdown 胜率（信息检索题集）</p>
        </div>
      </div>
    </div>
  )
}
