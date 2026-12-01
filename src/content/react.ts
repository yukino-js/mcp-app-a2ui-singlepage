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
    title: 'React 对节点属性的订阅',
    summary: 'Signal 表示一个可订阅的值。渲染器用它追踪组件属性依赖的数据。',
    visual: {
      kind: 'code',
      label: '节点订阅 · 简化源码',
      language: 'typescript',
      code: `const subscribe = (onChange) =>
  effect(() => {
    getValue(node.props)
    onChange()
  })

const snapshot = () => peekValue(node.props)
const props = useSyncExternalStore(subscribe, snapshot)`,
      items: [
        ['写入 /budget', '输入框调用 setValue，把新预算写回数据模型。', 'pencil'],
        ['节点属性变化', 'GenericBinder 重新求值，依赖预算的节点属性发生变化。', 'repeat'],
        ['React 收到通知', '节点订阅通知 React 读取新快照，输入框和预览显示当前值。', 'eye'],
      ],
    },
    notes: [
      'getValue 在 effect 中建立依赖。节点属性变化时，React 收到通知，再通过 peekValue 读取当前快照。',
      'A2uiSurface 的订阅用 effect 读取 resolver.rootNode，getSnapshot 用 peekValue 取当前根节点。节点层的 useNodeView 则把 binder 的 props 订阅接到 useSyncExternalStore，因此根结构订阅和属性更新分别有入口。',
      '只改 /budget 时不会重新发送组件定义。受影响的绑定会重新求值，不等于 React 应用对任何无关渲染都有性能保证。',
      '版本基线：本演示使用 @a2ui/react 和 @a2ui/web_core 0.16.1。兼容实现对 React 18+ 优先用原生 useSyncExternalStore，对 React 17 使用包内实现。',
    ],
    sources: ['surface', 'nodeView', 'binder'],
  },
  {
    id: 'react-signal-scope',
    title: 'Signal 的变更通知与订阅范围',
    nav: 'Signal 的更新范围',
    visual: {
      kind: 'code',
      label: '@a2ui/web_core · 对象与路径',
      language: 'typescript',
      code: `const form = signal({ budget: "680" })
effect(() => console.log(getValue(form).budget))

getValue(form).budget = "920"     // 原地修改，无通知
setValue(form, { budget: "920" }) // 换对象，有通知

// 在 A2UI 数据模型中按路径更新
surface.dataModel.set("/budget", "920")`,
      items: [
        ['浅层响应式', 'Signal 追踪自己持有的值。对象字段原地修改时，订阅者收不到通知。', 'eye'],
        [
          '按字段订阅',
          '输入框和预览各自订阅 /budget；相比把整张卡状态放在父组件 state 触发整树重渲染，路径信号只唤醒依赖该字段的节点。',
          'list-tree',
        ],
        [
          'React Fiber 的职责',
          'Signal 提供变更通知。React 收到节点的新快照，再安排渲染和提交。',
          'workflow',
        ],
      ],
    },
    notes: [
      '示例中，替换对象后 effect 会再次执行。这里使用 web_core 0.16.1 的默认实现，Signal 由 @preact/signals-core 提供。',
      'DataModel.getSignal(path) 为数据路径提供 Signal。set 更新时也会处理受影响的父路径和子路径。绑定整份对象通常会比绑定单一字段收到更多变化。',
      'React 也可以用状态下沉、拆分订阅或 memo 收窄更新。A2UI 把这种依赖关系放在数据绑定层，由 useSyncExternalStore 连接 React。具体性能还取决于订阅数量、快照稳定性和实际渲染成本。',
    ],
    sources: ['signalCore', 'model', 'reactRender', 'externalStore'],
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
