import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { A2uiSurface, type ReactCatalogComponent } from '@a2ui/react'
import { MessageProcessor, type RendererErrorMessage, type SurfaceModel } from '@a2ui/web_core'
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
  { label: '创建区域', message: create },
  { label: '摆放组件', message: layout },
  {
    label: '写入初始预算',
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
    label: '把预算改为 ¥920',
    message: {
      version,
      updateDataModel: { surfaceId, path: '/budget', value: '920' },
    },
  },
  {
    label: '只更新行程',
    message: {
      version,
      updateDataModel: {
        surfaceId,
        path: '/status',
        value: '已改签行程 · 上海 → 苏州',
      },
    },
  },
  {
    label: '移除卡片',
    message: { version, deleteSurface: { surfaceId } },
  },
]

const stringify = (value: unknown) => JSON.stringify(value, null, 2)

function createTravelProcessor(onAction: (action: string) => void) {
  return new MessageProcessor<ReactCatalogComponent>([travelCatalog], undefined, {
    unifiedOutbound: true,
    outboundListener: (message) => {
      if ('action' in message) {
        const { name, context, ...metadata } = message.action
        onAction(stringify({ ...message, action: { name, context, ...metadata } }))
      } else {
        onAction(stringify(message))
      }
    },
  })
}

export function A2uiLab() {
  const [step, setStep] = useState(0)
  const [action, setAction] = useState('')
  const reducedMotion = useReducedMotion()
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
  const lastSent = frames[step - 1]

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
      <div className="widget-controls lab-controls">
        <Button size="sm" disabled={!current} onClick={send}>
          <Icon name="send" size={15} />
          {current ? current.label : '已发送全部消息'}
        </Button>
        <Button variant="outline" size="sm" onClick={reset}>
          <Icon name="reset" size={15} />
          重置
        </Button>
      </div>
      <Card className="lab-output">
        <div className="panel-label">
          <Icon name="panels" size={15} /> React 界面
        </div>
        {surface && step >= 2 ? (
          <motion.div
            className="a2ui-mount"
            initial={reducedMotion ? false : { opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <A2uiSurface surface={surface} />
          </motion.div>
        ) : (
          <p className="lab-placeholder" role="status">
            {step === 0 ? '等待创建区域' : step === 1 ? '区域已创建，等待组件' : '卡片已移除'}
          </p>
        )}
        {failure && (
          <Alert variant="destructive">
            <pre className="lab-event">{failure}</pre>
          </Alert>
        )}
        <div className="lab-outbound">
          <div className="panel-label">
            <Icon name="arrow-up-right" size={14} /> 发给智能体的消息
          </div>
          <pre className="lab-event" aria-live="polite" tabIndex={action ? 0 : undefined}>
            {action || '点确认后在这里查看 action。'}
          </pre>
        </div>
      </Card>
      <CodeBlock
        className="lab-code"
        code={stringify(lastSent?.message ?? create)}
        label={lastSent ? `刚发送的消息（${step}/${frames.length}）` : '待发送消息'}
      />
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
type RetryResult =
  | { state: 'ready' | 'fixed' }
  | { state: 'error'; error: RendererErrorMessage['error'] }

function retryProcessor() {
  return new MessageProcessor([travelCatalog], undefined, { reportErrorsOnly: true })
}

export function RetryLab() {
  const [mode, setMode] = useState<RetryMode>('batch')
  const [result, setResult] = useState<RetryResult>({ state: 'ready' })
  const { state } = result
  const streamProcessor = useRef<ReturnType<typeof retryProcessor> | null>(null)
  useEffect(() => () => streamProcessor.current?.dispose(), [])

  function reset(nextMode = mode) {
    streamProcessor.current?.dispose()
    streamProcessor.current = null
    setMode(nextMode)
    setResult({ state: 'ready' })
  }

  function runFrame(frame: typeof invalidFrame | typeof fixedFrame) {
    if (mode === 'stream' && !streamProcessor.current) {
      streamProcessor.current = retryProcessor()
      streamProcessor.current.processMessagesWithErrors(create)
    }
    const processor = streamProcessor.current ?? retryProcessor()
    const errors = processor.processMessagesWithErrors(streamProcessor.current ? frame : [create, frame])
    if (!streamProcessor.current) processor.dispose()
    const error = errors[0]?.error
    setResult(error ? { state: 'error', error } : { state: 'fixed' })
  }

  const activeFrame = state === 'fixed' ? fixedFrame : invalidFrame
  const displayedPayload = mode === 'batch' ? [create, activeFrame] : activeFrame
  const codeLabel =
    mode === 'batch'
      ? state === 'fixed'
        ? '已验证的完整批次'
        : '待校验的完整批次'
      : state === 'fixed'
        ? '补发的修正消息'
        : '待校验的组件更新'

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
          <ToggleGroupItem value="stream">逐条发送</ToggleGroupItem>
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
          {state === 'ready' ? '校验错误消息' : state === 'error' ? '把数字改成文字并重试' : '重新开始'}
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
              ? '先在临时区域检查整组消息。修正后，重新验证整组。'
              : '创建区域已成功。修正后，只补发那条组件更新。'}
          </p>
          {result.state === 'error' && (
            <div className="retry-diagnostic text-sm" data-result="error">
              <code>{result.error.code}</code>
              {'path' in result.error && <code>{result.error.path}</code>}
              <p>
                {result.error.code === 'VALIDATION_FAILED' && result.error.path === '/components/0/text'
                  ? 'Text 的 text 属性收到了数字 680。这里可以用文字或数据绑定。'
                  : result.error.message}
              </p>
            </div>
          )}
          {result.state === 'fixed' && (
            <p data-result="fixed">
              {mode === 'batch'
                ? '校验通过。完整批次可以发布。'
                : '校验通过。新组件已写入之前创建的区域。'}
            </p>
          )}
        </Card>
      </div>
    </div>
  )
}
