import { useState } from 'react'
import { Icon } from './icons'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Progress } from './ui/progress'
import { Separator } from './ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group'

const todoTitles = ['核对上海→杭州行程单', '比对差旅住宿标准', '提交部门主管审批'] as const
const tripDays = [
  { days: '2', label: '2 天', total: 1160 },
  { days: '4', label: '4 天', total: 1880 },
  { days: '6', label: '6 天', total: 2600 },
] as const

export function FamiliarUiShowcase() {
  const [answer, setAnswer] = useState('高铁二等座')
  const [doneCount, setDoneCount] = useState(1)
  const [days, setDays] = useState('4')
  const [placement, setPlacement] = useState<'inline' | 'pane'>('inline')

  const selectedDay = tripDays.find((item) => item.days === days) ?? tripDays[1]
  const overBudget = selectedDay.total - 2000

  return (
    <Tabs defaultValue="question" className="selection-layout" orientation="vertical">
      <TabsList variant="line" className="scenario-list" aria-label="选择常见 Agent 交互">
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
            <span className="familiar-badge">受控工具模板 · 宿主内置组件</span>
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
              已回传工具结果："{answer}"
            </p>
          </div>
          <pre className="familiar-wire">{`ask_question({ questions: [{ question, options }] })`}</pre>
          <p className="familiar-note">
            模型只输出结构化参数，不参与布局与样式决策；弹层、快捷键与状态回传全部由宿主前端写死。
          </p>
        </Card>
      </TabsContent>

      <TabsContent value="todo" className="scenario-content">
        <Card className="scenario-result familiar-card">
          <div className="familiar-header">
            <span className="familiar-badge">受控工具模板 · 宿主内置组件</span>
            <span className="familiar-hosts">Coding Agent 步骤看板</span>
          </div>
          <div className="familiar-demo">
            <div className="familiar-row">
              <Progress
                className="familiar-progress"
                value={doneCount}
                max={todoTitles.length}
                aria-label="任务完成进度"
              />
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
                      size={14}
                    />
                    <span>{title}</span>
                  </li>
                )
              })}
            </ul>
          </div>
          <pre className="familiar-wire">{`update_steps({ steps: [{ title, status: "in_progress" }] })`}</pre>
          <p className="familiar-note">
            模型每轮推送状态枚举数组，宿主原地刷新固定列表；零代码执行风险，但无法按任务扩展新控件。
          </p>
        </Card>
      </TabsContent>

      <TabsContent value="visualize" className="scenario-content">
        <Card className="scenario-result familiar-card">
          <div className="familiar-header">
            <span className="familiar-badge is-sandbox">实时生成网页 · 受限 iframe 沙箱</span>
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
                {tripDays.map((item) => (
                  <ToggleGroupItem key={item.days} value={item.days}>
                    {item.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <span
                className="familiar-status mono"
                data-over={overBudget > 0 || undefined}
                aria-live="polite"
              >
                ¥{selectedDay.total}{' '}
                {overBudget > 0 ? `（超标 ¥${overBudget}）` : '（标准上限 ¥2,000 内）'}
              </span>
            </div>
            <Progress
              value={Math.min(selectedDay.total, 2800)}
              max={2800}
              aria-label="差旅预算试算占比"
            />
          </div>
          <pre className="familiar-wire">{`<iframe sandbox="allow-scripts"> <!-- 模型当场生成 HTML / SVG / JS --> </iframe>`}</pre>
          <p className="familiar-note">
            模型按上下文现写完整网页与滑块试算脚本，宿主挂载在禁止顶层导航与凭据读取的隔离沙箱中运行。
          </p>
        </Card>
      </TabsContent>

      <TabsContent value="antigravity" className="scenario-content">
        <Card className="scenario-result familiar-card">
          <div className="familiar-header">
            <span className="familiar-badge is-sandbox">实时生成网页 · 受限 iframe 沙箱</span>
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
              <ToggleGroupItem value="pane">侧栏独立 Artifact</ToggleGroupItem>
            </ToggleGroup>
            <div className="familiar-tokens" aria-live="polite">
              <span className="token-swatch is-primary">--primary</span>
              <span className="token-swatch is-cyan">--cyan</span>
              <span className="familiar-token-desc">
                {placement === 'inline'
                  ? '透明背景直融对话列，超 800px 视口裁剪'
                  : '侧栏全高面板展示多页签看板与宽表'}
              </span>
            </div>
          </div>
          <pre className="familiar-wire">{`<agent-embed src="file:///.../budget-widget.html"></agent-embed>`}</pre>
          <p className="familiar-note">
            模型写出自包含 HTML 文件；沙箱 CSP 默认拦截外链 CDN，宿主注入语义 CSS 变量与 themechange
            事件对齐主题。
          </p>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

const scenarios = [
  {
    label: '向第三方聊天客户端分发路线地图',
    outcome: 'MCP Apps',
    detail:
      '地图涉及拖拽、缩放与多图层联动，且已有成熟 Web 实现。将自包含 View 随 MCP 工具发布，经 Host 桥接查询接口。',
    check: '逐一核验目标宿主的扩展支持度、resourceDomains CSP 白名单、容器尺寸与纯文本兜底。',
    symbol: 'box',
  },
  {
    label: '自有 Web 与移动端共用的报销补全表单',
    outcome: 'A2UI',
    detail:
      'Agent 按当前缺失票据字段动态编排输入控件，Web 与移动端消费同一套 JSON 契约，各自用原生组件保证统一视觉与无障碍体验。',
    check: '锁定两端 Catalog 组件覆盖率、协议版本协商及弱网断流后的状态恢复。',
    symbol: 'layers',
  },
  {
    label: '规则长期固定的最终放款与支付确认',
    outcome: '确定性宿主原生界面',
    detail:
      '核对字段、风控校验和撤销语义长期稳定。直接由前端团队维护确定性组件，Agent 仅负责准备待核对的结构化单据数据。',
    check: '在可信原生视图中醒目展示收款方、金额与风险提示，服务端独立完成验签与幂等扣款。',
    symbol: 'shield',
  },
  {
    label: '差旅审批工作台内嵌交互式航线图',
    outcome: 'A2UI + MCP Apps 组合',
    detail:
      '外围审批流、预算调整与状态反馈用 A2UI 驱动宿主组件库；局部复杂航线地图放入隔离的 MCP App 容器，后端服务统一收敛单据状态。',
    check: '划清两类容器的状态归属与权限边界，端到端联调两条上行通道与超时兜底。',
    symbol: 'workflow',
  },
]

export function ScenarioSelector() {
  return (
    <Tabs defaultValue={scenarios[0].label} className="selection-layout" orientation="vertical">
      <TabsList variant="line" className="scenario-list" aria-label="选择业务场景">
        {scenarios.map(({ label }) => (
          <TabsTrigger value={label} key={label}>
            <span>{label}</span>
            <Icon name="chevron-right" size={16} />
          </TabsTrigger>
        ))}
      </TabsList>
      {scenarios.map(({ label, outcome, detail, check, symbol }) => (
        <TabsContent value={label} key={label} className="scenario-content">
          <Card className="scenario-result">
            <div className="point-mark">
              <Icon name={symbol} size={23} />
            </div>
            <h3>{outcome}</h3>
            <p>{detail}</p>
            <Separator className="scenario-separator" />
            <p className="scenario-check">
              <Icon name="circle-check" size={17} />
              <span>{check}</span>
            </p>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  )
}
