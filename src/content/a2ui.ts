import { chapterSlides } from './types'

export const a2ui = chapterSlides('a2ui', [
  {
    id: 'a2ui-architecture',
    title: 'A2UI 的界面描述与渲染',
    summary: '在差旅审批卡片中，前端提供组件，智能体用 JSON 描述本次审批需要的布局和数据。',
    visual: {
      kind: 'flow',
      items: [
        ['组件目录（Catalog）', '前端在 Catalog 中定义可用组件及其支持的属性。'],
        ['布局与初始数据', '智能体描述标题、预算输入框和确认按钮的排列方式，并提供初始预算。'],
        [
          '本地组件渲染',
          '渲染器按名称查找本地组件，将它们组合成可交互的界面区域。A2UI 称这个区域为 Surface。',
        ],
      ],
    },
    notes: [
      '表单 Schema 也可以描述输入框和按钮的组合，组件的外观和交互由前端实现。',
      'Formily 使用 JSON Schema 选择组件。A2UI 还约定了界面区域的创建、增量更新和动作回传。两者使用不同的 Schema。',
      '这里统一使用 v1.0 消息。传输由应用选择，需满足有序分帧，并提供交互所需的回程与元数据通道。',
    ],
    sources: ['a2ui', 'v1', 'catalogs'],
  },
  {
    id: 'a2ui-messages',
    title: 'Surface 的生命周期与更新消息',
    visual: {
      kind: 'flow',
      items: [
        ['创建区域', 'createSurface · 指定组件目录和区域标识 surfaceId。'],
        ['定义组件', 'updateComponents · 父组件通过 ID 引用子组件，例如 root 引用预算框和按钮。'],
        ['写入数据', 'updateDataModel · 给预算赋值，或只改这张卡片的状态。'],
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
    summary:
      '演示中，预算更新为 ¥920 后，预览同步变化。「确认并发送」生成审批动作，页面随后模拟审批回复。',
    visual: { kind: 'lab' },
    notes: [
      '「摆放组件」完成时预算框还是空的，初始数据到达后显示 680。「把预算改为 ¥920」只更新 /budget，输入框和预览都会显示新值。',
      '确认时，action 的 context.budget 取值为 920。页面先显示「审批中」，再通过模拟回复更新 /approval。「只更新行程」只改行程字段，已审批状态和预算都会保留。',
      '沿用首个提交里的差旅示例。消息由本页预设，交给真实的 MessageProcessor 和 A2uiSurface。按钮事件由 SDK 产生后在本页显示，也可发送 deleteSurface 观察卸载。',
      '演示的 Text、Column、TextField 和 Button 使用本项目的 React 组件实现，使用已有的 web_core 补丁获得基础组件的 API。',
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
          '列表绑定',
          '例如 /trips/0/budget 表示第一条行程的预算。列表模板可用相对路径 budget 读取当前项。',
          'list-tree',
        ],
      ],
    },
    notes: [
      'v1.0 动态属性写作 {"@path": "..."}，旧的 v0.9.1 消息用 {"path": "..."}。RFC 6901 的 ~0、~1 分别转义 ~ 和 /。演示的预览用 formatString 在同一地址的值外加上文字和货币符号。',
      'SDK 在本地写入数据模型。需要回传时，可在 action 的 context 引用路径，或由传输层按 sendDataModel 设置携带相应模型快照。',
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
    title: 'A2UI 消息与组件校验',
    summary: '例如，数字 680 是合法的 JSON 值，但用作 Text 组件的 text 属性时，会触发类型校验错误。',
    visual: {
      kind: 'flow',
      items: [
        ['消息格式', '检查引号、括号和消息格式，确认协议版本和操作类型。'],
        ['组件属性', '按 Catalog 验证组件名和属性类型，例如 Text 能接收字符串或绑定。'],
        ['组件关系', '确认区域已创建、整组布局有 root，并检查重复 ID、循环引用等问题。'],
      ],
    },
    notes: [
      '生成端可以把协议、Catalog 和示例放入提示并先做校验，再发布到客户端。客户端仍需验证。不完整的流式布局可能暂时缺少引用的节点，最终完整性与单条消息格式应分别判断。',
      '客户端可将错误类型和路径发回生成端。应用决定重试次数，以及何时回退到文字或固定表单；协议提供错误上报机制。',
    ],
    sources: ['v1', 'integration', 'processor'],
  },
  {
    id: 'a2ui-inference',
    title: '生成端的校验反馈与重试',
    nav: '生成端校验反馈',
    visual: {
      kind: 'code',
      label: '生成端 · 校验与重试伪代码',
      language: 'typescript',
      code: `let feedback
for (let attempt = 0; attempt < 3; attempt++) {
  const draft = await generate(catalog, feedback)
  const check = validate(draft)
  if (check.ok) return publish(check.messages)
  feedback = { path: check.path, reason: check.reason }
}
return showFallback()`,
      items: [
        ['生成条件', '生成端向模型提供协议版本、组件清单和有效示例。', 'layers'],
        [
          '错误反馈',
          '例如 /components/0/text 的值为数字。校验结果包含出错路径和类型不匹配的原因。',
          'triangle-alert',
        ],
        ['重试上限', '仍然失败时显示文字结果或固定表单，让用户继续完成任务。', 'shield'],
      ],
    },
    notes: [
      '这里演示发送前验证完整候选结果的策略。三次尝试是示例参数，可按等待时间和场景调整。validate 要覆盖 JSON 解析、协议结构和 Catalog 校验。',
      '流式场景中，已送达的消息可能已经改变客户端状态。补发范围取决于客户端已保留的状态，批次发布和逐条发送的处理方式也因此有差异。',
    ],
    sources: ['integration', 'v1', 'processor'],
  },
  {
    id: 'a2ui-retry',
    title: '批次发布与逐条发送的重试范围',
    nav: '校验与重试实验',
    visual: { kind: 'retry' },
    notes: [
      '两种模式都会报告 /components/0/text 的类型错误。整批校验失败时，重试会重新校验整批消息；逐条发送时，已创建的区域会保留，只需补发修正后的组件更新。',
      '本页调用真实的 processMessagesWithErrors，通过预设修正演示重试。批次模式先验证候选状态，通过后才交给应用发布。SDK 逐条处理，应用通过隔离候选处理器实现批次丢弃。',
      '渐进投递时已成功的 createSurface 留在原处理器中。第二次处理只补发修正后的 updateComponents，同一 surfaceId 重复创建会产生完整性错误。',
    ],
    sources: ['integration', 'v1', 'processor'],
  },
])
