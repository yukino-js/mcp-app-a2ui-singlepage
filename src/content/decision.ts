import { chapterSlides } from './types'

export const decision = chapterSlides('decision', [
  {
    id: 'a2ui-boundaries',
    title: '页面结构什么时候值得交给智能体？',
    visual: {
      kind: 'cards',
      items: [
        [
          '字段因任务变化',
          '各张报销单缺的资料不同。让智能体按缺项组合字段，前端统一控件和校验体验。',
          'list-tree',
        ],
        ['各端有同一套组件', 'Web 和移动端都实现相同的组件清单时，可以共用布局描述。', 'layers'],
        [
          '交互复杂或流程固定',
          '地图编辑器适合独立实现。付款确认则适合固定界面，始终呈现必须核对的信息。',
          'shield',
        ],
      ],
    },
    notes: [
      'A2UI 的成本落在 Catalog 的覆盖率、版本兼容、生成质量和错误恢复上。业务权限、流程状态和写入校验由应用与服务端负责。',
      '把固定核心操作和可生成部分组合起来也可行。例如固定的审批确认前，用 A2UI 生成补资料流程。',
    ],
    sources: ['a2ui', 'v1', 'catalogs'],
  },
  {
    id: 'technical-selection',
    title: '从一个具体需求开始选型',
    nav: '场景选型',
    visual: { kind: 'selector' },
    notes: [
      '先让大家给其中一个场景投票，再点开答案。收尾可以问：现成网页需要进聊天，还是宿主需要把这次任务拆成不同控件？',
      'MCP Apps 解决工具关联的网页如何进支持该扩展的聊天客户端。A2UI 解决智能体如何描述供宿主组件渲染的界面。分层设计允许两者用于同一个项目。',
      '如果通过 MCP 传输 A2UI JSON，消费端仍得实现 A2UI 渲染和对应 Catalog。MCP Apps 对 HTML 的支持本身不提供这层能力。',
    ],
    sources: ['mcpOverview', 'mcpInA2ui', 'a2uiMcp'],
  },
])

export const references = chapterSlides('sources', [
  {
    id: 'references',
    title: '规范、源码与演示',
    nav: '参考资料',
    visual: {
      kind: 'sources',
      groups: [
        { label: 'MCP Apps', sources: ['mcp', 'stable', 'draft', 'mcpMatrix'] },
        { label: '生成式 UI', sources: ['gen', 'paper'] },
        { label: 'A2UI 与 React', sources: ['a2ui', 'v1', 'react', 'surface', 'nodeView', 'binder'] },
      ],
    },
    notes: [
      '协议示例采用 A2UI v1.0，本地演示采用 @a2ui/react / @a2ui/web_core 0.16.1。React 源码链接固定到对应调研提交。',
      '与项目原有 26autumn 两篇研究文档、generative-ui-research-report.md 和 research_notes 中的增量笔记交叉核对后，页面将可公开查阅的官方规范、源码和论文作为引用。',
    ],
    sources: [],
  },
])
