import { chapterSlides } from './types'

export const mcp = chapterSlides('mcp', [
  {
    id: 'mcp-architecture',
    title: 'MCP Apps 的视图加载与工具调用',
    nav: '视图加载与工具调用',
    summary: '查询差旅路线时，聊天客户端可以加载工具提供的地图，用户可以直接在对话中缩放查看。',
    visual: {
      kind: 'flow',
      items: [
        ['工具关联视图', '服务端通过工具的 _meta.ui.resourceUri 指定地图对应的 ui:// 资源。'],
        ['宿主加载视图', '聊天客户端取回 HTML，在隔离的 iframe 中显示。'],
        ['视图调用工具', '用户点击地图后，网页可以通过宿主调用路线工具，获取下一段路线。'],
      ],
    },
    notes: [
      'Claude、ChatGPT、VS Code 与 Cursor 等主流宿主均已支持该扩展；多个工具可关联同一份 ui:// 静态资源，由宿主预取缓存。',
      '工具用 _meta.ui.resourceUri 关联资源，资源使用 text/html;profile=mcp-app。宿主用 resources/read 取回网页，页面用 ui/initialize 握手。网页随后可通过消息桥请求 tools/call，宿主负责把调用交给工具。',
      '这里以 2026-01-26 Stable 为准。其 Web 宿主要求用中间沙箱代理。Draft 放宽了具体的 iframe 结构，下游实现应以各自支持的规范为准。',
    ],
    sources: ['mcpOverview', 'stable', 'draft'],
  },
  {
    id: 'mcp-scenarios',
    title: 'MCP Apps 的适用场景与宿主限制',
    nav: '适用场景与宿主限制',
    visual: {
      kind: 'cards',
      items: [
        ['适合接入', '已有成熟的地图、图表或编辑器网页，希望用户在聊天流内直接继续操作。', 'map'],
        [
          '纯文本或独立页更佳',
          '只返回简单状态时用文本更轻量；需要多面板长时协作时直接打开独立工作台。',
          'message',
        ],
        [
          '宿主兼容差异',
          '各客户端对容器尺寸、权限和键盘焦点的处理不一；工具同时返回文本摘要，地图无法显示时仍能查看路线。',
          'triangle-alert',
        ],
      ],
    },
    notes: [
      '宿主决定它支持的界面能力。联调应覆盖 iframe 内的网络请求、键盘与焦点、可用容器尺寸，以及工具失败时的界面反馈。',
      '官方仓库 #431 讨论了宿主与 iframe 之间的键盘、焦点和屏幕阅读器支持。无障碍体验需要两端一起配合。',
      '跨站请求要同时满足资源声明的 CSP 和目标服务的 CORS 策略。官方支持矩阵适合初筛，具体展示仍以目标客户端验证为准。',
    ],
    sources: ['mcpOverview', 'mcpMatrix', 'accessibility', 'csp'],
  },
])
