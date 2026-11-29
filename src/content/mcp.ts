import { chapterSlides } from './types'

export const mcp = chapterSlides('mcp', [
  {
    id: 'mcp-architecture',
    title: '工具、宿主与 View',
    summary: 'MCP Apps 是可选扩展，允许宿主在对话中嵌入工具界面。',
    visual: {
      kind: 'diagram',
      label: '三个角色与两条通信通道',
      graph: `flowchart LR
      S["MCP Server"] <-->|"MCP 工具 / 资源"| H["Host"]
      H <-->|"JSON-RPC / postMessage"| V["沙箱 View"]`,
      items: [
        ['Server', '注册业务工具与预声明 UI 资源，返回业务结果。'],
        ['Host', '协商能力、读取资源、负责沙箱、代理工具及权限。'],
        ['View', '资源在沙箱里实例化，接收数据并处理用户交互。'],
      ],
    },
    takeaway: '核心 MCP 与 iframe 通道分别握手，Host 横跨两个边界。',
    notes: [
      '同一个资源 URI 可以服务多个工具。Host 可以预取和缓存静态模板，View 实例再接收该次工具调用的数据。',
      '协议用 View 指运行中的界面。TypeScript SDK 对应的类名仍为 App。',
    ],
    sources: ['stable', 'mcpOverview', 'bridge'],
  },
  {
    id: 'mcp-registration',
    title: '服务端声明 Tool + Resource',
    visual: {
      kind: 'code',
      label: 'Server · TypeScript（关键字段）',
      code: `const uri = 'ui://travel/review.html';
registerAppTool(server, 'review_trip', {
  inputSchema: z.object({ tripId: z.string() }),
  _meta: { ui: { resourceUri: uri } },
}, async ({ tripId }) => ({
  content: [{ type: 'text', text: '差旅申请已准备好' }],
  structuredContent: { tripId },
}));
registerAppResource(server, 'Trip Review', uri, {},
  async () => ({ contents: [{
    uri, mimeType: RESOURCE_MIME_TYPE,
    text: bundledHtml,
  }] }),
);`,
      items: [
        ['发现', '_meta.ui.resourceUri 在工具定义中声明，资源通过 resources/read 读取。'],
        ['资源', 'ui:// URI 配 text/html;profile=mcp-app，响应可用 text 或 base64 blob。'],
        ['可见性', '_meta.ui.visibility 控制 model / app 的暴露面，默认两侧可见。'],
      ],
    },
    notes: [
      '示例使用 @modelcontextprotocol/ext-apps/server 的 registerAppTool、registerAppResource 和 RESOURCE_MIME_TYPE。',
      '扩展标识是 io.modelcontextprotocol/ui。Host 在核心 MCP initialize 报告 mimeTypes，Server 可用 getUiCapability 判断是否注册 UI 版本。',
      'visibility 负责工具发现和宿主侧路由，业务服务仍应按用户和资源进行授权。',
    ],
    sources: ['stable', 'mcpServer', 'quickstart'],
  },
  {
    id: 'mcp-lifecycle',
    title: '从模型调用到 View 就绪',
    visual: {
      kind: 'diagram',
      label: 'MCP Apps 调用时序（已省略沙箱代理）',
      graph: `sequenceDiagram
      participant H as Host
      participant S as Server
      participant V as View
      H->>S: tools/call
      H->>S: resources/read（可预取）
      S-->>H: UI HTML
      H->>V: 在隔离容器中加载
      V->>H: ui/initialize
      H-->>V: 版本、能力与宿主上下文
      V-->>H: ui/notifications/initialized
      S-->>H: 工具结果
      H-->>V: tool-input → tool-result`,
      items: [
        ['输入与结果', '可有 tool-input-partial。完整 tool-input 应先于 tool-result。'],
        ['收尾', 'Host 以 ui/resource-teardown 请求 View 清理，收到响应或超时后卸载。'],
      ],
    },
    notes: [
      '图中的资源读取和工具执行可以并行。工具响应可能已经到 Host，Host 在 View ready 之后把缓冲的输入和结果按协议顺序交付。',
      'Stable 的 ui/resource-teardown 由 Host 发起。Draft 另定义 View → Host 的 ui/notifications/request-teardown 通知，用于请求关闭。',
    ],
    sources: ['stable', 'mcpOverview', 'app', 'draft'],
  },
  {
    id: 'mcp-data',
    title: '模型、界面与上下文三条数据路',
    visual: {
      kind: 'table',
      headers: ['通道', '职责与行为', '差旅审批示例'],
      rows: [
        [
          'content',
          '普通 MCP 内容块，作为对话摘要或无 UI 时的降级内容。',
          '待审批行程、总金额与下一步。',
        ],
        [
          'structuredContent',
          '机器可读的工具结果，可供 View 使用，也可能进入模型上下文。',
          '行程 ID、预算、币种和审批状态。',
        ],
        [
          '工具结果 _meta',
          '可由 Host 转给 View，适合界面专用的数据。',
          '分页游标、界面配置或详情索引。',
        ],
        ['ui/update-model-context', '请求 Host 更新后续模型上下文。', '用户已选择方案 B，待确认。'],
        [
          'ui/message',
          '向 Host 请求追加会话消息，行为受 Host 策略控制。',
          '请比较我选的行程与上一个方案。',
        ],
      ],
    },
    takeaway: '模型可见性与用户授权属于两个独立控制面。按接收方最小化数据。',
    notes: [
      '不要把 _meta 当作机密存储。Host 与 View 可以接触交付给它们的数据。',
      '用结构化数据同时支持渲染与工具编排时，明确记录每个字段的消费方。是否追加或触发模型回合取决于宿主和调用语义。',
    ],
    sources: ['stable', 'mcpPatterns'],
  },
  {
    id: 'mcp-view-sdk',
    title: '交互如何回到工具',
    summary: '高频交互在 View 内处理，业务查询和提交通过 Host 代理。',
    visual: {
      kind: 'code',
      label: 'View · TypeScript（关键调用）',
      code: `import { App } from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'Trip Review', version: '1.0.0' });
app.ontoolresult = result => renderTrip(result.structuredContent);
app.onhostcontextchanged = applyHostContext;
await app.connect();

async function approve(tripId: string) {
  const result = await app.callServerTool({
    name: 'approve_trip', arguments: { tripId },
  });
  renderTrip(result.structuredContent);
}`,
      items: [
        ['App', '在 connect 前注册回调，处理结果、取消、上下文变化与清理。'],
        ['AppBridge', 'Host 负责转发并决定工具可见性、展示模式与可用能力。'],
        ['业务回程', '工具调用可绕开模型回合。审批工具仍校验权限并处理幂等。'],
      ],
    },
    notes: [
      'React View 亦可用 @modelcontextprotocol/ext-apps/react 的 hook。框架不影响 iframe 协议。',
      'Host Context 可提供主题、容器尺寸、显示模式、地区及 CSS 变量。View 应适应实际返回的上下文。',
      'Draft 和当前 SDK 还包含下载及 View 向 Host 暴露工具等演进能力。能力取决于目标版本与 Host。',
    ],
    sources: ['app', 'bridge', 'draft'],
  },
  {
    id: 'mcp-sandbox',
    title: '沙箱隔离与宿主策略',
    summary: 'UI 资源可以执行 JavaScript。',
    visual: {
      kind: 'table',
      headers: ['机制', '约束', '实现关注点'],
      rows: [
        [
          'Stable Web 架构',
          'Host → 跨源 Sandbox proxy → 内层 View。',
          '核对 srcdoc、Sandbox 握手、消息源和 origin。',
        ],
        ['Draft Web 架构', '定义隔离与策略要求，允许不同 iframe 组织方式。', '按目标版本测试实际宿主。'],
        [
          'CSP / iframe allow',
          '资源可申报连接、加载、框架、基础 URI 及设备权限。',
          'Host 按白名单判定，权限请求与授权分别处理。',
        ],
        ['消息与后端工具', 'Host 验证来源、参数与可调用范围。', '敏感操作在后端校验并以可信界面确认。'],
      ],
    },
    notes: [
      'Stable 的双层机制与 Draft 对 framing 的放宽须分开读。',
      '启用 allow-same-origin 与拥有宿主同源访问权是两件事。存储可用性受隔离源、浏览器策略及宿主实现影响，不能假设一律抛错或一律持久。',
      '网络白名单外还要考虑 CORS、外部资源可用性、View 发起的链接和隐私数据流。',
    ],
    sources: ['stable', 'draft', 'basicHost', 'csp', 'auth'],
  },
  {
    id: 'mcp-host-routing',
    title: 'Host 如何路由消息和权限',
    visual: {
      kind: 'table',
      headers: ['方向与类别', '代表消息', '宿主职责'],
      rows: [
        [
          'Host → View 通知',
          'ui/notifications/tool-input、tool-result、tool-cancelled、host-context-changed。',
          '等待 View 就绪，关联工具调用，更新主题和容器尺寸。',
        ],
        [
          'View → Host 请求',
          'ui/open-link、ui/request-display-mode、ui/message、ui/update-model-context。',
          '验证来源与参数，按宿主策略响应或拒绝。',
        ],
        [
          'View → Host → Server',
          'tools/call、resources/read。',
          '只代理受支持的方法。app-only 工具不得跨 Server 调用。',
        ],
        ['宿主资源回收', 'ui/resource-teardown。', '向 View 发请求，让它清理，再卸载。记录超时与取消。'],
      ],
    },
    notes: [
      'AppBridge 提供类型化的发送和接收接口。宿主接入工具、资源及授权策略时，仍要分别实现适当的处理器。',
      '尺寸走 hostContext.containerDimensions。View 可以报告内容高度，宿主仍控制容器的实际尺寸。',
      '切换 displayMode、打开链接与追加用户消息均应按宿主返回结果展示反馈。',
    ],
    sources: ['stable', 'bridge', 'basicHost'],
  },
  {
    id: 'mcp-scenarios',
    title: '适用边界与已知缺口',
    visual: {
      kind: 'cards',
      items: [
        [
          '适合',
          '已有专用 Web View，工具团队负责完整体验，如交互图表、地图、文件预览和多阶段工具操作。',
          'circle-check',
        ],
        [
          '应谨慎',
          '宿主无扩展支持、强原生移动体验、跨消息长期复用状态、统一设计系统与键盘操作要求很强。',
          'panels',
        ],
        [
          '工程成本',
          '要处理宿主能力差异、iframe 启动与 CSP、焦点与高度、版本和缓存、沉睡及复开、资源体积与故障降级。',
          'triangle-alert',
        ],
      ],
    },
    takeaway: '主工具保留有意义的文本结果，在目标宿主核验首帧、焦点、权限、撤销与无 UI 回退。',
    notes: [
      '交互可操作性不能通过“宿主宣称支持扩展”推断。真实测试覆盖加载、取消、重新挂载、工具错误、全屏和权限拒绝。',
      '可将前端资产打成自包含 HTML，降低对外部 CDN 及路径的依赖。View 可短命，业务状态应有明确的持久化归属。',
      '社区客户端矩阵用于筛选测试范围，各宿主的 Draft 特性支持需要另行验证。',
    ],
    sources: ['mcpMatrix', 'mcpPatterns', 'quickstart'],
  },
  {
    id: 'mcp-open-issues',
    title: '实现中的三个已知缺口',
    visual: {
      kind: 'table',
      headers: ['问题', '观察', '验证方式'],
      rows: [
        [
          '跨容器可访问性 · #431',
          'Issue 讨论键盘焦点、读屏、尺寸和缩放缺少明确互操作约定。',
          '在实际 Host 用键盘进出 View，并检查展开、关闭后焦点和读屏顺序。',
        ],
        [
          '模型上下文确认 · #852',
          'View 可以请求更新上下文，当前接口难以确认下一个模型回合是否实际收到。',
          '把影响业务结果的状态保存到工具，独立观察 Host 接收和模型使用情况。',
        ],
        [
          '运行时字体 · #873',
          '报告指出 applyHostFonts 可能忽略 host-context-changed 后的新字体。',
          '在目标 SDK 和 Host 组合上切换字体，记录初次加载和后续变化。',
        ],
      ],
    },
    notes: [
      '截至 2026-11-29，这三项是针对规范或 SDK 的公开讨论。实际影响随 Host 和 SDK 版本变化。',
      '问题编号用于复核背景和后续修复。测试发布版时应记录具体宿主及扩展版本。',
    ],
    sources: ['mcpAccessibility', 'mcpContextAck', 'mcpHostFonts'],
  },
  {
    id: 'mcp-version',
    title: 'Stable、Draft 与 SDK 分别看',
    visual: {
      kind: 'table',
      headers: ['层面', '本次核对基线', '接入影响'],
      rows: [
        [
          '协议 Stable',
          'SEP-1865 · 2026-01-26。',
          '基于稳定资源格式、初始化、桥接和生命周期测试基本互通。',
        ],
        [
          '协议 Draft',
          '隔离仍是必需，Web 容器组织更灵活。还描述 View 提供工具及关闭请求等演进能力。',
          '通过目标 Host 的能力与实际行为确认支持。',
        ],
        [
          'SDK 2.x',
          '迁移到拆分的 MCP SDK，使用新的类型与 Standard JSON Schema。',
          '1.x / 2.x View 和 Host 的 ui/* wire 保持互通。代码依赖分别升级及测试。',
        ],
        [
          '宿主与降级',
          '主工具返回可独立理解的 MCP 结果。',
          '在无扩展、沙箱启动失败、权限被拒的情况下保留业务入口。',
        ],
      ],
    },
    notes: [
      'SDK 版本号不能代表协商后的规范版本。规范覆盖的功能也有必需和可选两种，宿主接入需要按场景记录能力。',
      '如果 View 依赖大型前端包，分别测冷启动、资源缓存命中面和首次可操作时间。可通过拆分业务数据与版本化 HTML 缓存降低成本。',
    ],
    sources: ['stable', 'draft', 'mcpMigration', 'mcpMatrix'],
  },
])
