import { chapterSlides } from './types'

export const generative = chapterSlides('gen', [
  {
    id: 'generative-ui',
    title: '生成式 UI 中的界面选择',
    summary:
      '同样是按问题定制界面，既可以让模型现写整页 HTML，也可以让模型描述结构、复用客户端已有组件。',
    visual: { kind: 'familiar' },
    notes: [
      '日常接触的对话控件分属不同路线：编码 Agent 的弹窗提问和 TodoList 是写死的宿主内置组件；ChatGPT Visualize、Antigravity Generative UI 与 Google Research 原型由模型当场生成沙箱 HTML；A2UI 则让模型描述组件与数据，交由客户端现有组件库渲染。',
      'Google Research 论文基于预生成网页做人工偏好盲测，单次生成等待时间未纳入评分；该研究展示了交互表达相对纯文本的潜力，不能据此推断 A2UI 的效果或延迟。',
      '本页用预设差旅问题示意界面随意图变化，真实的 A2UI SDK 渲染见后续「动手演示」页。',
    ],
    sources: ['gen', 'paper', 'a2ui'],
  },
])
