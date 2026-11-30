import { chapterSlides } from './types'

export const reactSlides = chapterSlides('react', [
  {
    id: 'react-entry',
    title: 'React 接入点在 Surface',
    visual: {
      kind: 'code',
      label: 'React · 关键接入点（省略列表状态订阅）',
      code: `import { MessageProcessor, type SurfaceModel } from '@a2ui/web_core';
import { basicCatalog } from '@a2ui/web_core/catalogs/basic/v1';
import { A2uiSurface, type ReactCatalogComponent } from '@a2ui/react';

const processor = new MessageProcessor<ReactCatalogComponent>([basicCatalog], undefined, {
  unifiedOutbound: true,
  outboundListener: message => transport.send(message),
});
processor.processMessages(incoming);

function View({ surface }: { surface: SurfaceModel<ReactCatalogComponent> }) {
  return <A2uiSurface surface={surface} />;
}`,
      items: [
        ['Core', '应用把传输帧送给 processMessages，并订阅 onSurfaceCreated / Deleted。'],
        ['React', '以 surface.id 作为 React key，交给 A2uiSurface。'],
        ['生命周期', '断开订阅并 dispose processor，终止悬挂调用。'],
      ],
    },
    notes: [
      'processor 应按会话/连接作用域稳定持有，避免每次 React render 或每条消息重建。用 create/delete 订阅维护 surface 列表，mount 前已存在的对象从 surfacesMap 同步。',
      'React 0.16.1 的现代入口统一支持 v0.9 系列和 v1.0。遗留 v0.8 需要显式入口。',
    ],
    sources: ['react', 'surface', 'processor'],
  },
  {
    id: 'react-resolution',
    title: '从扁平定义到响应式节点',
    summary:
      'NodeResolver 维护依赖关系和节点生命周期。它把组件字典变成带数据路径与解析后属性的 ComponentNode 树。',
    visual: {
      kind: 'diagram',
      label: 'React 渲染器的实际分层',
      graph: `flowchart LR
      M["MessageProcessor"] --> S["SurfaceModel"]
      S --> C["组件定义"]
      S --> D["DataModel"]
      C --> N["NodeResolver"]
      D --> N
      N --> B["ComponentNode / signals"]
      B --> V["React / Web Components"]`,
      items: [
        ['节点结构', '带组件实现、作用域、已解析属性和元数据。'],
        ['流式行为', '晚到子组件可由占位节点升级。移除关系时释放 binder 或数据订阅。'],
      ],
    },
    notes: [
      'root 不存在时 A2uiSurface 返回 null。晚到的数据和定义分别经对应信号传播。',
      '以模板项渲染列表时，每个节点有不同作用域。字段路径即使相同，也可能指向不同项。',
    ],
    sources: ['surface', 'resolver', 'nodeView'],
  },
  {
    id: 'react-signals',
    title: 'Signal 如何驱动 React 更新',
    visual: {
      kind: 'code',
      label: 'A2uiSurface.tsx · 订阅机制简化',
      code: `const subscribe = (onChange) => {
  const resolver = new NodeResolver(surface, surface.defaultCatalog);
  box.resolver = resolver;
  const stop = effect(() => {
    getValue(resolver.rootNode); // 建立依赖
    onChange();
  });
  return () => { stop(); resolver.dispose(); };
};

const getSnapshot = () =>
  box.resolver ? peekValue(box.resolver.rootNode) : undefined;
const root = useSyncExternalStore(subscribe, getSnapshot);`,
      items: [
        ['结构信号', 'rootNode 快照变化触发结构层重新读取。'],
        ['节点信号', 'useNodeView / useSignalValue 将 props、metadata 等订阅桥接到视图。'],
        ['释放', 'resolver 在订阅建立时创建，随清理释放。React 17 使用兼容实现。'],
      ],
    },
    takeaway: '数据路径变化可只更新受影响的绑定。React 的实际渲染范围仍受组件结构与快照身份影响。',
    notes: [
      'getValue 在 effect 中建立追踪关系，peekValue 读当前快照而不追踪。原实现还会 prepareCatalogs，订阅晚到组件，并清理持有盒中的 resolver。',
      '在 subscribe 创建 resolver 避免为未提交的并发渲染创建订阅对象。StrictMode 会配对触发建立和释放。',
      '不要把这个实现等同 React 内置 signal 或应用级 store 全量刷新。',
    ],
    sources: ['surface', 'nodeView', 'resolver', 'reactChangelog'],
  },
  {
    id: 'react-binder',
    title: 'GenericBinder 的双向路径',
    visual: {
      kind: 'flow',
      items: [
        ['读取绑定', '按 Schema 识别 DynamicString 等类型，解析 @path 与 @call。', 'braces'],
        ['本地写入', 'TextField 产生输入，setValue 写入绑定路径，重算相关 props 和 @checks。', 'pencil'],
        [
          '回传动作',
          '点击 Button 后解析 context，MessageProcessor 可经 unifiedOutbound 转交传输。',
          'send',
        ],
      ],
    },
    notes: [
      '自定义组件可调用生成的 setter，比如 setValue 或 setUsername。创建 binderless 实现时，由组件自己承担读取和响应式处理。',
      '响应式 @checks 表示控件校验，通常映射到 props.isValid 与 validationErrors。它和协议合法性是两层问题。',
    ],
    sources: ['binder', 'adapter', 'nodeView', 'actions'],
  },
  {
    id: 'react-catalog',
    title: '组件注册与混合渲染',
    summary:
      '内置 basic catalog 由 universal Custom Elements 提供。自定义 React 组件可进入同一棵组件树。',
    visual: {
      kind: 'cards',
      items: [
        [
          '声明组件',
          '定义组件名、属性 Schema、子引用与 Catalog 信息。组件实现随宿主发布。',
          'list-tree',
        ],
        [
          '适配实现',
          'createComponentImplementation 将 node 绑定为 React props。buildChild 渲染已解析的子节点。',
          'braces',
        ],
        [
          '跨框架树',
          'Web Components 与 React host 可混排。HostedChildren 和 portal 为 React 子树维持上下文。',
          'panels',
        ],
      ],
    },
    notes: [
      '例如用 universal Column 承载 React ExpenseBreakdown，再嵌入标准 Button。跨实现时由 HostRegistry 与 portal 决定子内容归属。',
      '样式使用 @a2ui/react/styles、basic catalog 的 CSS 变量和应用主题。ARIA 可借助 accessibilityRef / validationErrorsRef 落到实际交互元素。',
      'buildChild 选择已解析节点。Schema 必须说明哪些属性是子引用，才能构建正确树。',
    ],
    sources: ['react', 'adapter', 'nodeView', 'reactChangelog'],
  },
  {
    id: 'react-lab',
    title: '逐条投递消息，观察真实渲染',
    summary: '修改预算观察绑定，确认后查看 action。',
    visual: { kind: 'lab' },
    notes: [
      '实验使用 @a2ui/react 和 @a2ui/web_core 0.16.1。实验沿用 Basic Catalog 的 Schema，由 shadcn Base UI 组件实现输入和按钮。',
      '修改输入会通过 GenericBinder 写入 /budget，另一个 Text 节点的 formatString 表达式与预览同步更新。后续状态帧只修改 /status。',
      '审批按钮仅记录本地事件。',
    ],
    sources: ['react', 'processor', 'messages', 'data'],
  },
  {
    id: 'react-gaps',
    title: 'React 版本与工程限制',
    visual: {
      kind: 'table',
      headers: ['范围', '@a2ui/react 0.16.1', '接入动作'],
      rows: [
        [
          '首屏与晚到数据',
          'root 未到时为空，晚到节点内部升级。',
          '给 surface 独立的加载、失败及超时反馈。',
        ],
        [
          'SSR / React 版本',
          '无 DOM 的导入崩溃已修复。basic catalog 仍依赖浏览器 Custom Elements。',
          '以客户端挂载验收。React 17 的订阅使用兼容实现。',
        ],
        [
          'Markdown',
          'universal 渲染接口在页面中有共享配置。',
          '统一多 surface 的 Markdown 策略，处理 URL 与净化。',
        ],
        [
          '扩展与迁移',
          'render / context 等旧接口已弃用。v0.8 API 独立。',
          '用 view、node、useA2uiSurface，并固定 Core 与 Renderer 版本。',
        ],
        [
          '可访问性',
          'host 提供 ARIA 支持，可用 ref 绑定实际控件。',
          '验证键盘、焦点、恢复、读屏和表单错误。',
        ],
      ],
    },
    notes: [
      'React Renderer、Web Core 与 Agent SDK 是独立发布的包。KNOWN_GAPS 文件描述 TypeScript Agent SDK，React 缺口主要在 README 和 changelog。',
      '组件 SSR 是否可用必须按实际组合测试。0.16.1 修的是导入阶段异常。',
    ],
    sources: ['react', 'reactChangelog', 'gaps', 'renderers'],
  },
])
