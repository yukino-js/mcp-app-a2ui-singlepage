import { chapterSlides } from './types'

export const generative = chapterSlides('gen', [
  {
    id: 'generative-ui',
    title: '从熟悉的 Agent 交互看技术分类',
    nav: '熟悉的 Agent 交互',
    summary: '日常对话流里的交互控件看似形态相近，底层却分属截然不同的前端渲染链路。',
    visual: { kind: 'familiar' },
    takeaway: '先看模型输出「工具参数」还是「完整网页代码」，即可分清宿主内置模板与沙箱动态网页。',
    notes: [
      '编码与桌面 Agent 中的澄清提问卡（如 Claude Code AskUserQuestion、Antigravity ask_question）和任务进度清单（TodoWrite / update_steps）均由宿主预置原生组件渲染，模型完全不触碰 DOM 与样式。',
      '极易混淆的细节：ChatGPT 与 Antigravity 内部同时并存两条管线——内置的 Visualize 与 Generative UI 由大模型当场编写 HTML/JS 放进受限 iframe；而接入外部业务服务时（ChatGPT Apps SDK、Antigravity MCP 插件面板），走的则是预构建视图的 MCP Apps 标准。',
    ],
    sources: ['openaiVisualize', 'agyMcp', 'gen'],
  },
  {
    id: 'gen-study',
    title: '用户偏好实验与证据边界',
    nav: '偏好实验与边界',
    visual: { kind: 'chart' },
    takeaway:
      '实验基于预缓存页面评测，单次 1–2 分钟的整页生成耗时未计入偏好得分（arXiv:2604.09577v1 表 1–2、表 7）。',
    notes: [
      'LMArena 采样 100 条提示词（过滤后保留 92 条），每组结果由两名评审员做盲测成对比较，允许平局。表 1–2 给出总体 Elo 与对阵胜率。',
      '90.5% 来自论文附录表 6–7 的 Information-Seeking（信息检索）专项题集；配套发布的 PAGEN 数据集提供人类专家编写的对照网页。',
      '论文原型与 Visualize 类方案仰赖流式输出缓解等待感：它证明了交互式界面相对 Markdown 的体验上限，但在高频低延迟业务链路中不能每轮都让模型现写整页 HTML。',
    ],
    sources: ['paper', 'pagen'],
  },
  {
    id: 'gen-output-shapes',
    title: 'Agent 界面的三类前端实现路线',
    nav: '三类技术路线',
    visual: {
      kind: 'table',
      headers: ['技术分类', '熟悉案例与模型产物', '前端工程权衡'],
      rows: [
        [
          '受控工具模板',
          'Agent 弹窗提问、任务 TodoList；模型仅输出结构化工具参数，宿主挂载固定原生组件。',
          '零生成延迟、体验高度可控；每新增一种卡片均依赖宿主前端改码发版。',
        ],
        [
          '声明式组件树',
          'A2UI、json-render；Agent 在 Catalog 白名单内流式下发组件图与数据绑定，宿主映射自有组件库。',
          '兼顾动态组合与宿主统一视觉、无障碍及跨端复用；须维护多端目录一致性。',
        ],
        [
          '实时生成网页',
          'ChatGPT Visualize、Antigravity Generative UI；模型当场编写自包含 HTML/CSS/JS 并在沙箱运行。',
          '单次表达自由度最高；须承担整页生成耗时、CSP 隔离与脚本容错成本。',
        ],
      ],
    },
    takeaway:
      '内置提问与 TodoList 属于第 1 类，Visualize 与 Generative UI 属于第 3 类；规模化业务落地则催生了沙箱微应用分发与第 2 类协议标准。',
    notes: [
      '第 3 类与后面要讲的 MCP Apps 虽然都以隔离 iframe 为安全边界，但代码来源完全不同：前者由模型推理现写网页，适合一次性图解与探索；后者由研发预先构建好确定性前端包随工具分发。',
      '业务评测建议拆开四个指标：视觉偏好、任务一次完成率、首屏可交互耗时（TTI）与异常降级可用性。',
    ],
    sources: ['paper', 'openaiVisualize', 'stable', 'v1'],
  },
  {
    id: 'two-contracts',
    title: '两大开放标准：最广生态与本次重点',
    nav: '两大协议主角',
    summary: '后续统一以「差旅审批」（核对行程、调整预算、确认提交）串联两条协议的代码与实时实验。',
    visual: {
      kind: 'cards',
      items: [
        [
          'MCP Apps · 生态使用最广',
          '复用隔离 iframe 底座，改为服务端随工具声明预构建 HTML 资源并桥接双向工具调用；Claude、ChatGPT、VS Code、Cursor 与 Antigravity 均已支持。',
          'box',
        ],
        [
          'A2UI · 本次分享重点',
          '将「声明式组件树」标准化为跨端协议：Agent 流式下发 JSON 组件邻接表与响应式绑定，直接驱动业务自己的 React 或移动端组件库。',
          'layers',
        ],
        [
          '共同的安全底线',
          '单据状态、预算额度、访问控制与最终落库始终归属可信业务服务；前端界面专注上下文表达、校验反馈与用户确认。',
          'shield',
        ],
      ],
    },
    takeaway: '对外跨宿主分发成熟 Web 视图选 MCP Apps；对内跨端编排自有设计系统选 A2UI。',
    notes: [
      '篇幅安排上，第 3 章先梳理 MCP Apps 的双通道通信、CSP 沙箱与多宿主兼容边界；第 4–5 章作为核心重点，深入拆解 A2UI v1.0 线协议以及 @a2ui/react 0.16.1 如何用细粒度 Signal 驱动局部更新。',
      '两条契约并不互斥：MCP Apps 容器内既可运行传统前端应用，也可承载受约束的动态界面；A2UI 的 JSON 消息既可由大模型推理生成，也可由后端业务代码直接拼装。',
    ],
    sources: ['stable', 'mcpMatrix', 'openaiApps', 'v1'],
  },
])
