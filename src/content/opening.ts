import { chapterSlides } from './types'

export const opening = chapterSlides('start', [
  {
    id: 'cover',
    title: '从工具到界面',
    nav: '封面',
    visual: { kind: 'cover' },
    notes: [
      '贯穿案例是一份差旅审批。用户在对话里查看行程、调整预算，再确认提交。MCP Apps 可以分发完成这套流程的 Web View，A2UI 可以让 Agent 按当前任务组合宿主中的审批组件。',
      '演示以 MCP Apps Stable 2026-01-26 和 A2UI v1.0 为协议基线。MCP Apps Draft、React 0.16.1 的源码行为、论文实验与工程选型分别标注。',
    ],
    sources: ['mcp', 'a2ui', 'paper'],
  },
  {
    id: 'two-contracts',
    title: '两种 UI 分发契约',
    summary: '以差旅审批为例。',
    visual: {
      kind: 'cards',
      items: [
        [
          'MCP Apps',
          '工具提供 HTML 资源。宿主在沙箱中运行 View，审核 View 请求并经 MCP 代理回程。',
          'box',
        ],
        [
          'A2UI',
          'Agent 提供可增量更新的 JSON。渲染器解释 Catalog、组件关系、数据绑定和动作，再交由宿主组件渲染。',
          'layers',
        ],
        [
          '一个共同责任',
          '审批状态、费用额度、访问控制和最终提交由业务服务负责。界面负责呈现意图、反馈与确认。',
          'shield',
        ],
      ],
    },
    takeaway: '选型先确定界面由谁开发、在哪个宿主运行、最终调用由谁授权。',
    notes: [
      'MCP Apps 可以承载预制工具界面，也可以承载经过约束的动态内容。A2UI payload 可以由模型生成，也可以由确定性程序生成。',
    ],
    sources: ['stable', 'v1'],
  },
])
