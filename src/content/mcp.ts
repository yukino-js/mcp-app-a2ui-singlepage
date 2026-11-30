import { chapterSlides } from './types'

export const mcp = chapterSlides('mcp', [
  {
    id: 'mcp-architecture',
    title: '工具、宿主与沙箱 View',
    nav: '架构与双通道',
    summary:
      'MCP Apps（SEP-1865）是目前跨 AI 客户端落地最广的界面扩展标准，让工具将预构建 Web 视图安全嵌入对话宿主。',
    visual: {
      kind: 'diagram',
      label: '三个角色与两条独立通道',
      graph: `flowchart LR
      S["MCP Server"] <-->|"MCP 工具 / 资源"| H["Host"]
      H <-->|"JSON-RPC / postMessage"| V["沙箱 View"]`,
      items: [
        ['Server', '注册业务工具与 ui:// HTML 资源，执行工具逻辑并返回结构化数据。'],
        ['Host', '协商扩展能力、加载沙箱容器、转发消息并执行权限与策略审查。'],
        ['View', '运行在隔离 iframe 内的前端实例，渲染工具结果并响应用户操作。'],
      ],
    },
    takeaway: 'Server↔Host 与 Host↔View 分别握手，Host 居中收敛渲染、路由与授权边界。',
    notes: [
      'Claude、ChatGPT（Apps SDK）、VS Code、Cursor、Goose 与 Antigravity 均基于这套模型互通。与 Visualize 类实时写 HTML 不同，多个工具可复用同一个 ui:// 静态资源，Host 预取缓存后每次仅向 View 注入当次输入与结果。',
      '规范文本统称运行态界面为 View；官方 TypeScript SDK（@modelcontextprotocol/ext-apps）的客户端入口类名沿用 App。',
    ],
    sources: ['stable', 'mcpOverview', 'openaiApps', 'agyMcp'],
  },
  {
    id: 'mcp-registration',
    title: '服务端声明 Tool 与 UI Resource',
    nav: '服务端声明',
    visual: {
      kind: 'code',
      label: 'Server · TypeScript',
      language: 'typescript',
      code: `const uri = 'ui://travel/review.html';
registerAppTool(server, 'review_trip', {
  inputSchema: z.object({ tripId: z.string() }),
  _meta: { ui: { resourceUri: uri } },
}, async ({ tripId }) => ({
  content: [{ type: 'text', text: '上海→杭州差旅单待确认（¥680）' }],
  structuredContent: { tripId, budget: 680 },
}));
registerAppResource(server, 'Trip Review', uri, {},
  async () => ({ contents: [{
    uri, mimeType: RESOURCE_MIME_TYPE,
    text: bundledHtml,
  }] }),
);`,
      items: [
        ['关联声明', '工具通过 _meta.ui.resourceUri 绑定界面模板，Host 经 resources/read 拉取内容。'],
        ['资源格式', '使用 ui:// 协议与 text/html;profile=mcp-app，支持内联文本或 base64 blob。'],
        [
          '调用可见性',
          '_meta.ui.visibility 控制向 model 或 app 暴露；仅供界面刷新用的工具可设为 ["app"]。',
        ],
      ],
    },
    notes: [
      '示例基于 @modelcontextprotocol/ext-apps/server 的 registerAppTool、registerAppResource 与 RESOURCE_MIME_TYPE 常量。',
      '扩展标识为 io.modelcontextprotocol/ui。Host 在 MCP initialize 阶段上报支持的 mimeTypes，Server 可用 getUiCapability 按需降级。',
      'visibility 仅控制工具暴露与宿主侧路由，不能替代服务端针对当前登录用户的权限校验。',
    ],
    sources: ['stable', 'mcpServer', 'quickstart'],
  },
  {
    id: 'mcp-lifecycle',
    title: '从模型调用到 View 就绪',
    nav: '加载与握手时序',
    visual: {
      kind: 'diagram',
      label: 'MCP Apps 启动时序（省略外层沙箱代理帧）',
      graph: `sequenceDiagram
      participant H as Host
      participant S as Server
      participant V as View
      H->>S: tools/call
      H->>S: resources/read（可预取缓存）
      S-->>H: UI HTML
      H->>V: 挂载隔离容器
      V->>H: ui/initialize
      H-->>V: 协议版本、能力与 HostContext
      V-->>H: ui/notifications/initialized
      S-->>H: 工具执行结果
      H-->>V: tool-input → tool-result`,
      items: [
        ['有序交付', '流式阶段可先推 tool-input-partial；完整 tool-input 保证先于 tool-result 到达。'],
        ['优雅卸载', '销毁前由 Host 发送 ui/resource-teardown 请求，待 View 清理响应或超时后移除容器。'],
      ],
    },
    notes: [
      'resources/read 与 tools/call 可并行发起：若工具结果在 View 完成握手前返回，Host 会先缓冲，待收到 ui/notifications/initialized 后按序重放。',
      'Stable 规范仅定义 Host → View 的 ui/resource-teardown 请求；Draft 草案新增 View → Host 的 ui/notifications/request-teardown 主动关闭通知。',
    ],
    sources: ['stable', 'mcpOverview', 'app', 'draft'],
  },
  {
    id: 'mcp-view-sdk',
    title: 'View 内交互与工具调用',
    nav: 'View SDK 与交互',
    summary: '高频筛选和表单编辑留在前端本地状态，跨边界查询与审批提交经 Host 代理回 Server。',
    visual: {
      kind: 'code',
      label: 'View · TypeScript',
      language: 'typescript',
      code: `import { App } from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'Trip Review', version: '1.0.0' });
app.ontoolresult = (result) => renderTrip(result.structuredContent);
app.onhostcontextchanged = applyHostContext;
await app.connect();

async function approve(tripId: string, budget: number) {
  const result = await app.callServerTool({
    name: 'approve_trip',
    arguments: { tripId, budget },
  });
  renderTrip(result.structuredContent);
}`,
      items: [
        [
          '连接前注册',
          '在 connect() 前绑定结果、取消、宿主上下文变更与 teardown 回调，避免漏接初始帧。',
        ],
        ['宿主桥接', 'Host 侧 AppBridge 负责转发请求，并同步主题、容器尺寸、显示模式与语言环境。'],
        [
          '直连服务端',
          'callServerTool 直接调用 MCP 工具而不必消耗模型推理回合；写接口须自行保证权限与幂等。',
        ],
      ],
    },
    notes: [
      'React 项目可直接使用 @modelcontextprotocol/ext-apps/react 提供的 useApp、useHostStyles 等 Hook，底层 postMessage 协议完全一致。',
      'Draft 与新版 SDK 正在演进文件下载、View 反向向 Host 注册前端工具等能力，落地前需核对目标宿主支持度。',
    ],
    sources: ['app', 'bridge', 'draft'],
  },
  {
    id: 'mcp-data',
    title: '模型、界面与会话的数据分流',
    nav: '五类数据通道',
    visual: {
      kind: 'table',
      headers: ['通道', '流向与职责', '差旅审批示例'],
      rows: [
        [
          'content',
          'Server → 模型与会话：标准文本块，兼作无 UI 宿主的降级展示。',
          '「上海→杭州差旅单待审批，预算 ¥680。」',
        ],
        [
          'structuredContent',
          'Server → View（亦可能进入模型上下文）：供界面消费的结构化业务载荷。',
          '行程明细、金额、币种与当前审批节点。',
        ],
        [
          '结果 _meta',
          'Server → View（经 Host 转发）：仅服务于界面渲染的附加元数据。',
          '分页游标、表格列配置或前端视图状态。',
        ],
        [
          'ui/update-model-context',
          'View → Host：将用户在界面内的关键选择同步给后续模型回合。',
          '「用户已切换至高铁方案 B，预算下调为 ¥520。」',
        ],
        [
          'ui/message',
          'View → Host：请求向当前对话追加消息，是否触发新回合由宿主策略决定。',
          '「请帮我对比方案 B 与公司差旅标准。」',
        ],
      ],
    },
    takeaway: '模型上下文可见性与用户数据权限分属两个控制面，按实际消费方最小化字段。',
    notes: [
      '切勿将 _meta 当作机密通道：数据只要发往客户端，Host 与沙箱前端均可读取；敏感凭据应留在服务端会话中。',
      '当 structuredContent 同时被模型与界面读取时，避免塞入大体积渲染配置，以免挤占上下文窗口。',
    ],
    sources: ['stable', 'mcpPatterns'],
  },
  {
    id: 'mcp-host-routing',
    title: 'Host 的消息路由与边界管控',
    nav: 'Host 路由职责',
    visual: {
      kind: 'table',
      headers: ['通信方向', '代表消息', 'Host 核心职责'],
      rows: [
        [
          'Host → View 通知',
          'ui/notifications/tool-input、tool-result、tool-cancelled、host-context-changed',
          '等待 View 完成初始化后投递数据；推送主题切换与容器尺寸变更。',
        ],
        [
          'View → Host 请求',
          'ui/open-link、ui/request-display-mode、ui/message、ui/update-model-context',
          '校验消息来源与参数合法性，按安全策略弹窗确认、执行或拒绝。',
        ],
        [
          'View → Host → Server',
          'tools/call、resources/read',
          '仅代理受支持的 MCP 方法；限制 app-only 工具只能访问所属 Server。',
        ],
        [
          '容器生命周期回收',
          'ui/resource-teardown',
          '通知 View 保存瞬态数据并清理监听，超时后强制销毁容器与挂起调用。',
        ],
      ],
    },
    notes: [
      'AppBridge 封装了协议帧收发与类型校验，但具体的外链白名单、全屏切换许可与工具鉴权仍需宿主逐项注入处理器。',
      '容器尺寸由 Host 掌握：View 可上报内容尺寸变化，最终宽高仍以 hostContext.containerDimensions 为准。',
    ],
    sources: ['stable', 'bridge', 'basicHost'],
  },
  {
    id: 'mcp-sandbox',
    title: '沙箱隔离与宿主安全策略',
    nav: '沙箱与 CSP',
    summary: 'View 内可执行任意前端脚本，安全边界依赖跨源 iframe 隔离与声明式 CSP 白名单。',
    visual: {
      kind: 'table',
      headers: ['隔离层面', '协议要求', '前端与宿主实现要点'],
      rows: [
        [
          'Stable Web 容器',
          'Host → 跨源 Sandbox Proxy → 内层 View 双层嵌套。',
          '确保内层 View 与宿主不同源，严格核验 postMessage 的 source 与 origin。',
        ],
        [
          'Draft 容器演进',
          '保留源隔离硬性要求，放宽具体 iframe 层级组织方式。',
          '面向多宿主发布时，不假设固定 DOM 层级，按实际宿主做集成回归。',
        ],
        [
          'CSP 与设备权限',
          '资源通过 _meta.ui.csp 与 permissions 申报外联域名和硬件能力。',
          '未申报外链默认阻断；宿主可进一步收紧 connect-src、resourceDomains 与 allow 属性。',
        ],
        [
          '敏感操作确认',
          '界面态输入不等同于最终用户授权。',
          '付款、审批通过等不可逆写操作由服务端复核身份，必要时由可信宿主弹窗二次确认。',
        ],
      ],
    },
    notes: [
      '即使沙箱配置了独立 origin 下的 allow-same-origin，也不意味着 View 能访问宿主的 Cookie 或 localStorage；同时浏览器隐私策略可能随时清空沙箱存储，业务状态不能只放前端缓存。',
      '加载外部字体、地图瓦片或静态资源时，务必在服务端资源元数据中显式配置 resourceDomains，否则会被默认 CSP 拦截。',
    ],
    sources: ['stable', 'draft', 'basicHost', 'csp', 'auth'],
  },
  {
    id: 'mcp-version',
    title: '协议版本与 SDK 演进基线',
    nav: '版本与 SDK',
    visual: {
      kind: 'table',
      headers: ['维度', '当前核对基线', '工程接入影响'],
      rows: [
        [
          'Stable 规范',
          'SEP-1865 · 2026-01-26',
          '围绕 ui:// 资源、初始化握手、工具桥接与 teardown 建立跨宿主基础互通。',
        ],
        [
          'Draft 草案',
          'ext-apps 主干演进规范',
          '补充更灵活的 Web 容器形态、主动关闭请求与 View 暴露工具等可选特性。',
        ],
        [
          'TypeScript SDK 2.x',
          '对齐拆分后的新版 MCP SDK 与 Standard JSON Schema',
          '1.x 与 2.x 的 ui/* 线协议保持兼容，升级主要涉及包拆分与类型签名调整。',
        ],
        [
          '无 UI 兜底',
          '主工具始终返回可读的文本 content',
          '在不支持扩展、CSP 加载失败或用户禁用面板时，对话主流程仍可闭环。',
        ],
      ],
    },
    notes: [
      'SDK 大版本号不等于线协议版本号：接入时既要看 npm 包版本，也要看 initialize 阶段实际协商出的扩展能力。',
      '重型前端视图建议构建为单文件自包含 HTML（如配合 vite-plugin-singlefile），减少外链请求并提升宿主预取缓存命中率。',
    ],
    sources: ['stable', 'draft', 'mcpMigration', 'mcpMatrix'],
  },
  {
    id: 'mcp-open-issues',
    title: '现阶段的三个互操作缺口',
    nav: '已知互操作缺口',
    visual: {
      kind: 'table',
      headers: ['公开议题', '现象与根因', '工程规避与验收建议'],
      rows: [
        [
          '跨 iframe 无障碍 · #431',
          '宿主与沙箱间的 Tab 焦点进出、读屏上下文衔接与缩放缺少统一细则。',
          '在目标宿主实测键盘进出、Esc 退出与面板收起后的焦点归位。',
        ],
        [
          '上下文送达回执 · #852',
          '调用 ui/update-model-context 后，View 无法获知宿主是立即注入、延迟还是丢弃。',
          '关键业务变更直接经 callServerTool 落库，不单靠模型上下文传递状态。',
        ],
        [
          '运行时字体更新 · #873',
          'applyHostFonts 首次注入 <style> 后直接跳过后续调用，动态切换的宿主字体无法覆盖。',
          '搭配 CSS 变量回退栈，并在主题/字体切换场景下实测目标 SDK 表现。',
        ],
      ],
    },
    notes: [
      '以上三项基于 modelcontextprotocol/ext-apps 仓库（核对提交 87bcdc8）的公开议题整理，各宿主客户端修复进度不一。',
      '生产验收时建议固定记录「宿主客户端版本 + ext-apps SDK 版本」，将其纳入升级回归清单。',
    ],
    sources: ['mcpAccessibility', 'mcpContextAck', 'mcpHostFonts'],
  },
  {
    id: 'mcp-scenarios',
    title: 'MCP Apps 的适用边界',
    nav: '适用边界',
    visual: {
      kind: 'cards',
      items: [
        [
          '优先采用',
          '已有成熟 Web 交互资产，且由工具团队端到端掌控体验，如专业地图、交互图表、文档审阅与多步配置器。',
          'circle-check',
        ],
        [
          '谨慎评估',
          '需要深度融入 iOS / Android 原生控件体系、跨多轮对话细粒度局部刷新，或要求零视觉割裂的统一设计系统。',
          'panels',
        ],
        [
          '主要工程投入',
          '多宿主兼容性矩阵、iframe 冷启动体积、CSP 白名单调试、高度自适应、焦点管理与纯文本兜底。',
          'triangle-alert',
        ],
      ],
    },
    takeaway: '把主工具的文本摘要做好做稳，再在目标宿主逐项验收首帧耗时、焦点进出、权限拒绝与断网回退。',
    notes: [
      '不能仅凭「某客户端在矩阵里勾选了支持」就默认体验达标：聊天卡片折叠重挂载、全屏切换和工具报错都在不同宿主有细节差异。',
      '下一章进入本次分享的核心重点：如果不发整包 HTML/JS、也不起跨源 iframe，而是让 Agent 用纯声明式数据直接编排宿主自己的 React 与原生组件库，协议和渲染器该如何设计？这就是 A2UI。',
    ],
    sources: ['mcpMatrix', 'mcpPatterns', 'quickstart'],
  },
])
