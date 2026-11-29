import { chapterSlides } from './types'

export const decision = chapterSlides('decision', [
  {
    id: 'comparison',
    title: 'MCP Apps 与 A2UI 逐维对照',
    visual: {
      kind: 'table',
      headers: ['维度', 'MCP Apps', 'A2UI'],
      rows: [
        ['交付单位', '预声明 HTML 资源 + MCP tool result。', 'Catalog、Surface 消息、组件图和数据。'],
        ['界面控制', '工具作者控制 Web 实现，Host 控制边界。', 'Agent 组合界面，宿主实现组件和策略。'],
        ['状态与交互', 'View 本地状态与 Host 桥接。', 'Surface DataModel、action 与函数 RPC。'],
        ['更新粒度', '复用 UI 资源，结果与本地状态驱动界面。', '按组件 ID 或数据路径推送增量消息。'],
        [
          '兼容性成本',
          '核验目标 Host、权限、焦点、CSP 与文本降级。',
          '核验 Catalog 对齐、主流 renderer、流式修复。',
        ],
        [
          '安全边界',
          '隔离资源执行，谨慎开放网络及工具。',
          '校验声明能力及副作用，限制 Catalog 与函数。',
        ],
      ],
    },
    notes: [
      '观测首帧时要区分资源冷启动、Agent 解码、网络、协议校验和布局执行。同一个业务需求应对齐口径再测。',
      '两条路线都可将业务事实经确定性工具提供。尽量避免让模型重复生成大数据。',
    ],
    sources: ['stable', 'v1', 'a2uiMcp'],
  },
  {
    id: 'technical-selection',
    title: '按业务场景选择技术',
    visual: { kind: 'selector' },
    notes: [
      '审批、付款等流程都应将最终授权留在可信业务边界。可先固定核心审批组件，再用协议改善外围体验。',
    ],
    sources: ['mcpOverview', 'mcpMatrix', 'a2ui', 'v1'],
  },
  {
    id: 'composition',
    title: '两条协议可以组合',
    visual: {
      kind: 'diagram',
      label: 'A2UI 界面与 MCP 工具',
      graph: `flowchart LR
      A["Agent"] -->|"A2UI 布局与数据"| H["宿主 Surface"]
      H -->|"操作与确认"| A
      A -->|"业务工具调用"| S["MCP Server"]
      S -->|"可选 HTML View"| H
      H --> V["隔离 View 容器"]`,
      items: [
        ['A2UI over MCP', '工具结果或资源携带 A2UI payload。宿主仍需具备识别与渲染能力。'],
        ['MCP Catalog', '可选 catalog 接入 MCP 工具或嵌入 McpApp。具体沙箱实现以该组件为准。'],
      ],
    },
    notes: [
      '例如用 A2UI 组合出行列表、审批和状态反馈，再用隔离 View 承载专用路线地图。',
      'AG-UI 提供 Agent 与前端之间的事件通道。json-render 是另一套以 Schema、Catalog 和 Registry 驱动的生成式 UI 框架。两者分别解决传输和声明式渲染相关问题。',
    ],
    sources: ['a2uiMcp', 'catalogMcp', 'agui', 'jsonRender'],
  },
  {
    id: 'evaluation',
    title: '工程验收覆盖完整任务',
    visual: {
      kind: 'flow',
      items: [
        ['先跑通', '复用差旅审批，保留可用文本摘要并定义回程消息。', 'circle-check'],
        ['量化', '测首个可操作画面、动作延迟、成功率、生成与校验成本。', 'chart'],
        ['制造异常', '模拟低速、乱序、工具错误、权限拒绝与中途重挂。', 'triangle-alert'],
        ['上线监控', '用调用 ID 或 surfaceId 串联日志，监控 schema 失败、重试与降级。', 'activity'],
      ],
    },
    notes: [
      'MCP Apps 的矩阵以实际目标宿主驱动，A2UI 验收覆盖版本、Catalog、关键组件和任一跨端必要能力。',
      '避免把聊天/埋点中记录的业务内容扩大到界面无需使用的字段。只记录足够定位问题的标识和错误位置。',
    ],
    sources: ['mcpPatterns', 'mcpMatrix', 'agents', 'eval'],
  },
])

export const references = chapterSlides('sources', [
  {
    id: 'references',
    title: '规范、源码与研究资料',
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
          label: '生成式 UI 与传输',
          sources: ['paper', 'gen', 'pagen', 'a2uiMcp', 'agui', 'jsonRender'],
        },
      ],
    },
    notes: [
      '本地输入 ~/github/26autumn/content/docs/mcp-app.md 与 ~/github/26autumn/content/docs/a2ui.md。',
      '综合报告 ~/Downloads/generative-ui-research-report.md。',
      '专题笔记 ~/Downloads/research_notes/mcp-app.md、a2ui.md 与 generative-ui.md。',
    ],
    sources: ['mcp', 'a2ui', 'gen'],
  },
])
