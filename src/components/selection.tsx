import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Icon } from './icons'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Progress } from './ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group'

const todoTitles = ['核对上海→杭州行程单', '比对差旅住宿标准', '提交部门主管审批'] as const
const dayOptions = [
  { days: '2', total: 1160 },
  { days: '4', total: 1880 },
  { days: '6', total: 2600 },
] as const

export function FamiliarUiShowcase() {
  const [answer, setAnswer] = useState('高铁二等座')
  const [doneCount, setDoneCount] = useState(1)
  const [days, setDays] = useState('4')
  const [placement, setPlacement] = useState<'inline' | 'pane'>('inline')
  const reducedMotion = useReducedMotion()

  const estimate = dayOptions.find((item) => item.days === days) ?? dayOptions[1]
  const overBudget = estimate.total - 2000

  return (
    <Tabs defaultValue="question" className="selection-layout" orientation="vertical">
      <TabsList variant="line" className="scenario-list" aria-label="常见 Agent 交互例子">
        <TabsTrigger value="question">
          <span className="familiar-tab">
            <Icon name="message" size={16} />
            Agent 弹窗提问
          </span>
          <Icon name="chevron-right" size={16} />
        </TabsTrigger>
        <TabsTrigger value="todo">
          <span className="familiar-tab">
            <Icon name="todo" size={16} />
            任务进度 TodoList
          </span>
          <Icon name="chevron-right" size={16} />
        </TabsTrigger>
        <TabsTrigger value="visualize">
          <span className="familiar-tab">
            <Icon name="sliders" size={16} />
            ChatGPT Visualize
          </span>
          <Icon name="chevron-right" size={16} />
        </TabsTrigger>
        <TabsTrigger value="antigravity">
          <span className="familiar-tab">
            <Icon name="code" size={16} />
            Antigravity Generative UI
          </span>
          <Icon name="chevron-right" size={16} />
        </TabsTrigger>
      </TabsList>

      <TabsContent value="question" className="scenario-content">
        <Card className="scenario-result familiar-card">
          <div className="familiar-header">
            <span className="familiar-badge">固定模板 · 宿主内置组件</span>
            <span className="familiar-hosts">Claude Code · Cursor · Antigravity</span>
          </div>
          <div className="familiar-demo">
            <p className="familiar-prompt">差旅去程偏好哪一档？</p>
            <ToggleGroup
              size="sm"
              variant="outline"
              spacing={1}
              aria-label="差旅去程偏好"
              value={[answer]}
              onValueChange={([next]) => {
                if (next) setAnswer(next)
              }}
            >
              <ToggleGroupItem value="高铁二等座">高铁二等座</ToggleGroupItem>
              <ToggleGroupItem value="晚班经济舱">晚班经济舱</ToggleGroupItem>
              <ToggleGroupItem value="改线上参会">改线上参会</ToggleGroupItem>
            </ToggleGroup>
            <p className="familiar-status mono" aria-live="polite">
              工具返回："{answer}"
            </p>
          </div>
          <pre className="familiar-wire">{`ask_question({ questions: [{ question, options }] })`}</pre>
          <p className="familiar-note">
            模型只传递结构化参数，弹层布局与选项交互由宿主本地组件固定实现。
          </p>
        </Card>
      </TabsContent>

      <TabsContent value="todo" className="scenario-content">
        <Card className="scenario-result familiar-card">
          <div className="familiar-header">
            <span className="familiar-badge">固定模板 · 宿主内置组件</span>
            <span className="familiar-hosts">Coding Agent 步骤清单</span>
          </div>
          <div className="familiar-demo">
            <div className="familiar-row">
              <Progress
                className="familiar-progress familiar-meter"
                value={doneCount}
                max={todoTitles.length}
                aria-label="任务完成进度"
              />
              <span className="familiar-count mono">
                {doneCount}/{todoTitles.length}
              </span>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setDoneCount(doneCount < todoTitles.length ? doneCount + 1 : 0)}
              >
                {doneCount < todoTitles.length ? '推进下一步' : '重置步骤'}
              </Button>
            </div>
            <ul className="familiar-todos" aria-live="polite">
              {todoTitles.map((title, index) => {
                const state = index < doneCount ? 'done' : index === doneCount ? 'active' : 'pending'
                const statusText =
                  state === 'done' ? 'done' : state === 'active' ? 'in_progress' : 'pending'
                return (
                  <li key={title} data-state={state}>
                    <Icon
                      name={
                        state === 'done'
                          ? 'circle-check'
                          : state === 'active'
                            ? 'activity'
                            : 'chevron-right'
                      }
                      size={15}
                    />
                    <span>{title}</span>
                    <span className="todo-tag">{statusText}</span>
                  </li>
                )
              })}
            </ul>
          </div>
          <pre className="familiar-wire">{`update_steps({ steps: [{ title, status: "in_progress" }] })`}</pre>
          <p className="familiar-note">
            模型按步更新状态枚举数组，宿主原地刷新内置列表，不涉及动态布局。
          </p>
        </Card>
      </TabsContent>

      <TabsContent value="visualize" className="scenario-content">
        <Card className="scenario-result familiar-card">
          <div className="familiar-header">
            <span className="familiar-badge is-sandbox">实时生成网页 · iframe 沙箱</span>
            <span className="familiar-hosts">ChatGPT @Visualize / 交互图解</span>
          </div>
          <div className="familiar-demo">
            <div className="familiar-row">
              <ToggleGroup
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
              <motion.span
                key={estimate.days}
                initial={reducedMotion ? false : { opacity: 0.35, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="familiar-status mono"
                data-over={overBudget > 0 || undefined}
                aria-live="polite"
              >
                ¥{estimate.total.toLocaleString('en-US')}{' '}
                {overBudget > 0 ? `（超标 ¥${overBudget}）` : '（标准上限 ¥2,000 内）'}
              </motion.span>
            </div>
            <Progress
              className="familiar-meter"
              value={Math.min(estimate.total, 2800)}
              max={2800}
              aria-label="差旅预算试算占比"
            />
          </div>
          <pre className="familiar-wire">{`<iframe sandbox="allow-scripts"> <!-- 模型生成 HTML / SVG / JS --> </iframe>`}</pre>
          <p className="familiar-note">
            模型为当前问题编写完整网页与试算脚本，宿主在隔离沙箱内加载执行。
          </p>
        </Card>
      </TabsContent>

      <TabsContent value="antigravity" className="scenario-content">
        <Card className="scenario-result familiar-card">
          <div className="familiar-header">
            <span className="familiar-badge is-sandbox">实时生成网页 · iframe 沙箱</span>
            <span className="familiar-hosts">Antigravity &lt;agent-embed&gt; / Artifact</span>
          </div>
          <div className="familiar-demo">
            <ToggleGroup
              size="sm"
              variant="outline"
              spacing={0}
              aria-label="挂载方式"
              value={[placement]}
              onValueChange={([next]) => {
                if (next === 'inline' || next === 'pane') setPlacement(next)
              }}
            >
              <ToggleGroupItem value="inline">对话内联 (&lt;=450px)</ToggleGroupItem>
              <ToggleGroupItem value="pane">侧栏独立面板</ToggleGroupItem>
            </ToggleGroup>
            <div className="familiar-tokens" aria-live="polite">
              <span className="token-swatch is-primary">--primary</span>
              <span className="token-swatch is-secondary">--secondary-accent</span>
              <span className="familiar-token-desc">
                {placement === 'inline'
                  ? '透明背景嵌入对话列，超 800px 视口裁剪'
                  : '侧栏全高面板承载多页签看板与宽表'}
              </span>
            </div>
          </div>
          <pre className="familiar-wire">{`<agent-embed src="file:///.../budget-widget.html"></agent-embed>`}</pre>
          <p className="familiar-note">
            模型生成自包含 HTML 文件；沙箱 CSP 默认拦截外链 CDN，由宿主注入语义 CSS 变量同步主题。
          </p>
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
