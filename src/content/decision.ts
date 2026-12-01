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
          '报销单缺少的资料各不相同。智能体按缺项组合字段，前端负责控件和校验反馈。',
          'list-tree',
        ],
        ['跨端组件覆盖', 'Web 和移动端都实现相同的组件清单时，可以共用布局描述。', 'layers'],
        [
          '交互复杂或流程固定',
          '地图编辑器适合独立实现。付款确认则适合固定界面，始终呈现必须核对的信息。',
          'shield',
        ],
      ],
    },
    notes: [
      'A2UI 的成本落在 Catalog 的覆盖率、版本兼容、生成质量和错误恢复上。业务权限、流程状态和写入校验由应用与服务端负责。',
      '两种界面也可以配合使用。例如，审批前补交资料的表单由 A2UI 生成，最终确认使用固定界面。',
    ],
    sources: ['a2ui', 'v1', 'catalogs'],
  },
  {
    id: 'technical-selection',
    title: '差旅与支付场景的界面选型',
    nav: '场景选型',
    visual: { kind: 'selector' },
    notes: [
      '这几个场景可以用来投票讨论。选型时可以先看界面的来源：路线地图已经有现成网页，报销表单的字段则取决于这次要补的资料。',
      'MCP Apps 解决工具关联的网页如何嵌入支持该扩展的聊天客户端。A2UI 解决智能体如何描述供宿主组件渲染的界面。分层设计允许两者用于同一个项目。',
      '如果通过 MCP 传输 A2UI JSON，消费端仍得实现 A2UI 渲染和对应 Catalog。MCP Apps 对 HTML 的支持本身不提供这层能力。',
    ],
    sources: ['mcpOverview', 'mcpInA2ui', 'a2uiMcp'],
  },
])
