import { chapterSlides } from './types'

export const decision = chapterSlides('decision', [
  {
    id: 'a2ui-boundaries',
    title: 'A2UI 的适用边界与工程成本',
    nav: 'A2UI 适用边界',
    visual: {
      kind: 'cards',
      items: [
        [
          '动态字段与宿主原生体验',
          '表单字段、卡片组合随任务上下文变化，且要求沿用宿主设计系统、登录态与无障碍规范时，适合采用 A2UI。',
          'list-tree',
        ],
        [
          '跨端共享同一套界面描述',
          'Web、移动端或桌面端各自实现同一份 Catalog 组件语义后，Agent 下发一份 JSON 即可在多端原生渲染。',
          'layers',
        ],
        [
          '固定流程与自由画布的边界',
          '步骤固定的高频交易确认宜用宿主本地模板；复杂图形画布或外部现成工具页则更适合实时沙箱网页或 MCP Apps。',
          'shield',
        ],
      ],
    },
    notes: [
      '引入 A2UI 的主要工程投入在于 Catalog 组件覆盖度、跨版本 Schema 演进，以及校验失败时的降级与重试策略。',
      '安全边界上，A2UI 保证模型无法注入任意脚本或未注册组件，但业务授权、金额核验与状态流转仍必须由服务端把关。',
    ],
    sources: ['a2uiOverview', 'v1', 'catalogs'],
  },
  {
    id: 'technical-selection',
    title: '典型业务场景的方案选型',
    nav: '场景选型',
    visual: { kind: 'selector' },
    notes: [
      '选型时可依次判断三个问题：界面结构是否在开发期就能固定？是否必须调用宿主原生控件库与跨端能力？是否直接复用外部服务已有的复杂网页？',
      'MCP Apps 解决外部工具网页跨客户端嵌入，A2UI 解决 Agent 对宿主原生组件的声明式编排，两者处于不同抽象层，可在同一应用中组合使用。',
      '若通过 MCP 工具返回 A2UI JSON（a2ui-over-mcp），消费端宿主仍需内置对应的 A2UI 渲染器与 Catalog。',
    ],
    sources: ['mcpOverview', 'a2uiMcp', 'mcpInA2ui'],
  },
  {
    id: 'references',
    title: '参考资料',
    visual: {
      kind: 'references',
      groups: [
        { title: '生成式 UI 与交互实例', sources: ['paper', 'gen', 'openaiVisualize', 'agyMcp'] },
        { title: 'MCP Apps 规范与安全', sources: ['mcpOverview', 'stable', 'csp', 'mcpMatrix'] },
        { title: 'A2UI 协议与核心概念', sources: ['v1', 'a2uiOverview', 'catalogs', 'data'] },
        { title: 'React 渲染与跨协议集成', sources: ['react', 'processor', 'a2uiMcp', 'mcpInA2ui'] },
      ],
    },
    notes: [],
    sources: [],
  },
])
