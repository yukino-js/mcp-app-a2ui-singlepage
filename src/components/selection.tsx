import { Icon } from './icons'
import { Card } from './ui/card'
import { Separator } from './ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'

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
