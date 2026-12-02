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
    summary: '导读主线：先看清三类界面的边界与 MCP Apps 沙箱扩展，再重点拆解声明式组件树协议 A2UI。',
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
          '实时生成网页',
          'ChatGPT Visualize、Antigravity Generative UI；模型当场编写自包含 HTML/CSS/JS 在沙箱运行。',
          '表达自由度高，但整页生成慢且难接业务接口；工具化分发则演进为下一页的 MCP Apps。',
        ],
        [
          '声明式组件树',
          'A2UI、json-render；模型在组件目录（Catalog）内描述结构与数据绑定，客户端用已有组件渲染。',
          '兼顾按需组合、宿主统一视觉与跨端复用，是本次分享重点拆解的路线。',
        ],
      ],
    },
    notes: [
      'Google Research 的 Generative UI 论文对比了实时生成完整网页与纯文本/Markdown：人工盲测更偏好交互网页，但实验基于预缓存结果评分，单次 1–2 分钟的生成耗时未纳入得分。',
      '当业务既不想每加一张卡片都改客户端发版，也不希望每次等待模型手写整页 HTML 时，声明式组件树与预构建沙箱网页就分别覆盖了对内组件编排与对外工具接入两个方向。',
    ],
    sources: ['paper', 'gen', 'v1'],
  },
  {
    id: 'mcp-architecture',
    title: 'MCP Apps 的原理与内置沙箱对比',
    nav: 'MCP Apps 与内置沙箱',
    summary:
      'MCP Apps 同样使用跨域 iframe 与 postMessage 通信，但将沙箱内的网页从「模型临时手写」改为「工具预打包分发」。',
    visual: {
      kind: 'cards',
      items: [
        [
          '基本原理：预置网页 + 宿主传话',
          '工具同时返回文字摘要与提前打包的 HTML；聊天客户端在隔离 iframe 中打开页面，通过 postMessage 传入初始数据与主题。',
          'box',
        ],
        [
          '对比 Visualize / Generative UI',
          '内置 Visualize 由模型当场手写临时网页做单机试算；MCP Apps 运行工程师预构建页面，点按钮可请宿主代调后端工具刷新。',
          'git-compare-arrows',
        ],
        [
          '为何接下来重点看 A2UI',
          'MCP Apps 统一了 postMessage 消息格式，适合跨客户端复用现成复杂网页；但隔着 iframe，无法直接编排宿主自身的 React 或移动端组件。',
          'layers',
        ],
      ],
    },
    notes: [
      '协议层面上，工具通过 _meta.ui.resourceUri 指向 ui:// 资源（text/html;profile=mcp-app，基线为 2026-01-26 Stable）。多个工具可复用同一份静态网页由宿主缓存，文字摘要同时充当无 UI 客户端的兜底展示。',
      '沙箱默认阻断外联网络请求，地图瓦片等外部域名须由服务端在 CSP 配置中显式申报；联调时还需关注不同客户端的容器尺寸与跨 iframe 键盘焦点差异（#431）。',
    ],
    sources: ['mcpOverview', 'stable', 'mcpMatrix'],
  },
])
