import { chapterSlides } from './types'

export const opening = chapterSlides('start', [
  {
    id: 'cover',
    title: 'MCP Apps × A2UI',
    nav: '封面',
    visual: { kind: 'cover' },
    notes: [
      '问大家有没有在聊天里用过地图、图表或表单。MCP Apps 用两页带过，接着用差旅审批把 A2UI 从第一条消息讲到 React 更新。',
      '按 N 可开关讲稿。放映前从封面的「动手演示」预走一遍，进场时用 Home 回到封面。时间紧时可略讲组件列表和点击报文两页，用实验保留观众最需要看到的变化。',
    ],
    sources: ['mcpOverview', 'a2ui', 'react'],
  },
])
