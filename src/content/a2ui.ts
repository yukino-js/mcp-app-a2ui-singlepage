import { chapterSlides } from './types'

export const a2ui = chapterSlides('a2ui', [
  {
    id: 'a2ui-architecture',
    title: 'A2UI 用 JSON 描述界面',
    summary: '以一张差旅审批卡片为例。前端准备组件，智能体按这次任务选用和排列它们。',
    visual: {
      kind: 'flow',
      items: [
        ['前端给出可用组件', 'Catalog 就是组件清单，也说明每种组件可以接收哪些属性。'],
        ['智能体写出布局和数据', '用 JSON 描述标题、预算输入框和确认按钮，再给出初始预算。'],
        [
          '渲染器画出界面',
          '按名字找到本地组件，把它们组成一块可操作的区域。A2UI 把这块区域称为 Surface。',
        ],
      ],
    },
    notes: [
      '用「前端提供一套组件，智能体决定这次如何组合」过渡。熟悉表单 Schema 的人可以借这个经验理解组件清单，其他人只需认出输入框和按钮。',
      '熟悉 Formily 的同学可以从「JSON Schema 选组件 + 前端提供实现」建立直觉。A2UI 进一步规定了界面区域的创建、增量消息和交互回传，两者的 schema 并不兼容。',
      '这里统一使用 v1.0 消息。传输由应用选择，需满足有序分帧，并提供交互所需的回程与元数据通道。',
    ],
    sources: ['a2ui', 'v1', 'catalogs'],
  },
  {
    id: 'a2ui-messages',
    title: '一张卡片怎样出现、更新和移除？',
    visual: {
      kind: 'flow',
      items: [
        ['创建区域', 'createSurface · 选好组件清单，用 surfaceId 给区域命名。'],
        ['摆放组件', 'updateComponents · 按 ID 连接组件。例如 root 下面放预算框和按钮。'],
        ['写入数据', 'updateDataModel · 给预算赋值，或只改这张卡片的状态。'],
        ['移除区域', 'deleteSurface · 用同一个 surfaceId 关闭卡片。'],
      ],
    },
    notes: [
      '四个英文消息名留给接入时查阅。台上指着前三步问：输入框已经画出来时，预算数据是否一定也到了？下一页当场验证。',
      '组件定义是扁平列表，父组件用 ID 引用子组件，根组件 ID 是 root。v1.0 也可以在 createSurface 里内联初始组件和数据，演示拆开投递以观察每步变化。',
      '协议消息带 version，每条只承载一个操作。更新已有组件时，v1.0 允许省略组件类型来表达属性更新，具体合并行为以规范与目标 SDK 为准。',
    ],
    sources: ['v1', 'messages', 'processor'],
  },
  {
    id: 'react-lab',
    title: '动手演示：从空白到差旅审批卡片',
    nav: '动手演示',
    summary: '按顺序发送消息。点「把预算改为 ¥920」后，观察输入框和预算预览一起更新。',
    visual: { kind: 'lab' },
    notes: [
      '发完「摆放组件」先停一下，请大家找空白的预算框。初始预算是 680。点「把预算改为 ¥920」，指给观众看刚发送的消息只写了 /budget，输入框和预览都跟着变了。',
      '点「确认并发送」，让大家在回传消息里找到 context.budget 的 920。也可以手动把预算改成 980，再发送一次。最后点「只更新行程」，请观众检查刚填的预算是否保留。',
      '沿用首个提交里的差旅示例。消息由本页预设，交给真实的 MessageProcessor 和 A2uiSurface。按钮事件由 SDK 产生后在本页显示，也可发送 deleteSurface 观察卸载。',
      '演示的 Text、Column、TextField 和 Button 使用本项目的 React 组件实现，使用已有的 web_core 补丁获得基础组件的 API。',
    ],
    sources: ['react', 'processor', 'v1'],
  },
  {
    id: 'a2ui-example',
    title: '两条组件定义，怎样组成一棵树？',
    nav: '组件列表如何成树',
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
        ['先找到区域', '更新发给已创建的 travel 区域。', 'panels'],
        ['从 root 开始找', 'root 是一列。children 里放着子组件的 ID，排列顺序由数组决定。', 'list-tree'],
        ['用本地组件绘制', '找到 heading 后，React 用注册的 Text 显示「差旅审批」。', 'component'],
      ],
    },
    notes: [
      '先让大家在右侧脑补一列只有一个标题的界面，再指出 heading 在列表中单独定义。后续可按同一 ID 更新组件，数据更新则走独立的 updateDataModel。',
      '这条消息可在已创建 travel 区域后发送。初始布局通过 ID 串起，完整树还要满足根节点、引用关系和 Catalog 字段校验。',
    ],
    sources: ['messages', 'v1', 'resolver'],
  },
  {
    id: 'a2ui-pointer',
    title: '同一笔预算，输入框和预览一起变',
    summary: 'JSON Pointer 是数据的地址。把两个组件都指向 /budget，它们就会读取同一个值。',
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
        ['读出当前值', '如果数据是 { "budget": "680" }，两个组件都会读到 680。', 'eye'],
        ['输入会写回地址', '把输入框改成 900，渲染器将新值写入 /budget，预览随之刷新。', 'pencil'],
        [
          '列表里也能绑定',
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
    id: 'a2ui-events',
    title: '输入、点击和调用函数，各走哪条路？',
    visual: {
      kind: 'table',
      headers: ['发生了什么', '消息 / 写法', '谁来处理'],
      rows: [
        ['修改预算', '本地绑定写入', '渲染器改 /budget，预览跟着刷新。'],
        ['点确认', 'action.event → action', '渲染器取当前预算，连同按钮 ID 一起发给智能体。'],
        ['预算预览加上 ¥', '@call: formatString', '渲染器执行已登记的本地函数。'],
        [
          '跨端调用函数并等待结果',
          'callAgentFunction / callRendererFunction',
          '发起方用对应 response 接收结果。',
        ],
        ['收到无效消息', 'error', '渲染器可反馈错误类型和位置。'],
      ],
    },
    notes: [
      '先讲前三行。用刚刚的 920 区分三件事：键入时只改本地值，预览加 ¥ 在浏览器完成，点击按钮才产生发给智能体的消息。',
      '客户端出站 action 包含 surfaceId、sourceComponentId、name、timestamp 和解析后的 context。配置 unifiedOutbound 时，SDK 通过同一个 outboundListener 交出这些消息，由应用接上实际传输。',
      'v1.0 提供 rendererFunctionResponse 与 agentFunctionResponse，分别与对应 call 配对。跨端函数需满足 Catalog 配置的调用者约束与适用的用户触发条件。',
      '提交动作的权限、金额和幂等性都在业务服务端重新验证。前端能够触发已声明动作只代表协议链路有效。',
    ],
    sources: ['actions', 'v1', 'processor'],
  },
  {
    id: 'a2ui-action-wire',
    title: '点下确认，智能体收到了什么？',
    nav: '看一次点击回传',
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
        ['用 name 匹配动作', '服务端根据 approve_trip 找到审批处理逻辑。', 'pointer'],
        ['用 ID 确定来源', 'surfaceId 指向这张卡，sourceComponentId 指向触发按钮。', 'panels'],
        ['读取点击时的值', '按钮定义时绑定 /budget。创建消息时才读这个地址，所以发出的是 920。', 'eye'],
      ],
    },
    notes: [
      '可以回到演示，用另一笔预算再按一次，观察 context.budget。实际事件还带有 timestamp。代码片段只展示讲解所需字段。',
      '接上实际服务后，服务端应校验当前用户、行程归属和预算，并防止重复提交。同一个动作发来多次时，是否已经执行由业务状态判断。',
    ],
    sources: ['actions', 'messages', 'binder'],
  },
  {
    id: 'a2ui-validation',
    title: 'JSON 能解析，界面还可能画不出来',
    summary: '例如 Text 的 text 收到数字 680，消息可以解析，但不符合这个组件的规则。',
    visual: {
      kind: 'flow',
      items: [
        ['先读 JSON', '检查引号、括号和消息格式，确认协议版本和操作类型。'],
        ['再检查组件', '按 Catalog 验证组件名和属性类型，例如 Text 能接收字符串或绑定。'],
        ['最后检查关系', '确认区域已创建、整组布局有 root，并检查重复 ID、循环引用等问题。'],
      ],
    },
    notes: [
      '生成端可以把协议、Catalog 和示例放入提示并先做校验，再发布到客户端。客户端仍需验证。不完整的流式布局可能暂时缺少引用的节点，最终完整性与单条消息格式应分别判断。',
      '将错误类型和路径回送生成端，请它修正对应内容。限制重试次数，多次失败时回退为文字或固定表单。协议提供上报机制，重试策略由应用实现。',
    ],
    sources: ['v1', 'integration', 'processor'],
  },
  {
    id: 'a2ui-inference',
    title: '怎样让模型修复一条无效消息？',
    nav: '给模型的修正反馈',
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
        ['告诉模型可用条件', '把当前版本、支持的组件清单和一份有效示例一起给模型。', 'layers'],
        [
          '指出哪一项不对',
          '例如 /components/0/text 收到了数字。把位置和原因交回生成端。',
          'triangle-alert',
        ],
        ['限制修复次数', '仍然失败时显示文字结果或固定表单，让用户继续完成任务。', 'shield'],
      ],
    },
    notes: [
      '这里演示发送前验证完整候选结果的策略。三次尝试是示例参数，可按等待时间和场景调整。validate 要覆盖 JSON 解析、协议结构和 Catalog 校验。',
      '流式场景中，已送达的消息可能已经改变客户端状态。确认保留了哪些状态，再决定补发哪条消息。下一页可对比完整批次与逐条发送两种情况。',
    ],
    sources: ['integration', 'v1', 'processor'],
  },
  {
    id: 'a2ui-retry',
    title: '修正后，应该重发多少？',
    nav: '校验与重试实验',
    visual: { kind: 'retry' },
    notes: [
      '先按「校验错误消息」，指给大家看 /components/0/text 的位置。重试通过后切到「逐条发送」，问大家之前建好的区域需不需要重建，再点一次重试。',
      '本页调用真实的 processMessagesWithErrors，通过预设修正演示重试。批次模式先验证候选状态，通过后才交给应用发布。SDK 逐条处理，应用通过隔离候选处理器实现批次丢弃。',
      '渐进投递时已成功的 createSurface 留在原处理器中。第二次处理只补发修正后的 updateComponents，同一 surfaceId 重复创建会产生完整性错误。',
    ],
    sources: ['integration', 'v1', 'processor'],
  },
])
