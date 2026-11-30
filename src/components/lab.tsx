import { useEffect, useRef, useState } from 'react'
import { A2uiSurface, type ReactCatalogComponent } from '@a2ui/react'
import { MessageProcessor, type SurfaceModel } from '@a2ui/web_core'
import { travelCatalog } from './a2ui-catalog'
import { CodeBlock } from './code-block'
import { Icon } from './icons'
import { Alert } from './ui/alert'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group'

const surfaceId = 'travel'
const version = '1.0' as const
const create = { version, createSurface: { surfaceId, catalogId: travelCatalog.id } }
const layout = {
  version,
  updateComponents: {
    surfaceId,
    components: [
      {
        id: 'root',
        component: 'Column',
        children: ['heading', 'status', 'budget', 'budgetPreview', 'approve'],
      },
      { id: 'heading', component: 'Text', text: '差旅审批', variant: 'body' },
      { id: 'status', component: 'Text', text: { '@path': '/status' } },
      { id: 'budget', component: 'TextField', label: '预算（元）', value: { '@path': '/budget' } },
      {
        id: 'budgetPreview',
        component: 'Text',
        variant: 'caption',
        text: { '@call': 'formatString', args: { value: '预算预览 · ¥${/budget}' } },
      },
      {
        id: 'approve',
        component: 'Button',
        child: 'label',
        variant: 'primary',
        action: {
          event: {
            name: 'approve_trip',
            context: { tripId: 'sh-hz', budget: { '@path': '/budget' } },
          },
        },
      },
      { id: 'label', component: 'Text', text: '确认并发送' },
    ],
  },
}
const frames = [
  { label: '创建 Surface', message: create },
  { label: '安装组件图', message: layout },
  {
    label: '写入初始数据',
    message: {
      version,
      updateDataModel: {
        surfaceId,
        path: '/',
        value: { status: '等待审批 · 上海 → 杭州', budget: '680' },
      },
    },
  },
  {
    label: '只更新状态',
    message: {
      version,
      updateDataModel: {
        surfaceId,
        path: '/status',
        value: '已改签行程 · 上海 → 苏州',
      },
    },
  },
]

const stringify = (value: unknown) => JSON.stringify(value, null, 2)

function createTravelProcessor(onAction: (action: string) => void) {
  return new MessageProcessor<ReactCatalogComponent>([travelCatalog], undefined, {
    unifiedOutbound: true,
    outboundListener: (message) => onAction(stringify(message)),
  })
}

export function A2uiLab() {
  const [step, setStep] = useState(0)
  const [action, setAction] = useState('')
  const [failure, setFailure] = useState('')
  const [surface, setSurface] = useState<SurfaceModel<ReactCatalogComponent>>()
  const processor = useRef<MessageProcessor<ReactCatalogComponent> | null>(null)

  useEffect(() => {
    processor.current = createTravelProcessor(setAction)
    return () => {
      processor.current?.dispose()
      processor.current = null
    }
  }, [])

  const current = frames[step]
  const displayed = current ?? frames.at(-1)!

  function send() {
    if (!current || !processor.current) return
    const errors = processor.current.processMessagesWithErrors(current.message)
    setFailure(errors.length ? stringify(errors[0]) : '')
    if (errors.length) return
    setSurface(processor.current.model.getSurface(surfaceId))
    setStep(step + 1)
  }

  function reset() {
    processor.current?.dispose()
    processor.current = createTravelProcessor(setAction)
    setStep(0)
    setAction('')
    setFailure('')
    setSurface(undefined)
  }

  return (
    <div className="lab-layout">
      <div className="lab-input">
        <div className="widget-controls">
          <Button size="sm" disabled={!current} onClick={send}>
            <Icon name="send" size={15} />
            {current ? current.label : '已投递全部消息'}
          </Button>
          <Button variant="outline" size="sm" onClick={reset}>
            <Icon name="reset" size={15} />
            重置
          </Button>
        </div>
        <CodeBlock
          className="lab-code"
          code={stringify(displayed.message)}
          label={current ? '待发送消息' : '最后一条消息'}
        />
      </div>
      <Card className="lab-output">
        <div className="panel-label">
          <Icon name="panels" size={15} />
          React Surface{' '}
          <span className="ml-auto mono">
            {step} / {frames.length}
          </span>
        </div>
        <div className="a2ui-mount">{surface && <A2uiSurface surface={surface} />}</div>
        {step < 2 && (
          <p className="lab-placeholder" role="status">
            {step === 0 ? '等待创建 Surface' : 'Surface 已创建，等待 root 组件图'}
          </p>
        )}
        {failure && (
          <Alert variant="destructive">
            <pre className="lab-event">{failure}</pre>
          </Alert>
        )}
        <div className="lab-outbound">
          <div className="panel-label">
            <Icon name="arrow-up-right" size={14} />
            Renderer → Agent
          </div>
          <pre className="lab-event" aria-live="polite">
            {action || '暂无上行消息'}
          </pre>
        </div>
      </Card>
    </div>
  )
}

const invalidFrame = {
  version,
  updateComponents: { surfaceId, components: [{ id: 'root', component: 'Text', text: 680 }] },
}
const fixedFrame = {
  version,
  updateComponents: { surfaceId, components: [{ id: 'root', component: 'Text', text: '预算 ¥680' }] },
}

type RetryMode = 'batch' | 'stream'

function retryProcessor() {
  return new MessageProcessor([travelCatalog], undefined, { reportErrorsOnly: true })
}

export function RetryLab() {
  const [mode, setMode] = useState<RetryMode>('batch')
  const [state, setState] = useState<'ready' | 'error' | 'fixed'>('ready')
  const [report, setReport] = useState('')
  const streamProcessor = useRef<ReturnType<typeof retryProcessor> | null>(null)
  useEffect(() => () => streamProcessor.current?.dispose(), [])

  function reset(nextMode = mode) {
    streamProcessor.current?.dispose()
    streamProcessor.current = null
    setMode(nextMode)
    setState('ready')
    setReport('')
  }

  function runFrame(frame: typeof invalidFrame | typeof fixedFrame) {
    if (mode === 'stream' && !streamProcessor.current) {
      streamProcessor.current = retryProcessor()
      streamProcessor.current.processMessagesWithErrors(create)
    }
    const processor = streamProcessor.current ?? retryProcessor()
    const errors = processor.processMessagesWithErrors(streamProcessor.current ? frame : [create, frame])
    if (!streamProcessor.current) processor.dispose()
    setReport(
      errors.length
        ? stringify(errors[0])
        : mode === 'batch'
          ? '批次校验通过 · 一次性提交完整消息组'
          : '增量校验通过 · 在已创建的 Surface "travel" 上完成补发',
    )
    setState(errors.length ? 'error' : 'fixed')
  }

  const activeFrame = state === 'fixed' ? fixedFrame : invalidFrame
  const displayedPayload = mode === 'batch' ? [create, activeFrame] : activeFrame
  const codeLabel =
    mode === 'batch'
      ? state === 'fixed'
        ? '重发候选批次（2 条消息）'
        : '待校验批次（2 条消息）'
      : state === 'fixed'
        ? '补发修正帧（仅增量消息）'
        : '待投递增量帧（createSurface 已生效）'

  return (
    <div className="retry-layout">
      <div className="widget-controls">
        <ToggleGroup
          size="sm"
          variant="outline"
          spacing={0}
          aria-label="重试模式"
          value={[mode]}
          onValueChange={([next]) => {
            if (next === 'batch' || next === 'stream') reset(next)
          }}
        >
          <ToggleGroupItem value="batch">完整批次</ToggleGroupItem>
          <ToggleGroupItem value="stream">渐进投递</ToggleGroupItem>
        </ToggleGroup>
        <Button
          size="sm"
          onClick={() =>
            state === 'ready'
              ? runFrame(invalidFrame)
              : state === 'error'
                ? runFrame(fixedFrame)
                : reset()
          }
        >
          {state === 'ready' ? '校验错误消息' : state === 'error' ? '应用修正并重试' : '重新实验'}
        </Button>
      </div>
      <div className="retry-panes">
        <CodeBlock code={stringify(displayedPayload)} label={codeLabel} />
        <Card className="retry-report" aria-live="polite">
          <div className="panel-label">
            <Icon name="shield" size={15} />
            校验结果
          </div>
          <p>
            {mode === 'batch'
              ? '批次模式：任一消息失败即丢弃整组候选状态，修正后重新校验完整批次。'
              : '流式模式：保留已落地的 Surface 状态，仅针对失败帧补发增量修正。'}
          </p>
          {report && (
            <pre className="lab-event" data-result={state}>
              {report}
            </pre>
          )}
        </Card>
      </div>
    </div>
  )
}
