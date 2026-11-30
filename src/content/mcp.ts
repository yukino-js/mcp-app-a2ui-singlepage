import { chapterSlides } from './types'

export const mcp = chapterSlides('mcp', [
  {
    id: 'mcp-architecture',
    title: 'MCP Apps 把一个网页带进对话',
    summary: '例如，查出差路线的工具可以在聊天里打开一张能缩放的地图。',
    visual: {
      kind: 'flow',
      items: [
        ['工具指向网页', '服务端在工具的 resourceUri 里声明一个 ui:// 资源。'],
        ['宿主打开网页', '聊天客户端取回 HTML，在隔离的 iframe 中显示。'],
        ['网页继续交互', '用户点地图，网页可以请宿主代为调用工具，拿到下一段路线。'],
      ],
    },
    notes: [
      '请听众想象在聊天里查上海到杭州的路线。用手指依次指出工具、聊天客户端和地图窗，让大家先认清谁提供网页、谁显示网页。',
      '工具用 _meta.ui.resourceUri 关联资源，资源使用 text/html;profile=mcp-app。宿主用 resources/read 取回网页，页面用 ui/initialize 握手。网页随后可通过消息桥请求 tools/call，宿主负责把调用交给工具。',
      '这里以 2026-01-26 Stable 为准。其 Web 宿主要求用中间沙箱代理。Draft 放宽了具体的 iframe 结构，下游实现应以各自支持的规范为准。',
    ],
    sources: ['mcpOverview', 'stable', 'draft'],
  },
  {
    id: 'mcp-scenarios',
    title: '什么时候值得嵌入一个网页？',
    visual: {
      kind: 'cards',
      items: [
        ['适合', '已有地图、图表或编辑器，用户需要在支持 MCP Apps 的聊天里继续操作。', 'map'],
        ['收益有限', '工具只返回一个状态，或用户需要独立工作台。文本结果或普通页面更直接。', 'message'],
        [
          '宿主差异',
          '不同客户端的容器尺寸、权限和键盘焦点处理可能不同。准备可独立阅读的工具结果。',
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
