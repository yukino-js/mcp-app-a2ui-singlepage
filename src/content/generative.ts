import { chapterSlides } from './types'

export const generative = chapterSlides('gen', [
  {
    id: 'generative-ui',
    title: '生成式 UI，让界面随问题变化',
    summary: '模型除了给出内容，还参与决定该用哪些控件呈现内容。',
    visual: { kind: 'familiar' },
    notes: [
      '先停在「这张差旅单批了吗」，问大家一行文字是不是已经够用。再切到费用问题，点「6 天」，让大家看到操作控件何时有价值。',
      'Google Research 的 Generative UI 项目展示了模型为具体问题生成完整交互网页，例如双骰子概率模拟。A2UI 采用另一种实现：模型描述组件和数据，客户端以已有组件渲染。',
      '项目论文用预生成结果做人工偏好比较，生成等待时间未纳入评分。这项研究说明了交互形态的潜力，不能据此推断 A2UI 的效果或延迟。',
      '本页用预设的差旅问题模拟布局随需求改变。真实的 A2UI SDK 演示在「动手演示」页。',
    ],
    sources: ['gen', 'paper', 'a2ui'],
  },
])
