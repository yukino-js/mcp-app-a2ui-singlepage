import { chapterSlides } from './types'

export const reactSlides = chapterSlides('react', [
  {
    id: 'react-entry',
    title: 'React 中的消息处理与 Surface 挂载',
    nav: '消息处理与挂载',
    visual: {
      kind: 'code',
      label: '@a2ui/react · 会话初始化与挂载',
      language: 'typescript',
      code: `// 1. 按会话创建消息处理器并注入组件目录
const processor = new MessageProcessor([travelCatalog])

// 2. 收到流式或增量消息时投递给同一实例
processor.processMessages(messages)

// 3. 按 surfaceId 取出模型并交给 React 渲染
const surface = processor.model.getSurface("travel")
return surface ? <A2uiSurface surface={surface} /> : null`,
      items: [
        [
          '会话级状态管理',
          'MessageProcessor 校验消息并维护多个 SurfaceModel，宿主通过订阅生命周期事件增删卡片。',
          'inbox',
        ],
        [
          '声明式组件树挂载',
          'A2uiSurface 在内部创建 NodeResolver，将扁平组件表解析为节点树并交由 Catalog 组件渲染。',
          'layers',
        ],
      ],
    },
    notes: [
      '实际接入时通过 processor.onSurfaceCreated 与 onSurfaceDeleted 同步当前活跃的 Surface 列表，组件卸载时调用 processor.dispose() 释放订阅与挂起的 RPC 调用。',
      'A2uiSurface 内部用 Web Component 宿主包装器配合 React Portal 管理无障碍属性（@accessibility）与子节点焦点关联，业务层只需挂载单个组件。',
    ],
    sources: ['react', 'surface', 'processor'],
  },
  {
    id: 'react-resolution',
    title: '组件结构与业务数据的分治更新',
    nav: '结构与数据更新',
    visual: {
      kind: 'table',
      headers: ['变更场景', '下发消息', '前端解析与渲染行为'],
      rows: [
        [
          '卡片新增说明节点',
          'updateComponents',
          '父容器引用关系变化，NodeResolver 为新增 ID 创建节点并挂载说明文本，其余已挂载节点保持原实例。',
        ],
        [
          '预算从 680 改为 920',
          'updateDataModel 写入 /budget',
          '组件树结构不变；绑定 /budget 的输入框与预览文本收到变更并刷新，用户手动输入也写回同一路径。',
        ],
        [
          '提交后审批状态流转',
          'updateDataModel 写入 /approval',
          '状态节点依次展示「审批中…」与「已审批」，确认按钮随 @checks 对 /approval/pending 的求值自动禁用与恢复。',
        ],
        [
          '差旅行程单独改签',
          'updateDataModel 写入 /itinerary',
          '仅唤醒行程文本节点；用户先前修改过的预算与当前审批状态继续保留在 SurfaceModel 中。',
        ],
      ],
    },
    notes: [
      '传统整卡重生成方案在服务端改签时容易覆盖用户未提交的本地输入；A2UI 将组件定义（ComponentsModel）与业务数据（DataModel）解耦，按 JSON Pointer 局部合并。',
      '只有根组件被替换或移除时才会触发 A2uiSurface 顶层重绘，常规字段与局部子节点变更均下沉到对应节点处理。',
    ],
    sources: ['resolver', 'surface', 'nodeView'],
  },
  {
    id: 'react-signals',
    title: '按路径精准更新与 React 节点订阅',
    nav: '节点精准订阅',
    summary:
      '业务组件只接收普通 props；底层由 web_core 的路径级 Signal 追踪字段依赖，再经 useSyncExternalStore 桥接 React。',
    visual: {
      kind: 'code',
      label: '@a2ui/react · 节点属性订阅',
      language: 'typescript',
      code: `// 1. web_core 按路径更新数据模型
surface.dataModel.set("/budget", "920")

// 2. React 节点层桥接 node.props Signal
const subscribe = (onChange) =>
  effect(() => {
    getValue(node.props)
    onChange()
  })
const snapshot = () => peekValue(node.props)
const props = useSyncExternalStore(subscribe, snapshot)`,
      items: [
        [
          '跨框架状态核心',
          'DataModel 与 GenericBinder 用 Signal 维护路径依赖，供 React、Lit、Angular 等渲染器共用同一套绑定逻辑。',
          'layers',
        ],
        [
          '按字段局部唤醒',
          '写入 /budget 只重算依赖该路径的节点属性；未绑定该字段的行程与标题节点保持原快照引用，不触发重渲染。',
          'list-tree',
        ],
        [
          '外部存储桥接',
          '节点收到变更通知后由 React 读取 peekValue 快照并调度提交，自定义组件内部无需感知 Signal。',
          'workflow',
        ],
      ],
    },
    notes: [
      '本演示基于 @a2ui/react 与 @a2ui/web_core 0.16.1（内部使用 @preact/signals-core）。兼容层在 React 18+ 优先调用原生 useSyncExternalStore，React 17 回退包内实现。',
      'A2uiSurface 顶层仅订阅 resolver.rootNode 感知根结构替换；节点层的 useNodeView 各自订阅 node.props，NodeResolver.materialize 会对未变属性保持引用恒等（Object.is），避免无关子树渲染。',
      'DataModel.getSignal(path) 在路径写入时会同步通知受影响的父路径与子路径，因此绑定具体字段通常比绑定整份根对象唤醒范围更窄。',
    ],
    sources: ['nodeView', 'binder', 'model', 'externalStore'],
  },
  {
    id: 'react-catalog',
    title: '将协议组件适配到自有设计系统',
    nav: '自定义组件适配',
    visual: {
      kind: 'code',
      label: '@a2ui/react · TextField 组件适配',
      language: 'typescript',
      code: `const TextField = createComponentImplementation(
  TextFieldApi,
  ({ props, accessibilityRef, validationErrorsRef }) => (
    <div className="a2ui-field">
      <Label>{props.label}</Label>
      <Input
        ref={accessibilityRef}
        value={props.value ?? ""}
        onValueChange={props.setValue}
      />
      {props.validationErrors?.length ? (
        <p ref={validationErrorsRef}>{props.validationErrors[0]}</p>
      ) : null}
    </div>
  ),
)`,
      items: [
        [
          '复用协议契约与自有控件',
          '保留 TextFieldApi 的标准属性 Schema，内部替换为团队现有的 shadcn Input 与 Label 组件。',
          'component',
        ],
        [
          '自动注入读写与校验态',
          'Binder 将 @path 解析为 value 与 setValue，将 @checks 汇总为 isValid 与 validationErrors 直接传入。',
          'repeat',
        ],
        [
          '无障碍引用透传',
          '绑定 accessibilityRef 与 validationErrorsRef 后，SDK 自动关联 ARIA 标签与错误提示。',
          'shield',
        ],
      ],
    },
    notes: [
      '完整实现见本项目 src/components/a2ui-catalog.tsx（通过 pnpm 补丁导出 web_core 的 v1 基础组件 API）。扩展业务专属组件时，只需用 Zod 定义 Schema 并注册进自定义 Catalog。',
      '跨 Web 与移动端复用同一套 Agent 输出时，各端分别用本地组件库实现相同 Catalog ID 下的组件语义，并在上线前核对不可信输入与链接协议过滤（sanitizeMediaUrl）。',
    ],
    sources: ['react', 'adapter', 'catalogs'],
  },
])
