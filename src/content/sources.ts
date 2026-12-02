const mcpRepo = 'https://github.com/modelcontextprotocol/ext-apps'
const a2uiRepo = 'https://github.com/a2ui-project/a2ui'
const a2uiSite = 'https://a2ui.org'
const revision = '36725eee042da90c526f469f94246f96e16fdc35'
const reactFiles = `${a2uiRepo}/blob/${revision}/typescript/renderers/react`
const coreFiles = `${a2uiRepo}/blob/${revision}/typescript/core/web_core/src`

export const sources = {
  // 生成式 UI 与交互实例
  paper: {
    label: 'Generative UI 论文（arXiv:2604.09577）',
    url: 'https://arxiv.org/html/2604.09577v1',
  },
  gen: {
    label: 'Generative UI 项目主页与演示',
    url: 'https://generativeui.github.io/',
  },
  openaiVisualize: {
    label: 'ChatGPT 交互式可视化介绍',
    url: 'https://openai.com/index/new-ways-to-learn-math-and-science-in-chatgpt/',
  },
  agyMcp: {
    label: 'Antigravity MCP 与 UI 文档',
    url: 'https://antigravity.google/docs/mcp',
  },

  // MCP Apps 规范与安全
  mcpOverview: {
    label: 'MCP Apps 官方概览',
    url: 'https://modelcontextprotocol.io/extensions/apps/overview',
  },
  stable: {
    label: 'MCP Apps 规范（2026-01-26 Stable）',
    url: `${mcpRepo}/blob/main/specification/2026-01-26/apps.mdx`,
  },
  csp: {
    label: 'MCP Apps 沙箱 CSP 与网络策略',
    url: `${mcpRepo}/blob/main/docs/csp-cors.md`,
  },
  mcpMatrix: {
    label: 'MCP 客户端扩展支持矩阵',
    url: 'https://modelcontextprotocol.io/extensions/client-matrix',
  },
  accessibility: {
    label: 'MCP Apps 跨 iframe 焦点议题 #431',
    url: `${mcpRepo}/issues/431`,
  },

  // A2UI 协议规范与概念
  a2ui: {
    label: 'A2UI 官方仓库',
    url: a2uiRepo,
  },
  v1: {
    label: 'A2UI v1.0 协议规范',
    url: `${a2uiRepo}/blob/main/specification/v1_0/docs/a2ui_protocol.md`,
  },
  a2uiOverview: {
    label: 'A2UI 架构与工作原理',
    url: `${a2uiSite}/concepts/overview/`,
  },
  messages: {
    label: 'A2UI 消息结构参考',
    url: `${a2uiSite}/concepts/messages/`,
  },
  catalogs: {
    label: 'A2UI 组件目录（Catalog）文档',
    url: `${a2uiSite}/concepts/catalogs/`,
  },
  data: {
    label: 'A2UI 数据绑定文档',
    url: `${a2uiSite}/concepts/data-binding/`,
  },
  actions: {
    label: 'A2UI 动作与受控函数文档',
    url: `${a2uiSite}/concepts/actions-and-functions/`,
  },
  pointer: {
    label: 'RFC 6901 · JSON Pointer 规范',
    url: 'https://www.rfc-editor.org/rfc/rfc6901',
  },
  a2uiMcp: {
    label: '通过 MCP 传输 A2UI 指南',
    url: `${a2uiSite}/guides/a2ui-over-mcp/`,
  },
  mcpInA2ui: {
    label: '在 A2UI 中嵌入 MCP Apps 指南',
    url: `${a2uiSite}/guides/mcp-apps-in-a2ui/`,
  },

  // @a2ui/web_core 与 @a2ui/react 实现
  react: {
    label: '@a2ui/react 渲染器文档',
    url: `${reactFiles}/README.md`,
  },
  processor: {
    label: 'web_core · MessageProcessor 源码',
    url: `${coreFiles}/processing/message-processor.ts`,
  },
  resolver: {
    label: 'web_core · NodeResolver 源码',
    url: `${coreFiles}/resolution/node-resolver.ts`,
  },
  binder: {
    label: 'web_core · GenericBinder 源码',
    url: `${coreFiles}/resolution/generic-binder.ts`,
  },
  model: {
    label: 'web_core · DataModel 源码',
    url: `${coreFiles}/state/data-model.ts`,
  },
  surface: {
    label: '@a2ui/react · A2uiSurface 源码',
    url: `${reactFiles}/src/A2uiSurface.tsx`,
  },
  nodeView: {
    label: '@a2ui/react · useNodeView 源码',
    url: `${reactFiles}/src/node-view.tsx`,
  },
  adapter: {
    label: '@a2ui/react · 组件适配层源码',
    url: `${reactFiles}/src/adapter.tsx`,
  },
  externalStore: {
    label: 'React · useSyncExternalStore 文档',
    url: 'https://react.dev/reference/react/useSyncExternalStore',
  },
} satisfies Record<string, { label: string; url: string }>

export type SourceId = keyof typeof sources
