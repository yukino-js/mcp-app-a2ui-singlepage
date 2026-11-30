import { chapterSlides } from './types'

export const opening = chapterSlides('start', [
  {
    id: 'cover',
    title: '从工具到界面',
    nav: '封面',
    visual: { kind: 'cover' },
    notes: [
      '本次分享用「差旅审批」串起全程：用户在对话中核对行程、调整预算并确认提交。MCP Apps 适合把整套 Web 审批视图随工具分发到宿主；A2UI 适合让 Agent 按当前上下文动态组装宿主已有的原生组件。',
      '协议基线采用 MCP Apps Stable（2026-01-26）与 A2UI v1.0，前端渲染器源码与交互实验基于 @a2ui/react 0.16.1；涉及 Draft 草案、论文实验或工程推断处均单独标注边界。',
    ],
    sources: ['mcp', 'a2ui', 'paper'],
  },
  {
    id: 'two-contracts',
    title: '两种 UI 分发契约',
    summary: '贯穿场景：用户在对话中核对差旅行程、调整预算并提交审批。',
    visual: {
      kind: 'cards',
      items: [
        [
          'MCP Apps',
          '服务端随工具声明 HTML 资源；宿主在隔离沙箱中挂载 View，审查消息并代理工具调用。',
          'box',
        ],
        [
          'A2UI',
          'Agent 下发可增量更新的声明式 JSON；Core 解析组件图、数据绑定与动作，交由宿主原生组件渲染。',
          'layers',
        ],
        [
          '共同的安全底线',
          '单据状态、预算额度、访问控制与最终落库归属可信业务服务；前端界面专注意图表达、校验反馈与用户确认。',
          'shield',
        ],
      ],
    },
    takeaway: '选型先明确三件事：界面由谁实现、运行在谁的宿主、写操作由谁授权。',
    notes: [
      '两条契约并不互斥：MCP Apps 容器内既可运行确定性的传统前端应用，也可承载受约束的动态界面；A2UI 的 JSON 消息既可由大模型推理生成，也可由后端业务代码直接拼装。',
    ],
    sources: ['stable', 'v1'],
  },
])
