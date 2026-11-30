const mcp = 'https://github.com/modelcontextprotocol/ext-apps'
const a2ui = 'https://github.com/a2ui-project/a2ui'
const a = 'https://a2ui.org'
const a2uiRevision = '36725eee042da90c526f469f94246f96e16fdc35'
const mcpRevision = '87bcdc8cb626d214917f7485595169d1540db61d'
const core = a2ui + '/tree/' + a2uiRevision + '/typescript/core/web_core'
const react = a2ui + '/tree/' + a2uiRevision + '/typescript/renderers/react'
const coreFiles = core.replace('/tree/', '/blob/')
const reactFiles = react.replace('/tree/', '/blob/')

export const sources: Record<string, { label: string; url: string }> = {
  mcp: { label: 'MCP Apps 仓库', url: mcp },
  stable: {
    label: 'MCP Apps Stable · 2026-01-26',
    url: mcp + '/blob/main/specification/2026-01-26/apps.mdx',
  },
  draft: {
    label: 'MCP Apps Draft',
    url: mcp + '/blob/' + mcpRevision + '/specification/draft/apps.mdx',
  },
  mcpOverview: { label: 'MCP Apps Overview', url: mcp + '/blob/main/docs/overview.md' },
  app: { label: 'View SDK · App', url: mcp + '/blob/' + mcpRevision + '/src/app.ts' },
  bridge: { label: 'Host SDK · AppBridge', url: mcp + '/blob/' + mcpRevision + '/src/app-bridge.ts' },
  mcpServer: { label: 'MCP Apps · Server SDK', url: mcp + '/blob/main/src/server/index.ts' },
  basicHost: { label: 'Basic Host 参考实现', url: mcp + '/tree/main/examples/basic-host' },
  quickstart: { label: 'MCP Apps Quickstart', url: mcp + '/blob/main/docs/quickstart.md' },
  mcpPatterns: { label: 'MCP Apps 工程模式', url: mcp + '/blob/main/docs/patterns.md' },
  mcpMigration: {
    label: 'MCP Apps SDK 2.x 迁移说明',
    url: mcp + '/blob/' + mcpRevision + '/docs/migrate-to-2.md',
  },
  csp: { label: 'MCP Apps · CSP / CORS', url: mcp + '/blob/main/docs/csp-cors.md' },
  auth: { label: 'MCP Apps 授权', url: mcp + '/blob/main/docs/authorization.md' },
  mcpMatrix: {
    label: 'MCP 扩展支持矩阵',
    url: 'https://modelcontextprotocol.io/extensions/client-matrix',
  },
  mcpAccessibility: { label: '可访问性 · #431', url: mcp + '/issues/431' },
  mcpContextAck: { label: '模型上下文反馈 · #852', url: mcp + '/issues/852' },
  mcpHostFonts: { label: '字体更新 · #873', url: mcp + '/issues/873' },
  gen: { label: 'Generative UI 项目与演示', url: 'https://generativeui.github.io/' },
  paper: { label: 'arXiv:2604.09577v1', url: 'https://arxiv.org/html/2604.09577v1' },
  pagen: { label: 'PAGEN 评测数据集', url: 'https://generativeui.github.io/pagen/' },
  openaiVisualize: {
    label: 'ChatGPT 交互式可视化',
    url: 'https://openai.com/index/new-ways-to-learn-math-and-science-in-chatgpt/',
  },
  openaiApps: { label: 'OpenAI Apps SDK（MCP）', url: 'https://developers.openai.com/apps-sdk' },
  agyMcp: { label: 'Antigravity MCP 与 UI 文档', url: 'https://antigravity.google/docs/mcp' },
  a2ui: { label: 'A2UI 仓库', url: a2ui },
  versions: { label: 'A2UI 版本清单', url: a2ui + '/blob/main/specification/versions.json' },
  v1: { label: 'A2UI v1.0 规范', url: a + '/specification/v1.0-a2ui/' },
  v09: { label: 'A2UI v0.9.1 规范', url: a + '/specification/v0.9.1-a2ui/' },
  messages: { label: 'A2UI 消息参考', url: a + '/concepts/messages/' },
  data: { label: 'A2UI 数据模型与绑定', url: a + '/concepts/data-binding/' },
  pointer: { label: 'RFC 6901 · JSON Pointer', url: 'https://www.rfc-editor.org/rfc/rfc6901' },
  catalogs: { label: 'A2UI Catalog', url: a + '/concepts/catalogs/' },
  inference: { label: 'A2UI 推理格式', url: a + '/concepts/inference-formats/' },
  actions: { label: 'A2UI Actions / Events / Functions', url: a + '/concepts/actions-and-functions/' },
  integration: { label: 'A2UI Agent 接入与重试', url: a + '/guides/agent-integration/' },
  agents: { label: 'A2UI Agent SDK', url: a + '/concepts/sdks/#agent-sdk' },
  gaps: {
    label: 'TypeScript Agent SDK · KNOWN_GAPS',
    url: a2ui + '/blob/main/typescript/agents/a2ui_agent/KNOWN_GAPS.md',
  },
  eval: { label: 'A2UI · conformance 与 eval', url: a2ui + '/tree/main/eval' },
  renderers: { label: 'A2UI Renderer SDK', url: a + '/concepts/sdks/#renderer-sdk' },
  core: { label: '@a2ui/web_core', url: core },
  processor: { label: 'MessageProcessor 源码', url: coreFiles + '/src/processing/message-processor.ts' },
  resolver: { label: 'NodeResolver 源码', url: coreFiles + '/src/resolution/node-resolver.ts' },
  binder: { label: 'GenericBinder 源码', url: coreFiles + '/src/resolution/generic-binder.ts' },
  react: { label: '@a2ui/react · README', url: react },
  surface: { label: 'A2uiSurface.tsx', url: reactFiles + '/src/A2uiSurface.tsx' },
  nodeView: { label: 'node-view.tsx', url: reactFiles + '/src/node-view.tsx' },
  adapter: { label: 'adapter.tsx', url: reactFiles + '/src/adapter.tsx' },
  reactChangelog: { label: '@a2ui/react · CHANGELOG', url: reactFiles + '/CHANGELOG.md' },
  a2uiMcp: { label: 'A2UI over MCP', url: a + '/guides/a2ui-over-mcp/' },
  catalogMcp: { label: '@a2ui/catalog-mcp', url: a2ui + '/tree/main/typescript/catalogs/mcp' },
  transport: { label: 'A2UI 传输契约', url: a + '/specification/v1.0-a2ui/#transport-decoupling' },
  agui: { label: 'AG-UI 官方文档', url: 'https://docs.ag-ui.com/' },
  jsonRender: { label: 'json-render 仓库', url: 'https://github.com/vercel-labs/json-render' },
}
