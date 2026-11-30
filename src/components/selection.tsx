import { Icon } from './icons'
import { Card } from './ui/card'
import { Separator } from './ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'

const scenarios = [
  {
    label: '第三方聊天宿主的路线地图',
    outcome: 'MCP Apps',
    detail:
      '地图需要拖拽、缩放和多图层，已有 Web 地图实现。把完整 View 随 MCP 工具部署，借 Host 桥接查询。',
    check: '在各目标宿主确认扩展支持、CSP、尺寸及文本回退。',
    symbol: 'box',
  },
  {
    label: '自有移动端的报销澄清表单',
    outcome: 'A2UI',
    detail:
      'Agent 根据缺失字段选择控件，Web 和移动端复用数据契约。终端用各自组件实现统一的验证、无障碍及样式。',
    check: '核对各端 Catalog 覆盖、版本协商及中途断线恢复。',
    symbol: 'layers',
  },
  {
    label: '固定流程的付款确认',
    outcome: '固定宿主界面',
    detail: '确认字段、风控步骤和撤销语义长期固定。由团队实现稳定交互，Agent 只提供用于核对的业务数据。',
    check: '在可信界面展示收款方、金额、凭据和确认结果。',
    symbol: 'shield',
  },
  {
    label: '审批工作区内的专业地图',
    outcome: 'A2UI + MCP Apps',
    detail:
      '用 A2UI 组织说明、表单与审批卡，用隔离的 MCP App 承载复杂地图。业务服务统一管理行程和审批状态。',
    check: '给两种容器分配明确的状态与权限边界，验证两条回程。',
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
