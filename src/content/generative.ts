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
    summary: '按「谁决定布局结构」与「运行在宿主还是沙箱」，对话界面可分为三类技术路线。',
    visual: {
      kind: 'table',
      headers: ['实现形式', '典型实例与模型输出', '工程特点与适用定位'],
      rows: [
        [
          '固定模板',
          'Agent 弹窗提问、任务 TodoList；模型只输出结构化工具参数，宿主挂载预置本地组件。',
          '延迟低、交互确定；每新增一种卡片都需要修改客户端代码并发版。',
        ],
        [
          '实时生成网页',
          'ChatGPT Visualize、Antigravity Generative UI；模型当场编写自包含 HTML/CSS/JS 在沙箱运行。',
          '表达自由度高，但整页生成耗时且难直接调用宿主业务接口；预打包分发后即演进为 MCP Apps。',
        ],
        [
          '声明式组件树',
          'A2UI、json-render；模型在组件目录（Catalog）内描述结构与数据绑定，宿主用本地组件渲染。',
          '兼顾按需动态组合、宿主原生视觉体验与跨端组件复用。',
        ],
      ],
    },
    notes: [
      'Google Research 的 Generative UI 论文对比了实时生成完整网页与纯文本/Markdown：人工盲测更偏好交互网页，但实验基于预缓存结果评分，单次 1–2 分钟的生成耗时未纳入得分。',
      '主线过渡：下一页先看把沙箱网页标准化给外部工具复用的 MCP Apps，随后重点拆解直接编排宿主本地组件的 A2UI。',
    ],
    sources: ['paper', 'gen', 'v1'],
  },
  {
    id: 'mcp-architecture',
    title: 'MCP Apps 的原理与沙箱边界',
    nav: 'MCP Apps 沙箱机制',
    summary:
      'MCP Apps 沿用跨域 iframe 与 postMessage 隔离模型，将沙箱网页从「模型临时手写」变为「工具预打包分发」。',
    visual: {
      kind: 'cards',
      items: [
        [
          '预置网页 + 宿主桥接',
          '工具同时返回文字摘要与预构建 HTML；宿主在隔离 iframe 中加载页面，通过 postMessage 同步初始数据与主题。',
          'box',
        ],
        [
          '对比实时生成网页',
          '内置 Visualize 由模型当场手写单机试算页；MCP Apps 运行工程师维护的静态包，交互时可经宿主代调后端工具刷新。',
          'git-compare-arrows',
        ],
        [
          '沙箱隔离的固有限制',
          'MCP Apps 适合跨客户端嵌入复杂现成网页（如地图、看板），但隔着 iframe 无法直接编排宿主自身的 React 或移动端原生控件。',
          'layers',
        ],
      ],
    },
    notes: [
      '协议基线为 2026-01-26 Stable：工具通过 _meta.ui.resourceUri 指向 ui:// 资源（text/html;profile=mcp-app）。多个工具可共享同一静态页面由宿主缓存，文字摘要同时充当无 UI 客户端兜底。',
      '沙箱默认阻断外联网络请求，地图瓦片等外部域名须由服务端在 CSP 配置中显式申报；联调时还需核对不同客户端的容器尺寸与跨 iframe 键盘焦点行为（#431）。',
    ],
    sources: ['mcpOverview', 'stable', 'mcpMatrix', 'csp', 'accessibility'],
  },
])
