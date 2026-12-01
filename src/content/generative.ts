import { chapterSlides } from './types'

export const generative = chapterSlides('gen', [
  {
    id: 'generative-ui',
    title: '常见 Agent 交互与实现归类',
    nav: '常见交互实例',
    summary:
      '同样出现在对话流里的交互控件，底层可能是宿主固定的本地组件，也可能是模型即时生成的沙箱网页。',
    visual: { kind: 'familiar' },
    notes: [
      '编码与桌面 Agent 中的弹窗提问（如 Claude Code AskUserQuestion、Antigravity ask_question）和 TodoList（TodoWrite / update_steps）均由宿主预置组件渲染，模型不参与布局与样式决策。',
      'ChatGPT 与 Antigravity 内部同时包含两套机制：内置的 Visualize 和 Generative UI 由模型实时生成沙箱 HTML；接入外部服务时（如 ChatGPT Apps SDK、Antigravity MCP 插件面板），则加载工具服务端预构建的 MCP Apps 网页。',
    ],
    sources: ['openaiVisualize', 'agyMcp', 'gen'],
  },
  {
    id: 'gen-output-shapes',
    title: '生成式 UI 的三种实现形式',
    nav: '三种实现形式',
    summary: '导读主线：后续先介绍通过沙箱加载工具网页的 MCP Apps，再重点讨论声明式组件树协议 A2UI。',
    visual: {
      kind: 'table',
      headers: ['实现形式', '常见实例与模型输出', '工程特点与协议定位'],
      rows: [
        [
          '固定模板',
          'Agent 弹窗提问、任务 TodoList；模型只输出结构化工具参数，宿主挂载预置本地组件。',
          '延迟低、交互确定；每新增一种卡片都需要修改客户端代码并发版。',
        ],
        [
          '声明式组件树',
          'A2UI、json-render；模型在组件目录（Catalog）内描述结构与数据绑定，客户端用已有组件渲染。',
          '兼顾按需组合、宿主统一视觉与跨端复用，是本次分享重点拆解的路线。',
        ],
        [
          '实时生成网页',
          'ChatGPT Visualize、Antigravity Generative UI；模型当场编写自包含 HTML/CSS/JS 在沙箱运行。',
          '表达自由度高，但整页生成耗时较长；若改为工具分发预构建网页，即下一节的 MCP Apps。',
        ],
      ],
    },
    notes: [
      'Google Research 的 Generative UI 论文对比了实时生成完整网页与纯文本/Markdown：人工盲测更偏好交互网页，但实验基于预缓存结果评分，单次 1–2 分钟的生成耗时未纳入得分。',
      'MCP Apps 与实时生成网页共用隔离 iframe 沙箱，区别在于网页由工具服务端预先构建并可缓存，因此成为目前跨客户端支持最广的扩展方式；当业务需要在自有客户端内高频动态组合表单与卡片时，声明式组件树更轻量可控。',
    ],
    sources: ['paper', 'mcpOverview', 'v1'],
  },
])
