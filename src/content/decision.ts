import { chapterSlides } from './types'

export const decision = chapterSlides('decision', [
  {
    id: 'a2ui-boundaries',
    title: 'A2UI 的适用条件',
    visual: {
      kind: 'cards',
      items: [
        [
          '字段随任务变化',
          '智能体根据当前任务选择需要的字段，前端用已注册的控件渲染并展示校验反馈。',
          'list-tree',
        ],
        ['跨端组件覆盖', 'Web 和移动端都实现相同的组件清单时，可以共用布局描述。', 'layers'],
        [
          '交互复杂或流程固定',
          '复杂编辑器适合独立实现。步骤和字段稳定的流程适合由宿主提供固定模板。',
          'shield',
        ],
      ],
    },
    notes: [
      'A2UI 的成本落在 Catalog 的覆盖率、版本兼容、生成质量和错误恢复上。业务权限、流程状态和写入校验由应用与服务端负责。',
    ],
    sources: ['a2ui', 'v1', 'catalogs'],
  },
  {
    id: 'technical-selection',
    title: '场景选型',
    visual: { kind: 'selector' },
    notes: [
      '可以先让听众判断界面是在开发阶段写好、由智能体用组件组合，还是随当前问题生成网页。接着讨论已有的工具网页如何进入对话。',
      'MCP Apps 解决工具关联的网页如何嵌入支持该扩展的聊天客户端。A2UI 解决智能体如何描述供宿主组件渲染的界面。分层设计允许两者用于同一个项目。',
      '如果通过 MCP 传输 A2UI JSON，消费端仍得实现 A2UI 渲染和对应 Catalog。MCP Apps 对 HTML 的支持本身不提供这层能力。',
    ],
    sources: ['mcpOverview', 'mcpInA2ui', 'a2uiMcp'],
  },
  {
    id: 'references',
    title: '参考资料',
    visual: {
      kind: 'references',
      groups: [
        { title: '生成式 UI', sources: ['paper', 'gen', 'openaiVisualize'] },
        { title: 'A2UI', sources: ['v1', 'messages', 'catalogs'] },
        { title: 'MCP Apps', sources: ['mcpOverview', 'stable', 'mcpMatrix'] },
        { title: 'React 渲染', sources: ['react', 'reactRender', 'externalStore'] },
      ],
    },
    notes: [],
    sources: [],
  },
])
