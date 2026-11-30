import { chapterSlides } from './types'

export const decision = chapterSlides('decision', [
  {
    id: 'comparison',
    title: 'MCP Apps 与 A2UI 逐维对照',
    nav: '双协议对照',
    visual: {
      kind: 'table',
      headers: ['对比维度', 'MCP Apps', 'A2UI'],
      rows: [
        ['交付载体', '预声明 HTML 资源 + MCP 工具结果。', '有序 JSON 消息流（组件图 + 数据模型）。'],
        [
          '界面主导权',
          '工具团队完全掌控 Web 实现，Host 管容器边界。',
          'Agent 负责编排结构，宿主团队掌控原生组件与视觉。',
        ],
        [
          '状态与通信',
          'View 本地状态 + Host postMessage 桥接。',
          'Surface DataModel 响应式绑定 + Action / 双向 RPC。',
        ],
        [
          '增量更新粒度',
          '复用缓存模板，由工具返回或本地脚本刷新。',
          '按组件 ID 或 JSON Pointer 路径做细粒度推送。',
        ],
        [
          '跨端与接入成本',
          '强依赖 Web 容器；需逐宿主核验 CSP、尺寸与焦点。',
          '天然适配多端原生渲染；需持续维护各端 Catalog 对齐。',
        ],
        [
          '核心安全防线',
          '跨源沙箱隔离脚本执行，收敛网络与工具代理范围。',
          '消除任意脚本执行，严格校验 Schema、层级、URL 与调用策略。',
        ],
      ],
    },
    notes: [
      '做性能对比时切忌混用口径：MCP Apps 的首帧瓶颈通常在 HTML 资源冷启动与 iframe 初始化，A2UI 的瓶颈则在模型结构化解码与流式校验。',
      '两条技术路线有一条共同铁律：大体积确定性业务数据（如长账单、航线列表）走后端工具或数据通道直出，不要让大模型逐字复述。',
    ],
    sources: ['stable', 'v1', 'a2uiMcp'],
  },
  {
    id: 'technical-selection',
    title: '按业务场景选择技术路线',
    nav: '场景选型决策',
    visual: { kind: 'selector' },
    notes: [
      '现场分享时可切换四个典型场景对比：工具外发给第三方聊天客户端、自有跨端 App 动态采集、高风控核心确认主链路，以及混合工作台。',
      '渐进落地建议：先把审批、付款等高风险动作沉淀为稳定的宿主原生组件或受控工具，再用动态协议提升前置信息收集与方案对比体验。',
    ],
    sources: ['mcpOverview', 'mcpMatrix', 'a2ui', 'v1'],
  },
  {
    id: 'composition',
    title: '两条协议如何协同组合',
    nav: '协议组合架构',
    visual: {
      kind: 'diagram',
      label: 'A2UI 原生编排 + MCP 隔离视图协同',
      graph: `flowchart LR
      A["Agent"] -->|"A2UI 布局与数据"| H["宿主 Surface"]
      H -->|"Action / RPC"| A
      A -->|"MCP 工具调用"| S["MCP Server"]
      S -->|"可选 ui:// 资源"| H
      H --> V["沙箱 View 容器"]`,
      items: [
        [
          'A2UI over MCP',
          '用 MCP 工具结果或资源承载 A2UI JSON 载荷，前提是宿主具备对应 Catalog 渲染能力。',
        ],
        [
          '工作区级混搭',
          '主流程用 A2UI 编排原生表单与状态卡，遇到专业地图或复杂可视化时局部嵌入隔离的 MCP View。',
        ],
      ],
    },
    notes: [
      '生态周边的两个高频名词也常被问到：AG-UI 定位在 Agent 与前端之间的流式事件传输协议（可承载 A2UI 消息）；Vercel 的 json-render 则是另一套同属「Schema + Catalog + 组件注册表」思路的轻量前端生成式 UI 库。',
      'A2UI 仓库下的 @a2ui/catalog-mcp 也在探索在 Catalog 层接入 MCP 工具或嵌套视图组件，落地时须单独审查其 iframe 沙箱策略。',
    ],
    sources: ['a2uiMcp', 'catalogMcp', 'agui', 'jsonRender'],
  },
  {
    id: 'evaluation',
    title: '上线前的四步工程验收',
    nav: '工程验收闭环',
    visual: {
      kind: 'flow',
      items: [
        ['跑通基准链路', '先用同一业务场景实现端到端闭环，确保纯文本摘要独立可用。', 'circle-check'],
        ['量化核心指标', '监控首屏可交互时间、动作往返延迟、一次完成率与 Token / 校验开销。', 'chart'],
        [
          '注入异常演练',
          '模拟弱网乱序、半截断流、工具超时、CSP 拦截、权限拒绝与卡片重挂载。',
          'triangle-alert',
        ],
        [
          '串联线上观测',
          '以工具调用 ID 或 surfaceId 贯穿日志，对 Schema 失败、自愈重试与降级设告警。',
          'activity',
        ],
      ],
    },
    notes: [
      'MCP Apps 上线清单以「目标宿主实机矩阵」为准；A2UI 上线清单以「协议版本 + Catalog 覆盖率 + 跨端一致性测试（Conformance）」为准。',
      '埋点与排障日志需遵循数据最小化原则：记录 surfaceId、组件 ID 和 JSON Pointer 错误路径即可定位问题，避免将差旅人姓名、金额等敏感明文打入前端遥测。',
    ],
    sources: ['mcpPatterns', 'mcpMatrix', 'agents', 'eval'],
  },
])

export const references = chapterSlides('sources', [
  {
    id: 'references',
    title: '规范、源码与研究资料',
    nav: '参考资料',
    visual: {
      kind: 'sources',
      groups: [
        {
          label: 'MCP Apps',
          sources: ['stable', 'draft', 'mcpOverview', 'basicHost', 'mcpMatrix', 'mcpPatterns'],
        },
        {
          label: 'A2UI 与 React',
          sources: [
            'v1',
            'v09',
            'messages',
            'integration',
            'react',
            'surface',
            'nodeView',
            'reactChangelog',
          ],
        },
        {
          label: '生成式 UI 与生态',
          sources: [
            'paper',
            'gen',
            'pagen',
            'openaiVisualize',
            'openaiApps',
            'agyMcp',
            'a2uiMcp',
            'agui',
            'jsonRender',
          ],
        },
      ],
    },
    notes: [
      '源码级链接已固定到核对时的仓库提交（modelcontextprotocol/ext-apps @ 87bcdc8、a2ui-project/a2ui @ 36725ee），便于团队复盘具体行号与后续演进差异。',
      '各页具体引用可在右上角「讲稿与来源」面板按页查阅。',
    ],
    sources: ['mcp', 'a2ui', 'gen'],
  },
])
