# Dot Navigator Plugin

在聊天界面顶部显示一排横向的小圆点，每个圆点代表你发出的一条消息。
点击圆点时，聊天页面平滑滚动定位到对应的对话位置。

## 效果

```
┌────────────────────────────────────────────────┐
│  ●  ●  ○  ●  ●  ●  ●  ○  ●  ●  ●  ●  ●  ●  │  ← 圆点导航条
│────────────────────────────────────────────────│
│  ...                                           │
│  用户: 你好                           [消息1]  │
│  AI:   你好！有什么可以帮助你的？               │
│  用户: 帮我写一个 Python 脚本          [消息2]  │
│  ...                                           │
└────────────────────────────────────────────────┘
```

- **灰色圆点**：普通用户消息
- **蓝色高亮圆点**：当前位于该消息位置
- **Hover 显示编号**：鼠标悬停显示 `#N`（第 N 条消息）
- **换行**：每行最多 **20 个**圆点，超过自动换行
- **新消息靠后**：最新的消息对应靠右的圆点

## 安装

### 前置条件

- QwenPaw ≥ 1.1.5
- Node.js ≥ 18（仅构建时需要，安装后不需要）

### 构建

```bash
cd dot-navigator-plugin
npm install && npm run build
```

### 安装到 QwenPaw

确保 QwenPaw 已关闭，然后运行：

```bash
qwenpaw plugin install /path/to/dot-navigator-plugin
```

或直接复制到插件目录：

```bash
cp -r dot-navigator-plugin ~/.qwenpaw/plugins/
```

### 启用

1. 启动 QwenPaw：`qwenpaw app`
2. 进入 **设置 → 插件管理**
3. 找到 **Message Navigator Dots**，点击启用
4. 刷新浏览器页面

## 工作原理

| 机制 | 说明 |
|------|------|
| **注入位置** | 通过 `slot.fill("content.statusBar", ...)` 挂在聊天内容区顶部 |
| **消息检测** | 查询 DOM 中 `[data-role="user"]` 且含 `id` 属性的元素（去重，避免内部节点重复计数） |
| **实时更新** | `MutationObserver` 监听根容器，新增/删除消息时自动刷新圆点 |
| **滚动定位** | 点击圆点 → `element.scrollIntoView({ behavior: "smooth" })` |
| **高亮跟随** | 监听滚动容器的 `scroll` 事件，计算与每个消息的距离，高亮最近的圆点 |
| **多行布局** | 每 20 个圆点为一组，每组渲染为独立 `.dot-nav-row`，垂直堆叠 |

## 文件结构

```
dot-navigator-plugin/
├── plugin.json          # 插件清单
├── package.json         # 构建依赖
├── tsconfig.json        # TypeScript 配置
├── vite.config.ts       # Vite 构建配置
├── src/
│   └── index.tsx        # 插件入口（React 组件 + 注册逻辑）
├── dist/
│   └── index.js         # 构建产物
└── README.md            # 本文件
```

## 卸载

```bash
qwenpaw plugin uninstall dot-navigator-plugin
```

## 自定义

修改 `src/index.tsx` 中的样式变量：

- 圆点颜色：搜索 `.dot-nav-dot` 的 `background` 属性
- 大小：修改 `width` / `height`（当前 8px）
- 高亮色：搜索 `#1677ff` 替换为你喜欢的颜色

修改后重新 `npm run build` 即可。

## 作者

Levodoubt
## 许可

MIT
