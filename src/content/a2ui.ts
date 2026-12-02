import { chapterSlides } from './types'

export const a2ui = chapterSlides('a2ui', [
  {
    id: 'a2ui-architecture',
    title: 'A2UI 总体结构',
    nav: '总体结构与职责',
    summary:
      '双方以共享组件目录（Catalog）为契约，通过有序 JSON 消息管理对话中的独立界面区域（Surface）。',
    visual: { kind: 'a2ui-overview' },
    notes: [
      '单个会话可并存多个 Surface，渲染器按 surfaceId 路由消息。组件定义与数据模型分离存储，已绑定路径更新时无需重传布局。',
      '传输层与通道无关（SSE、WebSocket、MCP 等均可），只需保证消息有序分帧，并提供回传 action 与 error 的上行通道。v1.0 同时定义了跨端双向函数调用。',
    ],
    sources: ['a2uiOverview', 'catalogs', 'v1'],
  },
  {
    id: 'a2ui-messages',
    title: 'Surface 的生命周期与更新消息',
    nav: 'Surface 生命周期',
    visual: {
      kind: 'flow',
      items: [
        ['创建区域', 'createSurface · 声明区域标识 surfaceId 与默认组件目录 catalogId。'],
        ['定义组件', 'updateComponents · 下发扁平组件数组，父容器通过子组件 ID 声明层级。'],
        ['写入数据', 'updateDataModel · 按 JSON Pointer 写入初始模型，或局部更新单个字段。'],
        ['销毁区域', 'deleteSurface · 按 surfaceId 卸载对应区域并清理状态订阅。'],
      ],
    },
    notes: [
      '接下来的演示将组件定义与初始数据拆成两条消息投递，因此表单骨架会先于预算数值 680 出现；v1.0 也支持在 createSurface 中内联初始组件与数据。',
      '协议消息携带 version（"1.0"），每条消息仅包含单一顶层操作。删除 Surface 时，渲染器会同步取消该区域挂起的异步调用并释放节点订阅。',
    ],
    sources: ['v1', 'messages', 'processor'],
  },
  {
    id: 'react-lab',
    title: '差旅审批卡片的交互演示',
    nav: '动手演示',
    summary: '面板运行真实的 @a2ui/react 0.16.1 实例，通过分步消息驱动本项目适配的本地输入与按钮组件。',
    visual: { kind: 'lab' },
    notes: [
      '「摆放组件」与初始数据分步送达，骨架先于预算数值 680 出现；后续单独更新 /budget 或 /itinerary 时，其余字段与审批状态均原样保留。',
      '演示结构更新时，先把 920 手动改成其他值，再点「新增说明字段」。这条 updateComponents 增加输入框并更新父容器的子组件引用。说明只写入当前 Surface，审批动作仍读取预算。',
      '点击确认后，SDK 读取当前 /budget 生成 action 消息；演示捕获该消息后，依次向 /approval 写回「审批中…」与「已审批」，期间按钮随 @checks 规则自动禁用与恢复。',
    ],
    sources: ['react', 'processor', 'v1'],
  },
  {
    id: 'a2ui-example',
    title: '组件树中的扁平定义与 ID 引用',
    nav: '组件树与 ID 引用',
    visual: {
      kind: 'code',
      label: 'A2UI v1.0 · updateComponents',
      code: `{
  "version": "1.0",
  "updateComponents": {
    "surfaceId": "travel",
    "components": [
      { "id": "root", "component": "Column",
        "children": ["heading", "approve"] },
      { "id": "heading", "component": "Text",
        "text": "差旅审批" },
      { "id": "approve", "component": "Button",
        "child": "label", "variant": "primary" },
      { "id": "label", "component": "Text",
        "text": "确认并发送" }
    ]
  }
}`,
      items: [
        [
          '根节点约定',
          'Surface 默认以 id 为 root 的组件作为树起点；完整渲染要求各子节点可从 root 到达。',
          'panels',
        ],
        [
          '插槽与列表引用',
          '所有组件平铺在同一数组中，通过 children（列表）或 child（单子节点）按 ID 组装层级。',
          'list-tree',
        ],
        [
          '目录组件映射',
          'component 字段指向 Catalog 中注册的类型，经属性校验后交由宿主对应 React 组件渲染。',
          'component',
        ],
      ],
    },
    notes: [
      '演示中 Button 的文案本身也是一个独立的 Text 子节点（label），便于统一复用文本格式化与无障碍语义。',
      '列表容器除静态 ID 数组外，还可传入 { "componentId": "...", "path": "/items" } 模板对象，按数组长度动态展开子节点。',
    ],
    sources: ['messages', 'v1', 'resolver'],
  },
  {
    id: 'a2ui-flat-tree',
    title: '扁平组件树的流式解析与局部更新',
    nav: '扁平树与流式解析',
    summary: '嵌套 JSON 树须等外层括号闭合才能解析，扁平组件表则支持按节点流式到达与单点替换。',
    visual: {
      kind: 'cards',
      items: [
        [
          '先占位、后升级',
          '父容器先到达时，NodeResolver 为未送达的子 ID 建立 pending 占位；子组件到达后仅刷新对应父节点原地挂载。',
          'inbox',
        ],
        [
          '按 ID 单点替换',
          '微调文案或属性只需下发目标 ID 的组件项，不必重传外层容器与兄弟节点。',
          'pencil',
        ],
        [
          '父链成环断路',
          '解析器沿父链检查 (componentId, dataPath)，遇到循环引用时降级为占位节点并报错，防止无限递归。',
          'shield',
        ],
      ],
    },
    notes: [
      'React 渲染器的 ChildElement 遇到占位节点时暂返回 null，不阻塞已到达兄弟节点的显示。v1.0 更新已有组件时可省略 component 类型名；若类型或所属 Catalog 变化则销毁旧实例重建。',
      '成环检测对同一 (code, componentId, dataPath) 组合只发送一次 CYCLIC_REFERENCE 错误通知，待环路解除后再清除记录。',
    ],
    sources: ['v1', 'resolver', 'processor'],
  },
  {
    id: 'a2ui-pointer',
    title: 'JSON Pointer 与双向数据绑定',
    nav: '路径与双向绑定',
    summary: '组件属性通过 @path 指向数据模型路径；输入框与预览绑定同一路径即可自动同步。',
    visual: {
      kind: 'code',
      label: 'A2UI v1.0 · @path 数据绑定',
      code: `[
  {
    "id": "budget",
    "component": "TextField",
    "label": "预算（元）",
    "value": { "@path": "/budget" }
  },
  {
    "id": "budgetPreview",
    "component": "Text",
    "text": {
      "@call": "formatString",
      "args": { "value": "预算预览 · ¥\${/budget}" }
    }
  }
]`,
      items: [
        [
          '共享数据源',
          'updateDataModel 写入 /budget 后，输入框与预览文本同时读取最新预算，无需手动同步状态。',
          'eye',
        ],
        [
          '本地输入写回',
          '用户编辑输入框时，渲染器将新值原地写回 /budget，依赖该路径的受控函数随之重算。',
          'pencil',
        ],
        [
          '结构与数据解耦',
          '服务端推送改签或新预算时只需下发 updateDataModel，不必重新发送组件树定义。',
          'layers',
        ],
      ],
    },
    notes: [
      'v1.0 动态绑定与函数调用统一带 @ 前缀（@path、@call、@checks），旧版 v0.9.1 写作 path / call；RFC 6901 使用 ~0、~1 分别转义 ~ 和 /。',
      '本地输入默认只更新前端 DataModel，不会每敲一个字就发往服务端；提交时通过按钮 action.context 按路径收集当前值，或启用 sendDataModel 附带模型快照。',
    ],
    sources: ['data', 'pointer', 'binder'],
  },
  {
    id: 'a2ui-action-wire',
    title: '用户动作的上下文收集与回传',
    nav: '审批动作消息',
    visual: {
      kind: 'code',
      label: 'A2UI v1.0 · 出站 action 消息',
      code: `{
  "version": "1.0",
  "action": {
    "name": "approve_trip",
    "surfaceId": "travel",
    "sourceComponentId": "approve",
    "context": {
      "tripId": "sh-hz",
      "budget": "920"
    }
  }
}`,
      items: [
        [
          '语义化动作名',
          '服务端或 Agent 按 approve_trip 分发审批逻辑，与具体按钮样式和布局位置解耦。',
          'pointer',
        ],
        [
          '定位触发来源',
          'surfaceId 标识所属卡片区域，sourceComponentId 指向触发动作的组件 ID。',
          'panels',
        ],
        [
          '点击时求值快照',
          '按钮声明 context.budget 绑定 /budget；触发瞬间渲染器读取最新值 920 组装出站载荷。',
          'eye',
        ],
      ],
    },
    notes: [
      '完整出站消息还包含 ISO 时间戳 timestamp，可选携带 userMessage。动作配置除发送 event 外，也可调用本地注册函数（如 openUrl）。',
      '前端校验（@checks）仅用于即时交互反馈；接入真实后端时，服务端仍须独立校验操作人权限、行程归属、金额上限与幂等防重。',
    ],
    sources: ['actions', 'messages', 'binder'],
  },
  {
    id: 'a2ui-validation',
    title: '模型生成约束与校验自愈闭环',
    nav: '生成约束与错误自愈',
    visual: {
      kind: 'code',
      label: 'A2UI v1.0 · 出站 error 消息',
      code: `{
  "version": "1.0",
  "error": {
    "code": "VALIDATION_FAILED",
    "surfaceId": "travel",
    "path": "/components/1/component",
    "message": "Unknown component type 'Badge'..."
  }
}`,
      items: [
        [
          'Catalog Schema 约束',
          '客户端导出支持的 Catalog 清单或内联 JSON Schema，供服务端提示词与受限解码约束模型输出。',
          'layers',
        ],
        [
          '两阶段原子校验',
          'MessageProcessor 先全量校验组件属性与引用图，通过后才批量写入；任一节点违规即整批丢弃，保留原界面。',
          'shield',
        ],
        [
          '错误路径回传自愈',
          '校验失败时按 JSON Pointer 标出出错字段回传 Agent，驱动下一轮推理定向修正。',
          'repeat',
        ],
      ],
    },
    notes: [
      'MessageProcessor.getRendererCapabilities 可导出 supportedCatalogIds；包含宿主私有组件时开启 includeInlineCatalogs，由 SDK 将组件 Zod 定义序列化为标准 Catalog JSON Schema。',
      '严格校验（STRICT_VALIDATION）同时检查根组件 root 是否存在、引用是否悬空、父子白名单（UNALLOWED_PARENT / UNALLOWED_CHILD）以及对象深度（上限 50）与函数嵌套深度（上限 5）。',
    ],
    sources: ['catalogs', 'v1', 'processor'],
  },
])
