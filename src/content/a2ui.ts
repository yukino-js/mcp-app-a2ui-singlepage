import { chapterSlides } from './types'

export const a2ui = chapterSlides('a2ui', [
  {
    id: 'a2ui-architecture',
    title: 'A2UI 总体结构',
    visual: { kind: 'a2ui-overview' },
    notes: [
      '一个对话可以包含多个 Surface。渲染器按 surfaceId 把消息送到目标区域。组件定义和数据模型可以分别更新，已绑定的组件会随数据变化刷新。',
      '用户触发配置好的动作后，渲染器可以随动作名称回传上下文。Agent 处理后可继续发消息更新同一个 Surface。v1.0 还定义了双向函数调用。',
      '这里统一使用 v1.0 消息。传输由应用选择，需满足有序分帧，并提供交互所需的回程与元数据通道。',
    ],
    sources: ['a2uiOverview', 'catalogs', 'messages'],
  },
  {
    id: 'a2ui-messages',
    title: 'Surface 的生命周期与更新消息',
    visual: {
      kind: 'flow',
      items: [
        ['创建区域', 'createSurface · 指定组件目录和区域标识 surfaceId。'],
        ['定义组件', 'updateComponents · 父组件通过 ID 引用子组件，例如 root 引用预算框和按钮。'],
        ['写入数据', 'updateDataModel · 按路径写入初始数据，或单独局部更新某个字段。'],
        ['移除区域', 'deleteSurface · 用同一个 surfaceId 关闭卡片。'],
      ],
    },
    notes: [
      '在接下来的演示里，组件定义和预算数据分两次到达，因此输入框会先于预算值出现。',
      '组件定义是扁平列表，父组件用 ID 引用子组件，根组件 ID 是 root。v1.0 也可以在 createSurface 里内联初始组件和数据，演示拆开投递以观察每步变化。',
      '协议消息带 version，每条只承载一个操作。更新已有组件时，v1.0 允许省略组件类型来表达属性更新，具体合并行为以规范与目标 SDK 为准。',
    ],
    sources: ['v1', 'messages', 'processor'],
  },
  {
    id: 'react-lab',
    title: '差旅审批卡片的交互演示',
    nav: '动手演示',
    summary: '面板运行真实的 @a2ui/react 0.16.1 实例，通过预设消息驱动本项目封装的本地输入与按钮组件。',
    visual: { kind: 'lab' },
    notes: [
      '「摆放组件」与初始数据分步送达，骨架先于预算数值 680 出现；后续单独更新 /budget 或 /itinerary 时，其余字段与已审批状态均原样保留。',
      '点击确认后，SDK 读取当前 /budget 生成 action 消息；演示逻辑捕获该消息后，先后向 /approval 写回「审批中…」与「已审批」，也可继续发送 deleteSurface 观察卸载。',
      '演示的 Text、Column、TextField 和 Button 映射到本项目的 React 组件，并通过项目内的 web_core 补丁导出基础组件 API。',
    ],
    sources: ['react', 'processor', 'v1'],
  },
  {
    id: 'a2ui-example',
    title: '组件树中的 ID 引用',
    nav: '组件树与 ID 引用',
    visual: {
      kind: 'code',
      label: 'v1.0 · updateComponents',
      code: `{
  "version": "1.0",
  "updateComponents": {
    "surfaceId": "travel",
    "components": [
      { "id": "root", "component": "Column",
        "children": ["heading"] },
      { "id": "heading", "component": "Text",
        "text": "差旅审批" }
    ]
  }
}`,
      items: [
        ['目标区域', '更新发给已创建的 travel 区域。', 'panels'],
        ['父子关系', 'root 是一个 Column。children 数组记录子组件的 ID 和排列顺序。', 'list-tree'],
        ['组件渲染', '找到 heading 后，React 用注册的 Text 显示「差旅审批」。', 'component'],
      ],
    },
    notes: [
      '这段定义渲染为一列，其中只有一个标题。heading 单独定义，后续可以按同一 ID 更新；业务数据通过 updateDataModel 单独更新。',
      '这条消息可在已创建 travel 区域后发送。初始布局通过 ID 串起，完整树还要满足根节点、引用关系和 Catalog 字段校验。',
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
    title: '预算输入框与预览的数据绑定',
    summary: 'JSON Pointer 标识数据模型中的路径。输入框和预览都绑定到 /budget，共享当前预算值。',
    visual: {
      kind: 'code',
      label: 'v1.0 · 组件定义片段',
      code: `[
  {
    "id": "budget",
    "component": "TextField",
    "label": "预算（元）",
    "value": { "@path": "/budget" }
  },
  {
    "id": "preview",
    "component": "Text",
    "text": { "@path": "/budget" }
  }
]`,
      items: [
        ['读取预算', '如果数据是 { "budget": "680" }，两个组件都会读到 680。', 'eye'],
        ['输入写回', '用户手动输入 900 时，渲染器将新值写入 /budget，预览随之更新。', 'pencil'],
        [
          '结构与数据解耦',
          '服务端推送新预算时只需发送 updateDataModel，不必重新下发这两项组件定义。',
          'layers',
        ],
      ],
    },
    notes: [
      'v1.0 动态属性写作 {"@path": "..."}，旧版 v0.9.1 用 {"path": "..."}；RFC 6901 的 ~0、~1 分别转义 ~ 和 /。嵌套数组可用 /trips/0/budget 寻址，列表模板内支持相对路径 budget 读取当前项。',
      '演示页的预览文本在此基础上配合 formatString 拼接了前缀与货币符号。本地输入默认只写回前端数据模型，提交时可在 action.context 引用路径，或按 sendDataModel 配置附带模型快照。',
    ],
    sources: ['data', 'pointer', 'binder'],
  },
  {
    id: 'a2ui-action-wire',
    title: '审批动作的消息结构',
    nav: '审批动作消息',
    visual: {
      kind: 'code',
      label: 'v1.0 · 确认按钮发出的 action（节选）',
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
        ['动作名称', '接入业务服务后，服务端可按 approve_trip 匹配审批逻辑。', 'pointer'],
        ['动作来源', 'surfaceId 指向这张卡，sourceComponentId 指向触发按钮。', 'panels'],
        [
          '提交时的预算',
          '按钮绑定 /budget。用户确认时，渲染器读取当前值，将 920 写入 context.budget。',
          'eye',
        ],
      ],
    },
    notes: [
      '用另一笔预算提交时，context.budget 也随之变化。完整事件还包含 timestamp。规范为跨端函数调用和错误反馈分别定义了消息。',
      '接上实际服务后，服务端应校验当前用户、行程归属和预算，并防止重复提交。同一个动作发来多次时，是否已经执行由业务状态判断。',
    ],
    sources: ['actions', 'messages', 'binder'],
  },
  {
    id: 'a2ui-validation',
    title: '模型生成约束与校验自愈闭环',
    nav: '生成约束与错误自愈',
    visual: {
      kind: 'code',
      label: 'v1.0 · 渲染器回传的 error（节选）',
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
