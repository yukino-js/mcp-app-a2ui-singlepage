import { chapterSlides } from './types'

export const reactSlides = chapterSlides('react', [
  {
    id: 'react-entry',
    title: '接到 React，先从两步开始',
    visual: {
      kind: 'code',
      label: 'React · 接入片段',
      language: 'typescript',
      code: `// 会话接收消息时调用
const processor = new MessageProcessor([catalog])
processor.processMessages(messages)

// 取出当前区域，交给 React
const surface = processor.model.getSurface("travel")
return surface
  ? <A2uiSurface surface={surface} />
  : null`,
      items: [
        ['消息处理器更新模型', 'MessageProcessor 按消息修改组件定义或数据模型。', 'inbox'],
        [
          '区域组件负责渲染',
          'A2uiSurface 根据组件 ID 找到子节点，并用 Catalog 中的实现渲染。',
          'layers',
        ],
      ],
    },
    notes: [
      '片段省去了 import 和生命周期。实际接入应在会话生命周期建立 processor，订阅 onSurfaceCreated / onSurfaceDeleted 后更新 React 持有的区域列表，并在卸载时清理。单个区域内部数据更新由 A2uiSurface 接手。',
      'A2uiSurface 为已提交的区域建立 NodeResolver。解析器把扁平组件表转成树，遇到尚未到达的子组件可先占位。',
    ],
    sources: ['react', 'surface', 'resolver'],
  },
  {
    id: 'react-resolution',
    title: '改布局和改预算，走两条更新路径',
    nav: '结构和数据分别怎样更新',
    visual: {
      kind: 'table',
      headers: ['想改什么', '进入哪里', '渲染器处理什么'],
      rows: [
        [
          '卡片里加一条说明',
          'updateComponents',
          '改组件列表及引用。NodeResolver 从 root 找到新增节点，React 把它画出来。',
        ],
        [
          '预算从 680 变为 920',
          '输入框写入 /budget',
          '保留现有组件定义。渲染器重新计算读取 /budget 的属性，比如预览文字。',
        ],
        [
          '智能体确认审批',
          'updateDataModel 写入 /approval',
          '点击后发出 action，短暂显示审批中。收到回复后，状态变为已审批。',
        ],
        [
          '智能体改签行程',
          'updateDataModel 写入 /itinerary',
          '只更新行程。预算框和审批状态继续读取各自绑定的地址。',
        ],
      ],
    },
    notes: [
      '用演示中的改签操作，引导观众解释预算为何保留。布局定义与业务值存在 SurfaceModel 的不同模型中，节点依赖把数据值连到组件属性。',
      'React 订阅根节点来感知根结构变化，也在节点层订阅解析后的 props。子结构变化也可由父节点的 props 信号通知，不能把每次布局更新都等同于替换整个根节点。',
    ],
    sources: ['resolver', 'surface', 'nodeView'],
  },
  {
    id: 'react-signals',
    title: 'React 怎样知道要刷新预算预览？',
    summary: 'Signal 可以理解为可订阅的值。渲染器用它来追踪组件依赖了哪些数据。',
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
      '先从右侧的预算变化讲起，再指代码的 getValue 和 peekValue：前者在 effect 里记录依赖，后者让 React 读取快照。结合前一页回顾根节点和属性分别订阅什么。',
      'A2uiSurface 的订阅用 effect 读取 resolver.rootNode，getSnapshot 用 peekValue 取当前根节点。节点层的 useNodeView 则把 binder 的 props 订阅接到 useSyncExternalStore，因此根结构订阅和属性更新分别有入口。',
      '只改 /budget 时不会重新发送组件定义。受影响的绑定会重新求值，不等于 React 应用对任何无关渲染都有性能保证。',
      '版本基线：本演示使用 @a2ui/react 和 @a2ui/web_core 0.16.1。兼容实现对 React 18+ 优先用原生 useSyncExternalStore，对 React 17 使用包内实现。',
    ],
    sources: ['surface', 'nodeView', 'binder'],
  },
  {
    id: 'react-signal-scope',
    title: 'Signal 的浅层响应式，省在哪里？',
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
          '缩小更新入口',
          '输入框和预览可以各自订阅预算。把整张卡的数据放在父组件时，更新通常从父组件发起。',
          'list-tree',
        ],
        [
          'React Fiber 继续负责渲染',
          'Signal 提供变更通知。React 收到节点的新快照，再安排渲染和提交。',
          'workflow',
        ],
      ],
    },
    notes: [
      '先请观众猜哪一行会让 effect 再打印一次。示例针对本演示的默认实现，web_core 0.16.1 由 @preact/signals-core 提供 Signal。',
      'DataModel.getSignal(path) 为数据路径提供 Signal。set 更新时也会处理受影响的父路径和子路径。绑定整份对象通常会比绑定单一字段收到更多变化。',
      'React 也可以用状态下沉、拆分订阅或 memo 收窄更新。A2UI 把这种依赖关系放在数据绑定层，由 useSyncExternalStore 连接 React。具体性能还取决于订阅数量、快照稳定性和实际渲染成本。',
    ],
    sources: ['signalCore', 'model', 'reactRender', 'externalStore'],
  },
  {
    id: 'react-catalog',
    title: '把预算字段接到团队自己的 Input',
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
          '补齐实现',
          '保留 TextField 在 Catalog 里的属性定义，用团队的 Input 处理显示、焦点和输入。',
          'component',
        ],
        ['接上读写', '渲染器把解析出的值和 setValue 传给组件，Input 的输入事件写回原地址。', 'repeat'],
        [
          '注册到 Catalog',
          '把实现交给 MessageProcessor。收到 TextField 定义时，渲染器就能找到它。',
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
