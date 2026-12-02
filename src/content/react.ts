import { chapterSlides } from './types'

export const reactSlides = chapterSlides('react', [
  {
    id: 'react-entry',
    title: 'React 中的消息处理与 Surface 渲染',
    visual: {
      kind: 'code',
      label: 'React · 接入片段',
      language: 'typescript',
      code: `// 会话初始化
const processor = new MessageProcessor([catalog])
// 收到消息时使用同一个处理器
processor.processMessages(messages)

// React 渲染当前区域
const surface = processor.model.getSurface("travel")
return surface
  ? <A2uiSurface surface={surface} />
  : null`,
      items: [
        ['消息处理器更新模型', 'MessageProcessor 按消息修改组件定义或数据模型。', 'inbox'],
        ['Surface 渲染', 'A2uiSurface 根据组件 ID 找到子节点，并用 Catalog 中的实现渲染。', 'layers'],
      ],
    },
    notes: [
      '示例省略了 import 和生命周期管理。每个会话创建一个 processor。React 订阅 onSurfaceCreated 和 onSurfaceDeleted 来维护区域列表，在卸载时清理订阅和处理器。区域内部的数据更新由 A2uiSurface 处理。',
      'A2uiSurface 为已提交的区域建立 NodeResolver。解析器把扁平组件表转成树，遇到尚未到达的子组件可先占位。',
    ],
    sources: ['react', 'surface', 'resolver'],
  },
  {
    id: 'react-resolution',
    title: '组件结构与业务数据的更新',
    nav: '结构与数据更新',
    visual: {
      kind: 'table',
      headers: ['变更场景', '更新方式', '渲染结果'],
      rows: [
        [
          '卡片新增说明',
          'updateComponents',
          '组件列表和引用关系发生变化。NodeResolver 从 root 解析新增节点，React 渲染说明文字。',
        ],
        [
          '预算从 680 变为 920',
          'updateDataModel 写入 /budget',
          '输入框和预览读取新的预算值，组件定义保持原样。手动编辑输入框也会写回同一路径。',
        ],
        [
          '审批状态更新',
          'updateDataModel 写入 /approval',
          '确认按钮发出 action 后，业务侧先后向 /approval 写入「审批中…」与「已审批」，按钮随 @checks 联动禁用与恢复。',
        ],
        [
          '行程改签',
          'updateDataModel 写入 /itinerary',
          '只更新行程。预算框和审批状态继续读取各自绑定的地址。',
        ],
      ],
    },
    notes: [
      '改签只更新行程，已编辑的预算仍保存在 SurfaceModel 中。布局定义与业务数据分别存储，节点通过绑定关系读取组件属性所需的数据。',
      'React 订阅根节点来感知根结构变化，也在节点层订阅解析后的 props。子结构变化也可由父节点的 props 信号通知，不能把每次布局更新都等同于替换整个根节点。',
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
      label: '@a2ui/react · 节点属性桥接（简化源码）',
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
    title: 'TextField 与自定义 Input 的适配',
    visual: {
      kind: 'code',
      label: 'React · 演示中的文本输入实现（简化）',
      language: 'typescript',
      code: `const TextField = createComponentImplementation(
  TextFieldApi,
  ({ props }) => (
    <Input
      value={props.value ?? ""}
      onValueChange={props.setValue}
    />
  ),
)`,
      items: [
        [
          '输入控件',
          '保留 TextField 在 Catalog 里的属性定义，用团队的 Input 处理显示、焦点和输入。',
          'component',
        ],
        ['数据读写', '渲染器把解析出的值和 setValue 传给组件，Input 的输入事件写回原地址。', 'repeat'],
        [
          '组件注册',
          'MessageProcessor 使用注册了该实现的 Catalog。渲染器据此找到 TextField 对应的组件。',
          'layers',
        ],
      ],
    },
    notes: [
      '可在本项目的 a2ui-catalog.tsx 查看完整实现，包括 label、错误提示和 accessibilityRef。当前依赖通过项目的 pnpm 补丁暴露基础组件 API。新增自有组件时可以按官方 README 自行定义 API。',
      '需要跨端时，每个目标端都要实现相应 Catalog 中的组件语义。上线前重点验证键盘、屏幕阅读器和不可信数据的属性约束。',
    ],
    sources: ['react', 'adapter', 'catalogs'],
  },
])
