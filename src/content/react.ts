import { chapterSlides } from './types'

export const reactSlides = chapterSlides('react', [
  {
    id: 'react-entry',
    title: 'React 接入入口：Processor 与 Surface',
    nav: 'React 接入入口',
    visual: {
      kind: 'code',
      label: 'React · 最小接入骨架（省略列表订阅）',
      language: 'typescript',
      code: `import { MessageProcessor, type SurfaceModel } from '@a2ui/web_core';
import { basicCatalog } from '@a2ui/web_core/catalogs/basic/v1';
import { A2uiSurface, type ReactCatalogComponent } from '@a2ui/react';

const processor = new MessageProcessor<ReactCatalogComponent>([basicCatalog], undefined, {
  unifiedOutbound: true,
  outboundListener: (message) => transport.send(message),
});
processor.processMessages(incoming);

function View({ surface }: { surface: SurfaceModel<ReactCatalogComponent> }) {
  return <A2uiSurface surface={surface} />;
}`,
      items: [
        ['状态中枢', 'MessageProcessor 接收线协议帧，驱动 onSurfaceCreated / Deleted 维护活跃实例。'],
        ['组件挂载', '每个 SurfaceModel 以 surface.id 为 key 独立交给 <A2uiSurface /> 渲染。'],
        ['资源回收', '会话销毁时取消订阅并调用 processor.dispose()，一并终止挂起的远端 RPC。'],
      ],
    },
    notes: [
      'processor 实例应绑定在连接或会话生命周期上（如 useState 惰性初始化或外部 Store），切忌在每次组件重渲染时 new。挂载前若已处理过消息，先从 processor.model.surfacesMap 同步初始列表。',
      '@a2ui/react 0.16.1 根入口同时支持 v0.9、v0.9.1 与 v1.0，版本差异仅体现在导入哪套 Catalog（如 catalogs/basic/v1）；@a2ui/react/v0_8 为独立遗留渲染器。',
    ],
    sources: ['react', 'surface', 'processor'],
  },
  {
    id: 'react-resolution',
    title: '从扁平字典到响应式节点树',
    nav: '节点解析分层',
    summary:
      'NodeResolver 将扁平的组件邻接表与 DataModel 结合，解析为带数据作用域与细粒度信号的 ComponentNode 树。',
    visual: {
      kind: 'diagram',
      label: '@a2ui/web_core 与 @a2ui/react 运行时分层',
      graph: `flowchart LR
      M["MessageProcessor"] --> S["SurfaceModel"]
      S --> C["ComponentsModel"]
      S --> D["DataModel"]
      C --> N["NodeResolver"]
      D --> N
      N --> B["ComponentNode / signals"]
      B --> V["React / Custom Elements"]`,
      items: [
        [
          '节点封装',
          '每个 ComponentNode 持有具体组件实现、当前数据路径作用域、已解析 props 信号与元数据。',
        ],
        ['渐进升级', '子组件未到达前以占位节点悬空等待，到达后原地升级；节点移除时自动释放绑定订阅。'],
      ],
    },
    notes: [
      '在 root 组件尚未到达前，<A2uiSurface /> 直接返回 null（0.15.0 起移除了旧版 [Loading...] 调试占位文本，交由宿主自主定制骨架屏）。',
      '遇到 List 列表模板时，同一份模板组件 ID 会按数组下标派生出多个不同 dataPath 作用域的 ComponentNode 实例。',
    ],
    sources: ['surface', 'resolver', 'nodeView'],
  },
  {
    id: 'react-signals',
    title: 'Signal 如何精准驱动 React 局部更新',
    nav: 'Signal 订阅桥接',
    visual: {
      kind: 'code',
      label: 'A2uiSurface.tsx · 外部存储订阅简化示意',
      language: 'typescript',
      code: `const subscribe = (onChange) => {
  prepareCatalogs(surface);
  const resolver = new NodeResolver(surface, surface.defaultCatalog);
  box.resolver = resolver;
  const stop = effect(() => {
    getValue(resolver.rootNode); // 仅追踪根节点引用变化
    onChange();
  });
  return () => { stop(); resolver.dispose(); };
};

const getSnapshot = () =>
  box.resolver ? peekValue(box.resolver.rootNode) : undefined;
const root = useSyncExternalStore(subscribe, getSnapshot);`,
      items: [
        ['根节点订阅', '外层 A2uiSurface 仅监听 rootNode 结构变化，避免普通字段改动引发整棵树重排。'],
        ['叶节点隔离', '下层节点通过 useNodeView / useSignalValue 各自订阅自身 node.props 信号。'],
        [
          '并发安全',
          '在 subscribe 回调内创建与销毁 NodeResolver，天然兼容 StrictMode 双重挂载与 React 17–19。',
        ],
      ],
    },
    takeaway: '修改某条数据路径时，只有真正读取该路径的节点信号会触发对应 React 组件重渲染。',
    notes: [
      '底层响应式引擎使用 @preact/signals-core：effect 内的 getValue 建立依赖边，getSnapshot 内的 peekValue 无痕读取当前快照。源码中还会监听 surface.componentsModel.onCreated 为晚到组件动态准备目录。',
      '自定义组件外层均由 memo 包裹，并按需惰性追踪 metadata 读取，未访问元数据的组件不会因扩展字段变化重绘。',
    ],
    sources: ['surface', 'nodeView', 'resolver', 'reactChangelog'],
  },
  {
    id: 'react-binder',
    title: 'GenericBinder 的双向数据闭环',
    nav: 'GenericBinder 机制',
    visual: {
      kind: 'flow',
      items: [
        [
          '自动解包求值',
          '识别 Schema 中的 DynamicString 等声明，实时求值 @path 路径与 @call 表达式。',
          'braces',
        ],
        [
          '注入写回 Setter',
          '为可写属性自动生成 setValue / setUsername，写回 DataModel 并联动重算 @checks。',
          'pencil',
        ],
        [
          '封装动作函数',
          '将 Action 转换为无参回调 () => void，触发时深层收集 context 并经 unifiedOutbound 发出。',
          'send',
        ],
      ],
    },
    notes: [
      '绝大多数业务组件直接用 createComponentImplementation 享受自动解包与强类型推导；仅在需要手动控制高频动画或直接读取原始未解析配置时，才使用 createBinderlessComponentImplementation。',
      '组件级 @checks 求值结果会自动注入为 props.isValid 与 props.validationErrors，方便直接控制按钮禁用态和表单错误提示。',
    ],
    sources: ['binder', 'adapter', 'nodeView', 'actions'],
  },
  {
    id: 'react-catalog',
    title: '自定义组件注册与跨框架混排',
    nav: '组件注册与混排',
    summary:
      '官方 Basic Catalog 基于 Web Components 实现，业务自定义 React 组件可与之无缝混排在同一棵树中。',
    visual: {
      kind: 'cards',
      items: [
        [
          'Zod 定义契约',
          '用 CommonSchemas 声明属性与动态类型，用 ComponentId / ChildList 标记真正的子节点引用。',
          'list-tree',
        ],
        [
          '绑定宿主组件',
          '经 createComponentImplementation 映射到业务 UI 库，调用 buildChild 递归挂载子组件。',
          'braces',
        ],
        [
          'Portal 保持上下文',
          'React 组件包裹在 display: contents 的 <a2ui-react-*> 元素内，跨 Web Components 时经 Portal 维持 React Context。',
          'panels',
        ],
      ],
    },
    notes: [
      '混排原理：当 Lit 编写的 Basic Column 内嵌自定义 React 组件时，HostRegistry 捕获挂载到 DOM 的 <a2ui-react-*> 宿主节点，由上层 HostedChildren 用 createPortal 把 React 子树投射进去，因此应用侧的 Theme / Router Context 不会断链。',
      '样式边界需注意：Basic Catalog 组件运行在 Shadow DOM 内，通过 @a2ui/web_core 的 --a2ui-* CSS 变量换肤；而 @a2ui/react/styles 仅用于遗留 v0.8 Light DOM 渲染器，v1.0 新项目无需引入。',
    ],
    sources: ['react', 'adapter', 'nodeView', 'reactChangelog'],
  },
  {
    id: 'react-lab',
    title: '逐条投递消息，观察真实渲染',
    nav: '实时渲染实验',
    summary:
      '当前面板运行真实的 @a2ui/react 0.16.1 实例，将 Basic Catalog 契约映射到本项目 shadcn Base UI 控件。',
    visual: { kind: 'lab' },
    notes: [
      '演示建议分四步讲解：① 点击「创建 Surface」时 root 尚未到达，画布保持空态；② 点击「安装组件图」，骨架立即渲染但绑定值为空；③ 点击「写入初始数据」，文本与输入框同步填充，试着修改金额可看到下方 formatString 实时联动；④ 点击「只更新状态」，验证局部路径刷新不会冲掉刚才手改的预算，最后点「确认并发送」观察右侧生成的完整 Action 信封。',
    ],
    sources: ['react', 'processor', 'messages', 'data'],
  },
  {
    id: 'react-gaps',
    title: '@a2ui/react 0.16.1 生产接入要点',
    nav: '生产接入要点',
    visual: {
      kind: 'table',
      headers: ['关注面', '0.16.1 实际行为', '工程落地动作'],
      rows: [
        [
          '首屏与流式空态',
          'root 未到达或子节点悬空时渲染为空，不再输出调试占位符。',
          '在 A2uiSurface 外围包一层业务骨架屏、超时兜底与 onError 监听。',
        ],
        [
          'SSR 与框架兼容',
          '0.16.1 修复了无 DOM 环境 import 报错，但 Basic Catalog 仍依赖浏览器 Custom Elements。',
          'Next.js 等框架将挂载限制在客户端边界；React 17–19 均可直接运行。',
        ],
        [
          'Markdown 全局单例',
          'Basic Catalog 的 Text 在页面级共用同一个 Markdown 渲染器配置。',
          '同页存在多个 A2uiSurface 时，必须统一包裹（或统一不包裹）MarkdownComponentContext，否则未包裹处文本为空白；同时做好 HTML 净化。',
        ],
        [
          '无障碍焦点与报错',
          '<a2ui-react-*> 默认作为 role="group" 承载 ARIA 标签。',
          '表单控件务必透传 accessibilityRef 与 validationErrorsRef，避免屏幕阅读器重复播报或漏读校验错误。',
        ],
      ],
    },
    notes: [
      '0.16.0 起弃用了旧版 render / context 属性写法，自定义底层视图统一改用 view({ node, buildChild }) 与 useA2uiSurface()，升级时建议锁死 @a2ui/react 与 @a2ui/web_core 同版本号。',
    ],
    sources: ['react', 'reactChangelog', 'gaps', 'renderers'],
  },
])
