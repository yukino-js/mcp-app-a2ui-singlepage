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
    label: '第三方聊天中的路线地图',
    outcome: 'MCP Apps',
    detail: '路线工具关联已有的地图网页，支持 MCP Apps 的聊天客户端负责加载。',
    check: '接入时需核对宿主的容器尺寸、权限和网络策略。工具也可以提供可独立阅读的文字结果。',
    symbol: 'map',
  },
  {
    id: 'expense',
    label: '报销单的资料补录',
    outcome: 'A2UI',
    detail: '智能体决定这张单据要补哪些字段。Web 和移动端用各自的组件显示同一份布局描述。',
    check: '跨端使用依赖各端的组件覆盖，也需要考虑生成失败时的回退方式。',
    symbol: 'layers',
  },
  {
    id: 'payment',
    label: '付款前的收款方与金额确认',
    outcome: '固定界面',
    detail: '前端固定展示必须核对的信息。智能体可以准备单据，业务服务负责验证和执行扣款。',
    check: '服务端校验授权，并防止重复提交触发重复扣款。',
    symbol: 'shield',
  },
  {
    id: 'travel',
    label: '带路线地图的差旅审批表单',
    outcome: 'A2UI + MCP Apps',
    detail: '用 A2UI 组合审批字段，让支持 MCP Apps 的容器打开复杂地图。',
    check: '集成时需要明确审批状态的归属，以及地图不可用时的路线查看方式。',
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
