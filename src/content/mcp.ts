import { chapterSlides } from './types'

export const mcp = chapterSlides('mcp', [
  {
    id: 'mcp-architecture',
    title: 'MCP Apps 的视图加载与工具调用',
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
      '以上海到杭州的路线查询为例，工具服务提供地图网页，聊天客户端负责加载，用户在地图中继续查询。',
      '工具用 _meta.ui.resourceUri 关联资源，资源使用 text/html;profile=mcp-app。宿主用 resources/read 取回网页，页面用 ui/initialize 握手。网页随后可通过消息桥请求 tools/call，宿主负责把调用交给工具。',
      '这里以 2026-01-26 Stable 为准。其 Web 宿主要求用中间沙箱代理。Draft 放宽了具体的 iframe 结构，下游实现应以各自支持的规范为准。',
    ],
    sources: ['mcpOverview', 'stable', 'draft'],
  },
  {
    id: 'mcp-scenarios',
    title: 'MCP Apps 的适用场景与宿主限制',
    visual: {
      kind: 'cards',
      items: [
        ['已有交互页面', '已有地图、图表或编辑器，用户需要在支持 MCP Apps 的聊天里继续操作。', 'map'],
        ['收益有限', '工具只返回一个状态，或用户需要独立工作台。文本结果或普通页面更直接。', 'message'],
        [
          '宿主差异',
          '不同客户端对容器尺寸、权限和键盘焦点的处理有差异。工具同时返回文字结果时，用户也能在地图无法显示时查看路线。',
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
