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
      '同一会话中多张业务卡片并存时，按各自的 surfaceId 分别挂载 A2uiSurface，区域之间的数据模型与节点树彼此隔离。',
    ],
    sources: ['react', 'surface', 'processor'],
  },
  {
    id: 'react-resolution',
    title: '从协议模型到 React 视图的渲染管线',
    nav: '内部渲染管线',
    summary: '核心解析与求值下沉在无关框架的 web_core 中，@a2ui/react 仅负责末端的节点订阅与组件挂载。',
    visual: {
      kind: 'flow',
      items: [
        ['SurfaceModel', '分仓持有原始组件字典（ComponentsModel）与 JSON 数据模型（DataModel）。'],
        ['NodeResolver', '从 root 解析子组件 ID 与列表模板，生成带数据作用域的 ComponentNode 树。'],
        [
          'GenericBinder',
          '按组件 Schema 将 @path、@call、@checks 与 action 求值为普通属性写入 node.props。',
        ],
        ['React 视图层', '各节点订阅自身快照，容器经 buildChild(id) 递归挂载业务组件并关联无障碍属性。'],
      ],
    },
    notes: [
      'GenericBinder 通过扫描组件 Zod Schema 自动生成属性行为树（STATIC、DYNAMIC、ACTION、STRUCTURAL、CHECKABLE），无需为每种组件硬编码绑定逻辑。',
      '@a2ui/react 将注册组件包装在 display: contents 的宿主元素（ReactWcHost）内以复用 web_core 的 ARIA 绑定（bindHostAccessibility），再通过 React Portal 渲染组件内容。',
    ],
    sources: ['resolver', 'binder', 'surface'],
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
