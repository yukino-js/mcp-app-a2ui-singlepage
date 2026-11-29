import { LitElement } from 'lit'
import { customElement, state } from 'lit/decorators.js'
import { A2uiSurface, type ReactCatalogComponent } from '@a2ui/react'
import { injectStyles } from '@a2ui/react/styles'
import { MessageProcessor, type SurfaceModel } from '@a2ui/web_core'
import { basicCatalog } from '@a2ui/web_core/catalogs/basic/v1'
import { createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { icon } from './icons'
import './code-block'

const surfaceId = 'travel'
const version = '1.0' as const
const create = { version, createSurface: { surfaceId, catalogId: basicCatalog.id } }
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
        action: { event: { name: 'approve_trip', context: { budget: { '@path': '/budget' } } } },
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
        value: '已更新行程 · 上海 → 苏州',
      },
    },
  },
]

const stringify = (value: unknown) => JSON.stringify(value, null, 2)

@customElement('deck-a2ui-lab')
export class A2uiLab extends LitElement {
  @state() private accessor step = 0
  @state() private accessor action = ''
  @state() private accessor failure = ''
  private root?: Root
  private processor?: MessageProcessor<ReactCatalogComponent>
  private mountedSurface?: SurfaceModel<ReactCatalogComponent>

  createRenderRoot() {
    return this
  }

  connectedCallback() {
    super.connectedCallback()
    injectStyles()
    this.processor = this.makeProcessor()
  }

  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
    this.mountedSurface = undefined
    this.processor?.dispose()
    this.processor = undefined
    super.disconnectedCallback()
  }

  protected updated() {
    const mount = this.querySelector('.a2ui-mount')
    if (!mount) return
    this.root ??= createRoot(mount)
    const surface = this.processor?.model.getSurface(surfaceId)
    if (surface === this.mountedSurface) return
    this.mountedSurface = surface
    this.root.render(surface ? createElement(A2uiSurface, { surface }) : null)
  }

  private makeProcessor() {
    return new MessageProcessor<ReactCatalogComponent>([basicCatalog], undefined, {
      unifiedOutbound: true,
      outboundListener: (message) => {
        this.action = stringify(message)
      },
    })
  }

  private send() {
    const frame = frames[this.step]
    if (!frame || !this.processor) return
    const errors = this.processor.processMessagesWithErrors(frame.message)
    this.failure = errors.length ? stringify(errors[0]) : ''
    if (!errors.length) this.step++
  }

  private reset() {
    this.processor?.dispose()
    this.processor = this.makeProcessor()
    this.step = 0
    this.action = ''
    this.failure = ''
  }

  render() {
    const current = frames[this.step]
    const displayed = current ?? frames.at(-1)!
    return (
      <div class="lab-layout">
        <div class="lab-input">
          <div class="widget-controls">
            <button class="action-button" disabled={!current} onClick={() => this.send()}>
              {icon('send', 15)}
              {current ? current.label : '已投递全部消息'}
            </button>
            <button class="soft-button" onClick={() => this.reset()}>
              {icon('reset', 15)}重置
            </button>
          </div>
          <deck-code
            class="lab-code"
            code={stringify(displayed.message)}
            label={current ? '待发送消息' : '最后一条消息'}
          ></deck-code>
        </div>
        <div class="lab-output">
          <div class="panel-label">
            {icon('panels', 15)}React Surface <span class="ml-auto mono">{this.step} / 4</span>
          </div>
          <div class="a2ui-mount"></div>
          {this.step < 2 ? (
            <p class="lab-placeholder" role="status">
              {this.step === 0 ? '等待创建 Surface' : '等待组件图'}
            </p>
          ) : null}
          {this.failure ? (
            <pre class="lab-event" role="alert">
              {this.failure}
            </pre>
          ) : null}
          <div class="lab-outbound">
            <div class="panel-label">{icon('arrow-up-right', 14)}Renderer → Agent</div>
            <pre class="lab-event" aria-live="polite">
              {this.action || '暂无消息'}
            </pre>
          </div>
        </div>
      </div>
    )
  }
}

const invalidFrame = {
  version,
  updateComponents: { surfaceId, components: [{ id: 'root', component: 'Text', text: 680 }] },
}
const fixedFrame = {
  version,
  updateComponents: { surfaceId, components: [{ id: 'root', component: 'Text', text: '预算 ¥680' }] },
}

@customElement('deck-retry')
export class DeckRetry extends LitElement {
  @state() private accessor mode: 'batch' | 'stream' = 'batch'
  @state() private accessor state: 'ready' | 'error' | 'fixed' = 'ready'
  @state() private accessor report = ''
  private processor?: MessageProcessor

  createRenderRoot() {
    return this
  }

  disconnectedCallback() {
    this.processor?.dispose()
    this.processor = undefined
    super.disconnectedCallback()
  }

  private reset(mode = this.mode) {
    this.processor?.dispose()
    this.processor = undefined
    this.mode = mode
    this.state = 'ready'
    this.report = ''
  }

  private validate() {
    const processor = new MessageProcessor([basicCatalog], undefined, { reportErrorsOnly: true })
    if (this.mode === 'stream') {
      processor.processMessagesWithErrors(create)
      this.processor = processor
    }
    const errors = processor.processMessagesWithErrors(
      this.processor ? invalidFrame : [create, invalidFrame],
    )
    if (!this.processor) processor.dispose()
    this.report = errors.length ? stringify(errors[0]) : '校验通过'
    this.state = 'error'
  }

  private repair() {
    const processor =
      this.processor ?? new MessageProcessor([basicCatalog], undefined, { reportErrorsOnly: true })
    const errors = processor.processMessagesWithErrors(
      this.processor ? fixedFrame : [create, fixedFrame],
    )
    if (!this.processor) processor.dispose()
    this.report = errors.length ? stringify(errors[0]) : '校验通过'
    this.state = 'fixed'
  }

  render() {
    return (
      <div class="retry-layout">
        <div class="widget-controls">
          <div class="segmented" role="group" aria-label="重试模式">
            <button aria-pressed={String(this.mode === 'batch')} onClick={() => this.reset('batch')}>
              完整批次
            </button>
            <button aria-pressed={String(this.mode === 'stream')} onClick={() => this.reset('stream')}>
              渐进投递
            </button>
          </div>
          <button
            class="action-button"
            onClick={() =>
              this.state === 'ready'
                ? this.validate()
                : this.state === 'error'
                  ? this.repair()
                  : this.reset()
            }
          >
            {this.state === 'ready' ? '校验错误消息' : this.state === 'error' ? '应用修正' : '重新实验'}
          </button>
        </div>
        <div class="retry-panes">
          <deck-code
            code={stringify(this.state === 'fixed' ? fixedFrame : invalidFrame)}
            label={this.state === 'fixed' ? '预设修正' : '待校验消息'}
          ></deck-code>
          <div class="retry-report" aria-live="polite">
            <div class="panel-label">
              {icon('shield', 15)}
              校验结果
            </div>
            <p>
              {this.mode === 'batch'
                ? '出错时丢弃候选状态，再验证完整候选批次。'
                : '保留已创建的 Surface，在原状态上补发修正。'}
            </p>
            {this.report ? <pre class="lab-event">{this.report}</pre> : null}
          </div>
        </div>
      </div>
    )
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'deck-a2ui-lab': A2uiLab
    'deck-retry': DeckRetry
  }
}
