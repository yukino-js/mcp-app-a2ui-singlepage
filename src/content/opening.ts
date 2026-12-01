import { chapterSlides } from './types'

export const opening = chapterSlides('start', [
  {
    id: 'cover',
    title: 'Generative UI × A2UI',
    nav: '封面',
    visual: { kind: 'cover' },
    notes: [
      '聊天里的提问卡片、动态图解、外部工具页面和审批表单有着不同的实现边界。这次先梳理生成式 UI 的常见实例、三种形式及 MCP Apps 原理，再以差旅审批为例，重点讨论 A2UI 的消息、交互和 React 渲染。',
      '放映备注：N 开关讲稿，封面的「动手演示」可直接预览审批流程，Home 返回封面。时间有限时，组件树和动作消息也可以结合演示说明。',
    ],
    sources: ['gen', 'a2ui', 'react'],
  },
])
