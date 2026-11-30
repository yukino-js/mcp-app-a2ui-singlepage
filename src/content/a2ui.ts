import { chapterSlides } from './types'

export const a2ui = chapterSlides('a2ui', [
  {
    id: 'a2ui-architecture',
    title: 'A2UI 的协议、Core 与渲染器',
    nav: '分层架构',
    visual: {
      kind: 'diagram',
      label: '生成、解析与跨端渲染管线',
      graph: `flowchart LR
      L["LLM / 确定性业务代码"] --> A["Agent SDK"]
      A -->|"有序 JSON 消息"| C["Core SDK"]
      C --> R["React / Angular / 原生渲染器"]
      R -.->|"action / RPC / error"| A`,
      items: [
        ['Agent SDK', '负责能力协商、Catalog 提示词拼装、推理格式编译与下发前状态化校验。'],
        [
          'Core + Renderer',
          '由 MessageProcessor 管理 SurfaceModel 与响应式绑定，再映射为各端原生组件。',
        ],
      ],
    },
    takeaway: '以 A2UI v1.0 为基线：协议本身与传输层解耦，仅要求底层通道按序可靠投递 JSON 消息。',
    notes: [
      '线协议（Wire Format）与模型推理格式解耦：模型既可直接生成标准 JSON，也可输出更省 Token 的 Express 语法，由 Agent SDK 编译后再发出。',
      '传输层可灵活选用 AG-UI、A2A 扩展、MCP 资源/工具载荷，或自建的 SSE / WebSocket 通道。',
    ],
    sources: ['v1', 'agents', 'transport', 'renderers'],
  },
  {
    id: 'a2ui-messages',
    title: 'Surface 的四类基础消息',
    nav: '四类基础消息',
    summary: '每个 Surface 拥有独立的组件邻接表与数据模型；v1.0 信封由 version 与唯一消息键构成。',
    visual: {
      kind: 'table',
      headers: ['Agent → Renderer', '状态演进', '工程约束'],
      rows: [
        [
          'createSurface',
          '创建独立渲染容器；v1.0 支持内联初始 components 与 dataModel。',
          'surfaceId 全局唯一；同时内联时先写入 dataModel，组件树从 id="root" 起步。',
        ],
        [
          'updateComponents',
          '按组件 ID 批量新增或整项替换组件定义。',
          '采用扁平邻接表而非深层嵌套树，父子关系通过 ID 引用表达。',
        ],
        [
          'updateDataModel',
          '按 JSON Pointer 独立更新一处或多处业务数据。',
          '省略 path 或设为 "/" 表示替换根对象；在 v1.0 中删除字段需显式传 value: null。',
        ],
        [
          'deleteSurface',
          '销毁指定 Surface，清空组件图与局部数据。',
          '渲染器同步释放信号订阅，Core 自动取消该 Surface 下未决的 RPC 请求。',
        ],
      ],
    },
    notes: [
      '结构与数据分离带来的直接收益：后端工具查出最新票价或审批状态后，只需推送一条轻量 updateDataModel，无需让大模型重新输出整棵 UI 树。',
      '向已存在的 surfaceId 重复发送 createSurface，或向未创建的 surfaceId 发送更新，均会触发协议错误；流式过程中子组件晚到则作为临时占位平滑处理。',
    ],
    sources: ['v1', 'messages', 'processor'],
  },
  {
    id: 'a2ui-example',
    title: '结构定义与业务数据解耦更新',
    nav: 'Wire 消息示例',
    visual: {
      kind: 'code',
      label: 'A2UI v1.0 · 三条顺序消息',
      language: 'json',
      code: `{"version":"1.0","createSurface":{
  "surfaceId":"travel","catalogId":"https://app.example/catalogs/travel.json"
}}
{"version":"1.0","updateComponents":{
  "surfaceId":"travel","components":[
    {"id":"root","component":"Column","children":["title"]},
    {"id":"title","component":"Text","text":{"@path":"/title"}}
  ]
}}
{"version":"1.0","updateDataModel":{
  "surfaceId":"travel","path":"/title","value":"上海→杭州差旅 · 待审批"
}}`,
      items: [
        ['扁平邻接表', 'root 通过 children 数组引用 title，便于流式逐个追加组件。'],
        ['响应式路径', 'Text 通过 @path 订阅 /title，组件与数据谁先到达都能自动收敛。'],
        ['局部刷新', '状态变更只发 updateDataModel，不触碰已有组件布局与用户输入。'],
      ],
    },
    notes: [
      '以上按 JSON Lines 逐条展示便于阅读；在前端代码中既可逐帧调 processMessages，也可一次性传入消息数组。',
      '生产环境推荐用自有域名 URI 命名 catalogId；后文 React 交互实验直接使用官方 Basic Catalog ID。',
    ],
    sources: ['messages', 'data', 'v1'],
  },
  {
    id: 'a2ui-catalog',
    title: 'Catalog 约束可用组件与函数边界',
    nav: 'Catalog 契约',
    summary: 'Agent 与渲染器通过协议版本和 Catalog ID 对齐能力白名单。',
    visual: {
      kind: 'cards',
      items: [
        [
          '协议信封 Schema',
          '校验 version、消息键与公共原语（DynamicString、ComponentId、ChildList 等）。',
          'braces',
        ],
        [
          '组件与函数定义',
          '声明每个组件的属性类型、allowedParents / allowedChildren 层级约束、可用函数及少样本提示。',
          'list-tree',
        ],
        [
          '宿主侧原生映射',
          '将抽象组件映射到各端设计系统实现，收口外链跳转、Markdown 净化与函数调用权限。',
          'shield',
        ],
      ],
    },
    notes: [
      '团队通常从官方 Basic Catalog 起步（用 catalog.derive 裁剪所需组件），再补充 ExpenseBreakdown、ApprovalTimeline 等领域组件。',
      'v1.0 支持省略 Surface 级默认目录、改为在单个组件上标注 @catalogId 混用多套目录；跨端落地时需确保各端渲染器均已注册对应实现。',
    ],
    sources: ['catalogs', 'v1', 'renderers'],
  },
  {
    id: 'a2ui-pointer',
    title: 'JSON Pointer 绑定与列表作用域',
    nav: '数据绑定与作用域',
    visual: {
      kind: 'code',
      label: 'A2UI v1.0 · 绝对路径、列表模板与相对路径',
      language: 'typescript',
      code: `// Surface 数据模型
{"expenses":[{"name":"高铁票","amount":680}]}

// 绝对路径（以 / 开头，遵循 RFC 6901 转义）
{"@path":"/expenses/0/amount"}         // 680
{"@path":"/price~1USD"}                // 读取键名 "price/USD"

// List 动态模板 children（注意模板自身字段名为 path）
{"path":"/expenses","componentId":"expenseRow"}

// 模板子组件内自动绑定当前条目作用域
{"@path":"name"}                        // "高铁票"
{"@call":"@index"}                      // 当前索引 0（支持 offset）`,
      items: [
        ['绝对寻址', '以 / 开头从 Surface 根对象查找；~1 转义 /，~0 转义 ~。'],
        ['列表作用域', '动态模板为每个数组元素派独立 basePath，不带前导 / 的相对路径在当前项内解析。'],
        ['按需回传', '输入框编辑实时写回本地路径，点击提交时再由 action.context 提取所需字段。'],
      ],
    },
    notes: [
      '有两个极易踩坑的细节：① 标准 RFC 6901 中 "/" 代表空字符串键 ""，而 A2UI 的 updateDataModel 约定省略 path 或传 "/" 均代表替换整个根对象；② v1.0 动态绑定写 {"@path": "..."}，但 ChildList 列表模板对象固定写 {"path": "/expenses", "componentId": "..."}。',
      '若开启 createSurface.sendDataModel: true，渲染器会在每次消息元数据中附带全量数据快照；表单场景更推荐用 action.context 显式回传必要字段。',
    ],
    sources: ['data', 'pointer', 'v1'],
  },
  {
    id: 'a2ui-events',
    title: '事件、双向函数 RPC 与错误反馈',
    nav: '事件与双向 RPC',
    visual: {
      kind: 'table',
      headers: ['交互机制', '协议流向与行为', '差旅审批示例'],
      rows: [
        [
          'action.event',
          'Renderer → Agent：解析 context 绑定值（可选附带 userMessage），推进下一轮对话。',
          '提交审批单，触发后续流程提示。',
        ],
        [
          'action.functionCall',
          '本地同步执行已注册函数，或转为 callAgentFunction 发起远端调用。',
          '打开白名单差旅制度链接或执行本地金额换算。',
        ],
        [
          'callRendererFunction',
          'Agent → Renderer 请求，执行完毕返回 rendererFunctionResponse。',
          '读取受策略允许的客户端状态或触发本地能力。',
        ],
        [
          'callAgentFunction',
          'Renderer → Agent 请求，执行完毕返回 agentFunctionResponse（默认 30s 超时）。',
          '输入城市后异步查询差旅补贴标准，无需重刷对话。',
        ],
        [
          'error',
          'Renderer → Agent：上报校验、层级违规或运行时异常，附精确错误路径。',
          '返回 VALIDATION_FAILED 与 /components/0/text 供自愈修复。',
        ],
      ],
    },
    notes: [
      '用户在 TextField 中每次敲击键盘只更新前端本地 DataModel，不会产生网络风暴；直到触发按钮 action 或远端函数时才集中解析并发出。',
      '函数定义支持 requiresUserActivation（强制用户手势激活）与 allowedCallers（如 rendererOnly / agentOnly），在客户端执行边界拦截越权调用。',
    ],
    sources: ['actions', 'messages', 'v1', 'v09'],
  },
  {
    id: 'a2ui-action-wire',
    title: '一次点击触发的 Action 信封',
    nav: 'Action 信封',
    summary: '渲染器在触发瞬间求值所有动态绑定，将解析后的字面量写入 context 发往 Agent。',
    visual: {
      kind: 'code',
      label: 'Renderer → Agent · v1.0 action',
      language: 'json',
      code: `{
  "version": "1.0",
  "action": {
    "name": "approve_trip",
    "surfaceId": "travel",
    "sourceComponentId": "approve",
    "timestamp": "2026-11-29T09:30:00Z",
    "context": {
      "tripId": "sh-hz",
      "budget": "910"
    }
  }
}`,
      items: [
        ['推进对话回合', 'Agent 收到用户动作后，可回复新文本、局部更新原 Surface 或切换新界面。'],
        ['轻量 RPC 分工', '纯数据联动优先走 functionCallId 关联的双向 RPC，不必每次进入对话主循环。'],
        ['静态 ID 直传', '规范建议业务主键（如 tripId）直接用字面量写入 context，仅可变输入走 @path。'],
      ],
    },
    takeaway: '提交动作同时携带稳定单据 ID 与变更字段，由后端业务服务复核身份、额度与单据状态。',
    notes: [
      '若接入 Agent SDK，需在传输适配层将 action、userMessage、error 与函数响应准确映射到所选通道（如 AG-UI 事件或 HTTP 流）。',
      '注意区分 UI 消息重放与业务写操作幂等：断线重连后重发 updateComponents 是幂等的，但 approve_trip 这类动作必须带单据状态机或幂等键防重。',
    ],
    sources: ['v1', 'actions', 'transport'],
  },
  {
    id: 'a2ui-inference',
    title: 'Agent 侧生成、编译与发布管线',
    nav: '生成与发布管线',
    visual: {
      kind: 'flow',
      items: [
        [
          '注入目录契约',
          '协商版本与可用 Catalog，向模型注入精简 Schema、绑定规则与少样本示例。',
          'layers',
        ],
        [
          '解析或编译',
          'Direct JSON 直接解析标准消息；Express 将紧凑树形输出编译为扁平线协议。',
          'braces',
        ],
        ['状态化预检', '结合 RendererState 跟踪当前活跃 Surface，在服务端预演校验候选消息。', 'shield'],
        ['批次或流式发布', '批次模式全量通过后一次下发；流式模式边过检边推送，记录已投递边界。', 'send'],
      ],
    },
    notes: [
      'Agent SDK 提供两条消费入口：parseResponse 面向非流式整批校验与发布；openStream 面向流式渐进投递，支持读取 partialResults 处理半截输出。',
      '测试多轮对话时需覆盖两种交互形态：每轮新建独立卡片（Chat 模式）与跨多轮持续演进同一块画布（Canvas 模式）。',
    ],
    sources: ['inference', 'integration', 'agents', 'gaps'],
  },
  {
    id: 'a2ui-validation',
    title: '四层递进校验：从信封到业务授权',
    nav: '四层校验体系',
    summary: 'Agent 下发前预检，Renderer 接收后复验，业务后端守住最终写权限。',
    visual: {
      kind: 'flow',
      items: [
        ['信封与分帧', '收齐完整 JSON 帧，校验 version 字面量与唯一顶层消息键。', 'braces'],
        [
          'Catalog 契约',
          '逐组件核验属性类型、allowedParents / Children、动态表达式与函数签名。',
          'layers',
        ],
        [
          '组件图完整性',
          '核查唯一 ID、root 入口、循环引用与嵌套深度；流式阶段允许子节点晚到。',
          'list-tree',
        ],
        ['运行时与授权', '兜底未命中路径、函数异常与超时，由后端服务裁决真实权限与额度。', 'shield'],
      ],
    },
    takeaway:
      '分清协议 Schema 校验、前端控件 @checks 与后端业务风控三层职责，任何一层都不能替代后端鉴权。',
    notes: [
      '校验失败会生成结构化错误（含 code、surfaceId、JSON Pointer path 与简短说明），既可用于线上监控，也可回喂给大模型定向修正。',
      '面对外部或不可信 Agent 时，宿主还应限制单 Surface 最大组件数、树深、字符串长度与媒体 URL 协议，防止客户端渲染过载（DoS）或钓鱼欺骗。',
    ],
    sources: ['v1', 'integration', 'agents', 'eval'],
  },
  {
    id: 'a2ui-retry',
    title: '校验失败后的两类自愈重试',
    nav: '失败重试实验',
    visual: { kind: 'retry' },
    takeaway: '自愈重试须设次数与超时硬上限；耗尽后保留上一版可用 Surface 或平稳降级为文本摘要。',
    notes: [
      '上方交互实验直接调用 @a2ui/web_core 的 MessageProcessor 执行真实 Schema 校验（故意传入数字类型的 text: 680 触发 VALIDATION_FAILED）。',
      '切换「完整批次」与「渐进投递」可直观对比两种恢复策略：批次模式丢弃未发布的候选状态并重发完整消息组；流式模式因 createSurface 已落地，只需基于当前状态补发修正后的 updateComponents。',
      '若流式生成中途结构严重错乱，Agent 也可主动下发 deleteSurface 清理残损视图，再以新 surfaceId 重建。TypeScript Agent SDK 的 KNOWN_GAPS 记录了截断流解析的若干边界场景。',
    ],
    sources: ['integration', 'agents', 'gaps'],
  },
  {
    id: 'a2ui-version',
    title: 'v0.9.1 到 v1.0 的关键演进',
    nav: '版本与传输边界',
    summary: '工程接入前先锁定四件事：线协议版本、Catalog 版本、SDK 导入路径与传输层映射。',
    visual: {
      kind: 'table',
      headers: ['演进维度', 'v0.9 / v0.9.1 兼容线', 'v1.0 标准基线'],
      rows: [
        [
          '版本号与语法前缀',
          'version 写 "v0.9.1"；绑定与元属性无前缀（path、call、checks）。',
          'version 写 "1.0"；指令与元属性统一加 @（@path、@call、@checks、@accessibility）。',
        ],
        [
          '首帧初始化',
          'createSurface 仅建空壳，组件与数据须分条后续发送。',
          'createSurface 支持单条消息内联 components 与 dataModel。',
        ],
        [
          '数据字段删除',
          'updateDataModel 省略 value 字段即删除该路径。',
          'updateDataModel 要求必填 value，显式传 null 表示删除。',
        ],
        [
          '上行与双向能力',
          '仅支持用户 action 事件、错误上报与本地客户端函数。',
          '新增 Agent↔Renderer 双向函数 RPC 与 action 可选 userMessage。',
        ],
      ],
    },
    notes: [
      '更早期的 v0.8 使用 BeginRendering / SurfaceUpdate 旧消息族：虽然 @a2ui/web_core 的 MessageProcessor 仍内置 v0.8 解析适配，但 React 侧 @a2ui/react/v0_8 遗留包自带独立 A2UIProvider，不能与现代 A2uiSurface 混用。',
      '选传输层时别只看消息体积：重点核对乱序保护、背压、断线重连后 Surface 状态如何续接，以及 RPC 超时语义。',
    ],
    sources: ['versions', 'v09', 'v1', 'transport', 'react'],
  },
  {
    id: 'a2ui-boundaries',
    title: 'A2UI 的适用边界',
    nav: '适用边界',
    visual: {
      kind: 'cards',
      items: [
        [
          '优先采用',
          '需要复用宿主设计系统跨 Web / 移动端动态组合澄清表单、筛选列表、状态看板与分步审批卡片。',
          'circle-check',
        ],
        [
          '谨慎评估',
          '自由画布、3D 视图、富交互地图或代码编辑器；若团队无人维护公共 Catalog，需求仍会退化为逐个写死组件。',
          'panels',
        ],
        [
          '主要工程投入',
          '跨端 Catalog Schema 与实现同步、流式半成品体验打磨、大模型生成合格率评测及异常重试监控。',
          'triangle-alert',
        ],
      ],
    },
    takeaway:
      '对于字段与风控步骤长期固定的高频核心主链路（如收银台、最终放款确认），手写确定性原生界面往往更稳、更省。',
    notes: [
      '声明式协议消除了「执行任意远端脚本」的风险，但并不自动免疫业务层攻击：自定义组件仍须严格过滤富文本、跳转链接与敏感属性。',
      '接下来进入前端同学最关心的一章：当 A2UI JSON 流进浏览器，@a2ui/react 0.16.1 内部究竟如何把扁平字典变成高性能的响应式 React 组件树？',
    ],
    sources: ['a2ui', 'renderers', 'v1', 'react'],
  },
])
