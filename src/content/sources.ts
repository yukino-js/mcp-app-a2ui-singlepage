const mcp = 'https://github.com/modelcontextprotocol/ext-apps'
const a2ui = 'https://github.com/a2ui-project/a2ui'
const a2uiSite = 'https://a2ui.org'
const revision = '36725eee042da90c526f469f94246f96e16fdc35'
const react = a2ui + '/tree/' + revision + '/typescript/renderers/react'
const reactFiles = react.replace('/tree/', '/blob/')
const coreFiles = a2ui + '/blob/' + revision + '/typescript/core/web_core/src'

export const sources: Record<string, { label: string; url: string }> = {
  mcp: { label: 'MCP Apps 仓库', url: mcp },
  mcpOverview: {
    label: 'MCP Apps 官方概览',
    url: 'https://modelcontextprotocol.io/extensions/apps/overview',
  },
  stable: {
    label: 'MCP Apps Stable · 2026-01-26',
    url: mcp + '/blob/main/specification/2026-01-26/apps.mdx',
  },
  draft: { label: 'MCP Apps Draft', url: mcp + '/blob/main/specification/draft/apps.mdx' },
  accessibility: { label: 'MCP Apps 无障碍议题 #431', url: mcp + '/issues/431' },
  csp: { label: 'MCP Apps 网络策略', url: mcp + '/blob/main/docs/csp-cors.md' },
  mcpMatrix: {
    label: 'MCP 客户端支持矩阵',
    url: 'https://modelcontextprotocol.io/extensions/client-matrix',
  },
  gen: { label: 'Generative UI 项目演示', url: 'https://generativeui.github.io/' },
  paper: { label: 'Generative UI 论文', url: 'https://arxiv.org/html/2604.09577v1' },
  openaiVisualize: {
    label: 'ChatGPT 交互式可视化',
    url: 'https://openai.com/index/new-ways-to-learn-math-and-science-in-chatgpt/',
  },
  agyMcp: { label: 'Antigravity MCP 与 UI 文档', url: 'https://antigravity.google/docs/mcp' },
  a2ui: { label: 'A2UI 仓库', url: a2ui },
  a2uiOverview: { label: 'A2UI 工作原理', url: a2uiSite + '/concepts/overview/' },
  v1: {
    label: 'A2UI v1.0 规范',
    url: a2ui + '/blob/main/specification/v1_0/docs/a2ui_protocol.md',
  },
  messages: { label: 'A2UI 消息参考', url: a2uiSite + '/concepts/messages/' },
  data: { label: 'A2UI 数据绑定', url: a2uiSite + '/concepts/data-binding/' },
  pointer: { label: 'RFC 6901 · JSON Pointer', url: 'https://www.rfc-editor.org/rfc/rfc6901' },
  catalogs: { label: 'A2UI 组件清单', url: a2uiSite + '/concepts/catalogs/' },
  actions: { label: 'A2UI 动作与函数', url: a2uiSite + '/concepts/actions-and-functions/' },
  integration: { label: 'A2UI 智能体接入指南', url: a2uiSite + '/guides/agent-integration/' },
  a2uiMcp: { label: '通过 MCP 提供 A2UI 布局', url: a2uiSite + '/guides/a2ui-over-mcp/' },
  mcpInA2ui: { label: '在 A2UI 中嵌入 MCP Apps', url: a2uiSite + '/guides/mcp-apps-in-a2ui/' },
  processor: { label: '消息处理器源码', url: coreFiles + '/processing/message-processor.ts' },
  resolver: { label: '节点解析器源码', url: coreFiles + '/resolution/node-resolver.ts' },
  signalCore: { label: 'Signal 实现源码', url: coreFiles + '/reactivity/signals.ts' },
  model: { label: 'DataModel 源码', url: coreFiles + '/state/data-model.ts' },
  reactRender: { label: 'React 渲染与提交', url: 'https://react.dev/learn/render-and-commit' },
  externalStore: {
    label: 'React 外部状态订阅',
    url: 'https://react.dev/reference/react/useSyncExternalStore',
  },
  binder: { label: '绑定逻辑源码', url: coreFiles + '/resolution/generic-binder.ts' },
  react: { label: 'React 渲染器文档', url: reactFiles + '/README.md' },
  surface: { label: 'A2uiSurface.tsx', url: reactFiles + '/src/A2uiSurface.tsx' },
  nodeView: { label: 'node-view.tsx', url: reactFiles + '/src/node-view.tsx' },
  adapter: { label: 'React 组件适配源码', url: reactFiles + '/src/adapter.tsx' },
}
