import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Icon } from './icons'
import { Card } from './ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group'

const dayOptions = [
  { days: '2', total: '1,160' },
  { days: '4', total: '1,880' },
  { days: '6', total: '2,600' },
]

export function FamiliarUiShowcase() {
  const [days, setDays] = useState('4')
  const reducedMotion = useReducedMotion()
  const estimate = dayOptions.find((item) => item.days === days) ?? dayOptions[1]

  return (
    <Tabs defaultValue="status" className="selection-layout" orientation="vertical">
      <TabsList variant="line" className="scenario-list" aria-label="预设问题">
        <TabsTrigger value="status">这张差旅单批了吗？</TabsTrigger>
        <TabsTrigger value="budget">多住两天要多少钱？</TabsTrigger>
      </TabsList>
      <TabsContent value="status" className="scenario-content">
        <Card className="scenario-result">
          <div className="flex flex-wrap items-center gap-3">
            <div className="point-mark">
              <Icon name="file" size={21} />
            </div>
            <h3>上海 → 杭州</h3>
          </div>
          <p>审批状态：等待主管确认</p>
        </Card>
      </TabsContent>
      <TabsContent value="budget" className="scenario-content">
        <Card className="scenario-result">
          <h3>差旅费用试算</h3>
          <ToggleGroup
            className="mt-1"
            size="sm"
            variant="outline"
            spacing={0}
            aria-label="出差天数"
            value={[days]}
            onValueChange={([next]) => {
              if (next) setDays(next)
            }}
          >
            {dayOptions.map((item) => (
              <ToggleGroupItem key={item.days} value={item.days}>
                {item.days} 天
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <div className="estimate-value mono" aria-live="polite">
            <motion.span
              key={estimate.days}
              initial={reducedMotion ? false : { opacity: 0.3, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              ¥{estimate.total}
            </motion.span>
          </div>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

const scenarios = [
  {
    id: 'map',
    label: '把现成地图放进第三方聊天',
    outcome: 'MCP Apps',
    detail: '地图已经有网页实现。把网页和查路线的工具关联起来，由支持 MCP Apps 的聊天客户端打开。',
    check: '验证容器尺寸、权限和网络策略。工具同时提供可读的文字结果。',
    symbol: 'map',
  },
  {
    id: 'expense',
    label: '按缺项给报销单补字段',
    outcome: 'A2UI',
    detail: '智能体决定这张单据要补哪些字段。Web 和移动端用各自的组件显示同一份布局描述。',
    check: '确认各端都有对应组件，并设计生成失败时的回退。',
    symbol: 'layers',
  },
  {
    id: 'payment',
    label: '核对收款方和金额后付款',
    outcome: '固定界面',
    detail: '前端固定展示必须核对的信息。智能体可以准备单据，业务服务负责验证和执行扣款。',
    check: '服务端校验授权，并防止重复提交触发重复扣款。',
    symbol: 'shield',
  },
  {
    id: 'travel',
    label: '差旅审批表单里嵌入路线地图',
    outcome: 'A2UI + MCP Apps',
    detail: '用 A2UI 组合审批字段，让支持 MCP Apps 的容器打开复杂地图。',
    check: '约定审批状态由谁维护，以及地图不可用时如何查看路线。',
    symbol: 'workflow',
  },
]

export function ScenarioSelector() {
  return (
    <Tabs defaultValue="map" className="selection-layout" orientation="vertical">
      <TabsList variant="line" className="scenario-list" aria-label="选择业务场景">
        {scenarios.map(({ id, label }) => (
          <TabsTrigger value={id} key={id}>
            <span>{label}</span>
            <Icon name="chevron-right" size={16} />
          </TabsTrigger>
        ))}
      </TabsList>
      {scenarios.map(({ id, outcome, detail, check, symbol }) => (
        <TabsContent value={id} key={id} className="scenario-content">
          <Card className="scenario-result">
            <div className="point-mark">
              <Icon name={symbol} size={23} />
            </div>
            <h3>{outcome}</h3>
            <p>{detail}</p>
            <p className="scenario-check mt-2 border-t border-border pt-2">
              <Icon name="circle-check" size={17} />
              <span>{check}</span>
            </p>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  )
}
