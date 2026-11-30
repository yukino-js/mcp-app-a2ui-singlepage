import { chapterSlides } from './types'

export const a2ui = chapterSlides('a2ui', [
  {
    id: 'a2ui-architecture',
    title: 'A2UI 的协议、Core 与渲染器',
    visual: {
      kind: 'diagram',
      label: '生成、解析与渲染',
      graph: `flowchart LR
      L["LLM / 确定性业务逻辑"] --> A["Agent SDK"]
      A -->|"有序 JSON 消息"| C["Core SDK"]
      C --> R["React / Angular / 原生渲染器"]
      R -.->|"action / RPC / error"| A`,
      items: [
        ['Agent SDK', '能力协商、目录提示、推理格式编译、状态化校验与修复。'],
        ['Core + Renderer', 'MessageProcessor、SurfaceModel、上下文、Catalog 与框架组件。'],
      ],
    },
    takeaway: '版本基线采用 A2UI v1.0。消息需要可靠有序投递，分帧、回程与回合边界由传输层接管。',
    notes: [
      'A2UI wire 与模型推理格式独立。模型可以输出 Direct JSON 或 Express，Agent SDK 编译成标准消息后再发送。',
      'AG-UI 是传输绑定之一。A2A 消息扩展、MCP 携带布局、受控的 SSE / WebSocket 桥接也可组合使用。',
    ],
    sources: ['v1', 'agents', 'transport', 'renderers'],
  },
  {
    id: 'a2ui-messages',
    title: 'Surface 的四个基础消息',
    summary: '每个 Surface 有独立的组件图和数据。v1.0 消息包含 version 和一个消息类型键。',
    visual: {
      kind: 'table',
      headers: ['Agent → Renderer', '状态变化', '实现注意'],
      rows: [
        [
          'createSurface',
          '创建一个 surface，可内联 components 与 dataModel。',
          'surfaceId 唯一。UI 树从保留 root ID 开始。',
        ],
        ['updateComponents', '按 ID 新建或替换组件定义。', 'v1.0 发送完整定义。关系由 ID 引用表达。'],
        [
          'updateDataModel',
          '按 JSON Pointer 更新一处数据，可单独投递。',
          '省略 path 或 path="/" 表示替换根，value:null 用于删除。',
        ],
        [
          'deleteSurface',
          '关闭 surface，清除组件图和局部状态。',
          '适配器释放订阅。Core 取消该 surface 的挂起 RPC。',
        ],
      ],
    },
    notes: [
      '服务端数据可以走独立的确定性工具路径。更新价格或审批状态时，无需让模型重写整棵布局。',
      '重复建立同 ID 或更新未知 surface 属于生命周期/完整性问题。组件、数据晚到可能只影响一段渐进渲染。',
    ],
    sources: ['v1', 'messages', 'processor'],
  },
  {
    id: 'a2ui-example',
    title: '布局与业务数据分开更新',
    visual: {
      kind: 'code',
      label: 'A2UI v1.0 · 三条 Wire 消息',
      code: `{"version":"1.0","createSurface":{
  "surfaceId":"travel","catalogId":"<协商后的 Catalog ID>"
}}
{"version":"1.0","updateComponents":{
  "surfaceId":"travel","components":[
    {"id":"root","component":"Column","children":["title"]},
    {"id":"title","component":"Text","text":{"@path":"/title"}}
  ]
}}
{"version":"1.0","updateDataModel":{
  "surfaceId":"travel","path":"/title","value":"等待差旅审批"
}}`,
      items: [
        ['结构', 'root → title 的关系由邻接表记录。'],
        ['绑定', 'Text 读取 /title，数据到达后即可更新。'],
        ['增量', '改标题用 updateDataModel，无需重发组件图。'],
      ],
    },
    notes: [
      '示例为便于讲解的逐条 JSON 展示，按传输要求分帧。应用中也可以提交消息数组给 MessageProcessor。',
      'Catalog 的准确 ID 由双端协商。互动实验会显示运行中 basicCatalog.id 的真实值。',
    ],
    sources: ['messages', 'data', 'v1'],
  },
  {
    id: 'a2ui-catalog',
    title: 'Catalog 确定可用的组件与函数',
    summary: 'Agent 与渲染器按协议版本和 Catalog ID 对齐。',
    visual: {
      kind: 'cards',
      items: [
        [
          '协议 Schema',
          '检查 version、消息键与基本形状。common_types 给出动态属性、组件 ID 和 ChildList 等通用结构。',
          'braces',
        ],
        [
          '组件与函数契约',
          '为每个组件声明属性、允许的父子关系、函数及提示示例。用 Schema 引用标记真正的子节点 ID。',
          'list-tree',
        ],
        [
          '客户端注册',
          '把审批、日期、费用等组件映射为宿主实现。限制外部 URL、Markdown、函数调用者与用户激活要求。',
          'shield',
        ],
      ],
    },
    notes: [
      '可以从 basic catalog 起步，再添加 ExpenseBreakdown 或 ApproveButton 等业务组件。至少同步 Schema、客户端实现、提示示例和版本。',
      'v1.0 支持组件级 @catalogId 等元数据。多目录共存时，仍需为每个 renderer 验证实现覆盖。',
    ],
    sources: ['catalogs', 'v1', 'renderers'],
  },
  {
    id: 'a2ui-pointer',
    title: 'JSON Pointer 与列表作用域',
    visual: {
      kind: 'code',
      label: 'v1.0 · 绝对路径、列表模板与相对路径',
      code: `// 数据模型
{"expenses":[{"name":"交通","amount":680}]}

// 动态属性
{"@path":"/expenses/0/amount"}         // 680
{"@path":"/price~1USD"}                // "price/USD" 这个键

// List 的模板 children（wire 形状）
{"path":"/expenses","componentId":"expenseRow"}

// expenseRow 的 Text 属性在当前条目作用域
{"@path":"name"}                        // "交通"
{"@call":"@index"}                      // 当前模板索引 0`,
      items: [
        ['绝对路径', '/ 从 Surface 根开始。~1 解码为 /，~0 解码为 ~。'],
        ['相对路径', '模板为每一项建立 basePath，name 从当前条目向下找。'],
        ['控制更新', '输入回写绑定路径。通过 action context 选择性回传字段。'],
      ],
    },
    notes: [
      '区分 RFC 6901 与 A2UI 自己的根替换约定。RFC 中空字符串表示文档根，/ 指空字符串属性；A2UI updateDataModel 将省略 path 或 / 约定为根替换。',
      '动态绑定可能短暂读到 undefined。给控件设合理的空态和加载态。',
      'sendDataModel:true 通过 transport metadata 向创建该 Surface 的 Agent 发送完整模型。审批表单优先用 action.context 只回传业务所需字段。',
    ],
    sources: ['data', 'pointer', 'v1'],
  },
  {
    id: 'a2ui-events',
    title: '事件、函数与错误回程',
    visual: {
      kind: 'table',
      headers: ['触发', '行为或消息', '业务示例'],
      rows: [
        [
          'action.event',
          'Renderer → Agent 的 action。解析 context、可带 userMessage，进入新的 Agent 回合。',
          '确认差旅方案，继续引导用户。',
        ],
        [
          'action.functionCall',
          '本地执行已注册函数，也可经 callAgentFunction 单独请求 Agent 执行。',
          '打开允许的链接或检查预算。',
        ],
        [
          'callRendererFunction',
          'Agent → Renderer，执行后回 rendererFunctionResponse。',
          '执行受策略允许的本地能力。',
        ],
        [
          'callAgentFunction',
          'Renderer → Agent，执行后回 agentFunctionResponse。',
          '查询库存、价格或额度。',
        ],
        [
          'error',
          'Renderer → Agent 的校验、完整性与运行错误，附错误定位。',
          '未知组件、非法层级或失败的绑定。',
        ],
      ],
    },
    notes: [
      '用户在绑定输入框中打字通常只写本地数据模型。按钮动作触发时才解析并发送最新值。',
      '函数调用带相关 ID、结果/错误与超时等机制。requiresUserActivation 与 allowedCallers 在执行边界核验，后端仍需授权。',
      'v0.9.1 有 action 事件与客户端函数。v1.0 新增 userMessage 与函数 RPC 等能力。',
    ],
    sources: ['actions', 'messages', 'v1', 'v09'],
  },
  {
    id: 'a2ui-action-wire',
    title: '一次点击、一轮对话或一次 RPC',
    summary: 'Renderer 在触发 action 时解析绑定，把具体值写入 context。',
    visual: {
      kind: 'code',
      label: 'Renderer → Agent · v1.0 action',
      code: `{
  "version": "1.0",
  "action": {
    "name": "approve_trip",
    "surfaceId": "travel",
    "sourceComponentId": "approve",
    "timestamp": "2026-11-29T09:30:00Z",
    "context": { "budget": "910" }
  }
}`,
      items: [
        ['新回合', 'action 处理用户意图，Agent 可返回新 Surface、增量更新或文本。'],
        ['函数 RPC', '用 functionCallId 关联请求与对应响应，处理超时及失败。一次 RPC 可独立完成。'],
        ['局部同步', 'sendDataModel 通过约定的传输元数据附带快照。常规输入只写本地绑定。'],
      ],
    },
    takeaway: '对业务提交传稳定资源 ID 与变更字段。服务端复核权限、金额和状态。',
    notes: [
      '示例只展示 action 信封。若采用 Agent SDK，按具体传输映射 userMessage、动作上下文、错误和函数响应。',
      'RPC 仍走各自的函数准入、调用者策略与用户激活约束。普通 UI 定义更新的重试与工具副作用幂等分别处理。',
    ],
    sources: ['v1', 'actions', 'transport'],
  },
  {
    id: 'a2ui-validation',
    title: '从 JSON 格式到业务校验',
    summary: 'Agent 在下发前校验，Renderer 在接收后复验。',
    visual: {
      kind: 'flow',
      items: [
        ['解析与信封', '完整分帧后解析 JSON，检查版本与唯一消息键。', 'braces'],
        ['Catalog', '逐个组件检查类型、属性、动态表达式及函数签名。', 'layers'],
        [
          '图完整性',
          '检查 ID、root、引用、循环、深度、生命周期。流式允许运行时存在临时悬空。',
          'list-tree',
        ],
        ['运行与授权', '处理解析不到的路径、函数异常、权限错误和副作用。', 'shield'],
      ],
    },
    takeaway: '区分协议校验与表单 @checks。结构合格的消息仍可能违反业务规则。',
    notes: [
      '标准错误可带 code、surfaceId、path 和简短 message。例如 VALIDATION_FAILED 指向 /components/0/text。',
      '对生成输出量、组件数、嵌套深度、URL、数据长度和函数调用做宿主侧约束。稳定业务字段仍在可信服务端校验。',
      '评测应同时检查 Schema 合格率、界面是否解决任务、首个可交互组件时间、补发/降级率和用户完成率。',
    ],
    sources: ['v1', 'integration', 'agents', 'eval'],
  },
  {
    id: 'a2ui-retry',
    title: '校验失败后如何重试',
    visual: { kind: 'retry' },
    takeaway: '重试设置次数与超时上限。耗尽时保留最后可用界面或提供文本摘要。',
    notes: [
      '实验由 Core 校验消息，使用预设修正演示重试。',
      '批次模式可用 parseResponse 对完整生成结果做状态化校验。失败后把错误和路径回喂模型，再用隔离的候选状态重试同一业务意图。',
      '流式 openStream 失败后可消费 partialResults，复用 RendererState，再补发正确更新。复杂损坏时可 deleteSurface 后用新 ID 创建。',
      '用已投递的消息记录决定应从哪一步修复。对有副作用的业务工具独立做幂等。',
      'TypeScript Agent 的 KNOWN_GAPS 记录了 Express 和 Direct JSON 在解析截断输出及报告错误时的边缘情况。',
    ],
    sources: ['integration', 'agents', 'gaps'],
  },
  {
    id: 'a2ui-inference',
    title: '推理格式、校验状态与发布',
    visual: {
      kind: 'flow',
      items: [
        ['提供契约', '协商版本和可用 Catalog，用组件、动态属性与动作示例约束生成。', 'layers'],
        ['解析或编译', 'Direct JSON 解析消息。Express 将简洁的树形输入编译成标准线协议。', 'braces'],
        ['验证候选', '用 RendererState 区分每轮独立界面与跨轮持久界面，核对已有 Surface。', 'shield'],
        ['交付和恢复', '完整批次通过后统一发送。流式保留已成功投递部分，从最后有效状态补发。', 'send'],
      ],
    },
    notes: [
      'parseResponse 适合先完成批次后发布。openStream 适合按已解析、已验证的消息渐进交付，并处理 partialResults 与终止。',
      '格式解析失败、Catalog 校验错误、外部工具超时各自记录错误。把模型重试限制在可纠正的输出范围。',
      '以 chat 与 canvas 两种模式测试多轮 Surface 生命周期。关闭旧界面时显式处理当前交互与挂起 RPC。',
    ],
    sources: ['inference', 'integration', 'agents', 'gaps'],
  },
  {
    id: 'a2ui-version',
    title: '协议版本与传输边界',
    summary: '接入时分别固定 wire 版本、Catalog、SDK 入口和传输映射。',
    visual: {
      kind: 'table',
      headers: ['维度', 'v0.9.1 兼容线', 'v1.0 基线'],
      rows: [
        ['绑定 / 函数', 'path、call。', '@path、@call。'],
        [
          '初始化',
          'createSurface 后分别发送组件与数据。',
          'createSurface 可内联 components 和 dataModel。',
        ],
        ['数据删除', 'updateDataModel 省略 value。', 'updateDataModel 必填 value，null 用于删除。'],
        ['回程', '用户 action、错误与本地函数。', '增加双向函数 RPC、可选 userMessage。'],
        ['Transport', '可映射到 Agent/客户端通道。', '继续解耦，能力与同步数据通过约定元数据承载。'],
      ],
    },
    notes: [
      'v0.8 是旧消息族。React 使用显式 /v0_8 遗留入口时，不要和现代 MessageProcessor 混用。v0.9.1 包含对 v0.9 wire 与 Schema 的兼容说明。',
      '业务上评估承载顺序、背压、重连、断点恢复、同一界面的多轮期望与超时，不能只比协议消息体长度。',
    ],
    sources: ['versions', 'v09', 'v1', 'transport', 'react'],
  },
  {
    id: 'a2ui-boundaries',
    title: 'A2UI 的适用边界',
    visual: {
      kind: 'cards',
      items: [
        ['适合', '基于已有组件体系跨端组合澄清表单、筛选列表、状态卡或审批流程。', 'circle-check'],
        [
          '应谨慎',
          '重度画布、精细 3D、插件型编辑器或需要自由脚本的交互。没有 Catalog 维护者时，需求会直接落到组件开发。',
          'panels',
        ],
        [
          '工程成本',
          '维护 Schema 与各端组件，处理流式状态、错误修复、弱网和互操作。外部 Agent 内容仍需权限、URL 与资源防护。',
          'triangle-alert',
        ],
      ],
    },
    takeaway: '针对长期稳定、规则强的核心流程，固定原生界面也值得纳入选项。',
    notes: [
      '声明式数据可以避免把来自 Agent 的任意脚本交给宿主执行。自定义组件依然可能因为未经验证的属性或 native bridge 暴露风险。',
      'React、Angular 等 Web 渲染器共享 Web Core。Flutter、SwiftUI、Compose 等覆盖情况以对应 SDK 声明及真实 conformance 为准。',
    ],
    sources: ['a2ui', 'renderers', 'v1', 'react'],
  },
])
