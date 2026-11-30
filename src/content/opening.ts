import { chapterSlides } from './types'

export const opening = chapterSlides('start', [
  {
    id: 'cover',
    title: '从工具到界面',
    nav: '封面',
    visual: { kind: 'cover' },
    notes: [
      '本次前端组内分享按三步展开：先从日常高频使用的 Agent 交互（弹窗提问、TodoList、ChatGPT Visualize、Antigravity Generative UI）切入，厘清各自的前端技术分类；再拆解目前跨客户端生态最广的 MCP Apps；最后重点深潜声明式协议 A2UI 与 @a2ui/react 0.16.1 渲染器源码。',
      '全程以「差旅审批」（核对行程、调整预算、确认提交）串联代码与实时实验。协议基线采用 MCP Apps Stable（2026-01-26）与 A2UI v1.0，涉及 Draft 草案、论文实验或工程推断处均单独标注边界。',
    ],
    sources: ['mcp', 'a2ui', 'paper'],
  },
])
