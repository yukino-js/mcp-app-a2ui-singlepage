import { chapterSlides } from './types'

export const opening = chapterSlides('start', [
  {
    id: 'cover',
    title: 'MCP Apps × A2UI',
    nav: '封面',
    visual: { kind: 'cover' },
    notes: [
      '聊天里的地图、图表和表单可以有不同的实现方式。这次先简要介绍 MCP Apps 如何加载工具提供的网页，再以差旅审批为例，重点讨论 A2UI 的消息、交互和 React 渲染。',
      '放映备注：N 开关讲稿，封面的「动手演示」可直接预览审批流程，Home 返回封面。时间有限时，组件树和动作消息也可以结合演示说明。',
    ],
    sources: ['mcpOverview', 'a2ui', 'react'],
  },
])
