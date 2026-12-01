import { chapterSlides } from './types'

export const generative = chapterSlides('gen', [
  {
    id: 'generative-ui',
    title: '生成式 UI 中的界面选择',
    summary: '模型可以根据问题选择呈现方式，例如用文本显示审批状态，用交互控件试算差旅费用。',
    visual: { kind: 'familiar' },
    notes: [
      '这两个预设问题对应不同的交互需求。审批状态用一行文字就能说明；试算费用时，切换到 6 天可以直接看到总额变化。',
      'Google Research 的 Generative UI 项目展示了模型为具体问题生成完整交互网页，例如双骰子概率模拟。A2UI 采用另一种实现：模型描述组件和数据，客户端以已有组件渲染。',
      '项目论文用预生成结果做人工偏好比较，生成等待时间未纳入评分。这项研究说明了交互形态的潜力，不能据此推断 A2UI 的效果或延迟。',
      '本页用预设的差旅问题模拟布局随需求改变。真实的 A2UI SDK 演示在「动手演示」页。',
    ],
    sources: ['gen', 'paper', 'a2ui'],
  },
])
