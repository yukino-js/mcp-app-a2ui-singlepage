import { chapterSlides } from './types'

export const opening = chapterSlides('start', [
  {
    id: 'cover',
    title: 'Generative UI × A2UI',
    nav: '封面',
    visual: { kind: 'cover' },
    notes: [
      '先从常见的 Agent 交互看生成式 UI 的三种实现形式，再介绍 MCP Apps 如何把工具界面带入对话。后半段沿着 A2UI 消息追踪到 React 渲染。',
      '放映备注：N 开关讲稿，封面的「动手演示」可直接打开 A2UI 实验，Home 返回封面。时间有限时，组件树和动作消息也可以结合演示说明。',
    ],
    sources: ['gen', 'a2ui', 'react'],
  },
])
