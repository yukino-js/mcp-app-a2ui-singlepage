import { chapterSlides } from './types'

export const opening = chapterSlides('start', [
  {
    id: 'cover',
    title: 'MCP Apps × A2UI',
    nav: '封面',
    visual: { kind: 'cover' },
    notes: [
      '聊天里的提问卡片、地图、图表和表单有不同的实现方式。这次先从常见 Agent 交互梳理生成式 UI 的三种形式，再简要介绍生态较广的 MCP Apps，最后以差旅审批为例，重点讨论 A2UI 的消息、交互和 React 渲染。',
      '放映备注：N 开关讲稿，封面的「动手演示」可直接预览审批流程，Home 返回封面。时间有限时，组件树和动作消息也可以结合演示说明。',
    ],
    sources: ['mcpOverview', 'a2ui', 'react'],
  },
])
