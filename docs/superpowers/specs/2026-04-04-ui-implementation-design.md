# DevUtils UI 实现设计

## 概述

基于 `docs/design/ui.pen` 设计稿，实现 DevUtils 桌面应用的核心布局、工具基础设施和首个工具（JSON Formatter）。

本次实现覆盖 Phase 1（核心布局与主题）、Phase 2（工具基础设施）、Phase 3（JSON Formatter）。

## 设计稿分析

### 页面状态（6 个）

| 节点  | 名称                | 说明                                 |
| ----- | ------------------- | ------------------------------------ |
| NBs64 | MainLayout          | 暗色主题，侧边栏展开（220px）        |
| 12RkI | MainLayoutLight     | 亮色主题，侧边栏展开                 |
| Hw18H | MainLayoutCloseSide | 暗色主题，侧边栏收起（52px，仅图标） |
| ks3EP | MainLayoutCommand   | 暗色主题 + ⌘K 命令面板弹出           |
| Dac1S | JSONFormatter       | 暗色主题，JSON 工具完整工作区        |
| —     | F513c               | Status Bar（可复用组件）             |

### 可复用组件（5 个）

| 节点  | 名称            | 结构                                                                             |
| ----- | --------------- | -------------------------------------------------------------------------------- |
| oYWCG | Sidebar Item    | Lucide icon 18px + Geist 13px/500 文字，36px 高，选中态：紫色左边框 + 半透明紫底 |
| YMb58 | Search Box      | 搜索图标 + placeholder + ⌘K badge，320×34px，cornerRadius 4                      |
| FumL1 | Theme Toggle    | Moon icon 16px，34×34px 圆角按钮                                                 |
| 3MQIr | Collapse Button | panel-left-close 图标 18px + "Collapse" 文字 12px                                |
| F513c | Status Bar      | 青色圆点 6px + 工具名（Geist Mono 11px）+ spacer + 版本号，36px 高               |

### 工具列表

| 工具            | 图标 (Lucide) | 描述                     | 快捷键 |
| --------------- | ------------- | ------------------------ | ------ |
| JSON Formatter  | `braces`      | Format and validate JSON | ↵      |
| Base64 Encoder  | `file-code`   | Encode / decode strings  | —      |
| Hash Generator  | `hash`        | MD5, SHA-1, SHA-256      | —      |
| URL Encoder     | `link`        | Encode / decode URLs     | —      |
| Color Converter | `palette`     | HEX, RGB, HSL convert    | —      |

### 设计系统

**字体**

| 用途    | 字体                                                | npm 包                       |
| ------- | --------------------------------------------------- | ---------------------------- |
| UI 文字 | Geist (14px 标题/13px 正文/12px 工具栏/11px 状态栏) | `@fontsource/geist`          |
| 代码    | JetBrains Mono (12px)                               | `@fontsource/jetbrains-mono` |

**暗色主题**

| 角色           | 色值                  | 用途                                    |
| -------------- | --------------------- | --------------------------------------- |
| Background     | `#0A0A0A`             | 窗口背景                                |
| Surface        | `#111111`             | Header/Sidebar/Panel 背景               |
| Input          | `#181818`             | 输入框/按钮背景                         |
| Border         | `#1F1F1F`             | 细边框                                  |
| Border-alt     | `#2A2A2A`             | 粗边框/分隔线                           |
| Accent         | `#A855F7`             | 主色（紫色），Logo/选中态/Beautify 按钮 |
| Accent2        | `#06B6D4`             | 辅助色（青色），状态点/JMESPath 结果    |
| Text-primary   | `#FFFFFF`             | 主文字                                  |
| Text-secondary | `#A1A1AA` / `#71717A` | 次要文字/图标                           |
| Text-tertiary  | `#525252`             | 命令面板描述文字                        |

**亮色主题**

| 角色           | 色值      |
| -------------- | --------- |
| Background     | `#FFFFFF` |
| Surface        | `#F8F9FA` |
| Input          | `#F1F3F5` |
| Border         | `#F3F4F6` |
| Border-alt     | `#E5E7EB` |
| Text-secondary | `#9CA3AF` |

**Logo**

28×28px 方块，渐变填充（`#A855F7` → `#06B6D4`，135°线性），cornerRadius 4。

---

## 架构设计

### 目录结构

```
src/
├── App.tsx                          # 路由入口（重构）
├── main.tsx                         # 入口（添加字体引入）
├── styles/
│   └── index.css                    # 主题变量（重写）
├── stores/
│   └── app-store.ts                 # 全局状态
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx             # 整体布局壳
│   │   ├── Header.tsx               # 顶栏
│   │   ├── Sidebar.tsx              # 侧边栏
│   │   ├── StatusBar.tsx            # 底部状态栏
│   │   ├── CommandPalette.tsx       # ⌘K 命令面板
│   │   └── ToolWorkspace.tsx        # 工具区包装器
│   └── ui/
│       ├── button.tsx               # 已有
│       └── tooltip.tsx              # shadcn add
├── tools/
│   ├── registry.ts                  # 工具注册表
│   ├── placeholder.tsx              # 未实现工具占位页
│   └── json-formatter/
│       ├── index.tsx                # 页面入口
│       ├── store.ts                 # JSON Formatter 状态
│       ├── utils.ts                 # JSON 处理函数
│       └── components/
│           ├── Toolbar.tsx          # 工具栏
│           ├── EditorArea.tsx       # 分栏编辑器
│           └── JmesPathSection.tsx  # JMESPath 查询区
└── types/
    └── index.ts                     # 全局类型
```

### 全局状态（Zustand）

**`src/stores/app-store.ts`**

```typescript
interface AppState {
  // 主题
  theme: "dark" | "light"; // 默认 'dark'
  toggleTheme: () => void;

  // 侧边栏
  sidebarCollapsed: boolean; // 默认 false
  toggleSidebar: () => void;

  // 活跃工具
  activeToolId: string; // 默认 'json-formatter'

  // 命令面板
  commandPaletteOpen: boolean; // 默认 false
  toggleCommandPalette: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
}
```

主题偏好持久化到 `localStorage` key `dev-utils-theme`。

### 工具注册表

**`src/tools/registry.ts`**

```typescript
interface ToolConfig {
  id: string; // 唯一标识 + 路由 key
  name: string; // 显示名称
  icon: LucideIcon; // Lucide 图标组件
  description: string; // 命令面板描述
  path: string; // 路由路径
  component: React.LazyExoticComponent<React.ComponentType>;
}
```

通过 `React.lazy()` 懒加载各工具组件，`import()` 动态导入。

### 路由设计

| 路径               | 组件                       | 说明             |
| ------------------ | -------------------------- | ---------------- |
| `/`                | → 重定向 `/json-formatter` | 默认打开首个工具 |
| `/json-formatter`  | `JsonFormatter`            | JSON 格式化工具  |
| `/base64`          | `Placeholder`              | 占位             |
| `/hash`            | `Placeholder`              | 占位             |
| `/url-encoder`     | `Placeholder`              | 占位             |
| `/color-converter` | `Placeholder`              | 占位             |

路由切换时同步更新 `activeToolId` 到 store。

---

## 组件设计

### AppShell

```
┌─────────────────── AppShell (100vh, flex column) ──────────────────┐
│ Header (48px, flex-shrink-0)                                       │
├─────────────────── Content Area (flex-1, flex row) ────────────────┤
│ Sidebar (220px/52px, flex-shrink-0) │ Main Area (flex-1, flex col) │
│                                     │ ┌─ Tool Workspace (flex-1) ─┐│
│                                     │ │                           ││
│                                     │ └───────────────────────────┘│
│                                     │ StatusBar (36px, flex-shrink)│
└─────────────────────────────────────┴──────────────────────────────┘
```

- 暗色：整体 bg `#0A0A0A`
- Tauri 无边框窗口，窗口圆角由 AppShell 的 `overflow-hidden rounded-lg` 实现
- Header 需支持 Tauri 窗口拖拽（`data-tauri-drag-region`）

### Header

```
┌─── Header Left ───┬─── Search ──┬────── Header Right ──────┐
│ Logo DevUtils     │  🔍 Search… │  [🌙 Theme] [⚙ Settings] │
│ [active tool]     │      [⌘K]   │                          │
└───────────────────┴─────────────┴──────────────────────────┘
```

- bg `#111111`，底部 border `#1F1F1F`
- 左区域 flex，gap 10px
- 搜索框 320×34px，点击触发命令面板
- Logo：28×28 渐变方块（CSS gradient `from-purple-500 to-cyan-500`）+ "DevUtils"（Geist 14px/600）+ active tool（Geist 13px，`#71717A`）
- 右侧两个 34×34 icon 按钮

### Sidebar

```
┌── Sidebar (220px) ─────────┐
│ ┌─ tool1 (active) ───────┐ │
│ │ ▌ # Tool Name          │ │  ← 紫色左边框 + 半透明紫底
│ └─────────────────────────┘ │
│   # Tool Name               │  ← 默认态
│   # Tool Name               │
│   ...                       │
│                             │
│ ┌── Collapse ─────────────┐ │  ← 底部，顶部 border
│ │ ◀ Collapse              │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

- 宽 220px（展开）/ 52px（收起），过渡动画 `transition-all duration-200`
- 收起时仅显示 icon，隐藏 label
- 选中项：`border-l-2 border-purple-500 bg-purple-500/10`
- 默认项：hover `bg-white/5`
- 工具列表可滚动，Collapse 固定底部

### StatusBar

```
┌─ ● JSON Formatter ─────────────── v0.1.0 ─┐
│  ↑6px(cyan)    Geist Mono 11px             │
└─────────────────────────────────────────────┘
```

- 高 36px，bg `#181818`，顶部 border `#1F1F1F`
- 左：圆点 `#06B6D4` + 工具名（Geist Mono 11px）
- 右：版本号（从 `tauri.conf.json` 或常量读取）

### CommandPalette

```
              ┌── Command Palette (400px) ──────────────┐
              │ Type a command or search...    [border purple]
              ├──────────────────────────────────────────┤
              │ ┌─ JSON Formatter ────────────── [↵] ─┐ │  ← 选中态 bg #252525
              │ │  { }  Format and validate JSON       │ │
              │ └──────────────────────────────────────┘ │
              │   📄  Base64 Encoder                      │
              │   #   Hash Generator                      │
              │   🔗 URL Encoder                          │
              │   🎨 Color Converter                      │
              ├──────────────────────────────────────────┤
              │ [↑↓] Navigate  [↵] Open  [Esc] Close    │  ← 底部 footer
              └──────────────────────────────────────────┘
```

- 浮层绝对定位，宽度 400px
- 搜索输入框：border `#A855F7`（激活态），placeholder "Type a command or search..."
- 工具项 38px 高，选中态 bg `#252525`，白色文字，右侧 Enter 键提示
- 底部 footer：bg `#111111`，快捷键提示用 kbd 样式
- 键盘导航：↑↓ 上下、Enter 打开、Esc 关闭
- 模糊搜索匹配 name + description
- 使用 Radix UI `Dialog` 或 `DismissableLayer` 管理浮层

---

## JSON Formatter 工具

### 整体布局

```
┌─ Tool Workspace (flex-1, padding 8px, gap 12px, flex col) ────────┐
│ Toolbar (flex-shrink-0)                                            │
│ Editor Area (flex-1, flex row, gap 8px)                           │
│ ┌── Input Panel ──┐  ┌── Output Panel ──┐                        │
│ │ Header: Input × │  │ Header: Output 📋│                        │
│ │ (textarea)      │  │ (readonly text)   │                        │
│ └─────────────────┘  └──────────────────┘                        │
│ JMESPath Section (flex-shrink-0)                                   │
│ ┌─ Query Row ────────────────────────────────────────────┐        │
│ │ 🔍 JMESPath  [ query input                    ]        │        │
│ └────────────────────────────────────────────────────────┘        │
│ ┌─ Result Panel ─────────────────────────────────────────┐        │
│ │ Header: Result 📋                                       │        │
│ │ "John"  (cyan #06B6D4)                                  │        │
│ └────────────────────────────────────────────────────────┘        │
└───────────────────────────────────────────────────────────────────┘
```

### Toolbar

- bg `#111111`，border `#2A2A2A`，cornerRadius 6，padding 8px 12px
- 水平排列各控件，gap 8px

| 控件          | 样式                                                      | 行为        |
| ------------- | --------------------------------------------------------- | ----------- |
| Beautify 按钮 | bg `#A855F7`，文字 `#0A0A0A`，sparkles 图标 12px          | 格式化 JSON |
| Compress 按钮 | ghost，minimize-2 图标                                    | 压缩 JSON   |
| 分隔符        | 1px 宽，`#2A2A2A`，高 24px                                | 视觉分隔    |
| Unescape 开关 | 自定义 toggle 36×20px，track `#A855F7`，thumb 16px 白色圆 | 切换反转义  |
| Indent 选择器 | 3 个按钮 "2"/"4"/"Tab"，选中态紫色                        | 选择缩进    |

### Editor Panels

- Input/Output 各 50% 宽度（flex-1）
- bg `#111111`，border `#2A2A2A`，cornerRadius 6
- Header：padding 8px 12px，底部 border `#1F1F1F`，左边标签（icon + "Input"/"Output"），右边操作按钮
- Content：JetBrains Mono 12px，行高 1.6，padding 12px
- Input Panel 使用 `<textarea>`，满高度
- Output Panel 为 `<pre>` 只读展示

### JMESPath Section

- 标签行：粉紫色 search 图标（14px，`#EC4899`）+ "JMESPath"（Geist 12px/600）+ 输入框
- 输入框：bg `#111111`，border `#2A2A2A`，高 32px，JetBrains Mono 12px
- 结果面板：bg `#111111`，border `#2A2A2A`，cornerRadius 6
- 结果文字颜色 `#06B6D4`（青色）

### JSON Formatter Store

**`src/tools/json-formatter/store.ts`**

```typescript
interface JsonFormatterState {
  input: string; // 用户输入
  output: string; // 格式化输出
  error: string | null; // 校验错误
  indent: 2 | 4 | "tab"; // 缩进方式
  unescape: boolean; // 是否反转义
  jmesQuery: string; // JMESPath 查询
  jmesResult: string | null; // 查询结果
  jmesError: string | null; // 查询错误

  // Actions
  setInput: (input: string) => void;
  beautify: () => void;
  compress: () => void;
  setIndent: (indent: 2 | 4 | "tab") => void;
  toggleUnescape: () => void;
  setJmesQuery: (query: string) => void;
  executeJmesQuery: () => void;
  clearInput: () => void;
  copyOutput: () => void;
}
```

### JSON 工具函数

**`src/tools/json-formatter/utils.ts`**

| 函数            | 输入                                 | 输出               | 说明                                 |
| --------------- | ------------------------------------ | ------------------ | ------------------------------------ |
| `formatJSON`    | input: string, indent: number/string | output: string     | JSON.parse → JSON.stringify          |
| `compressJSON`  | input: string                        | output: string     | JSON.parse → JSON.stringify (无缩进) |
| `validateJSON`  | input: string                        | error: string/null | 尝试解析，返回错误信息               |
| `unescapeJSON`  | input: string                        | output: string     | 处理转义的 JSON 字符串               |
| `queryJMESPath` | data: unknown, query: string         | result: unknown    | JMESPath 查询                        |

JMESPath 实现方案：使用 `jmespath` npm 包，或在前端轻量实现基础查询（选择器、数组索引、管道）。

---

## Tauri 配置变更

**`src-tauri/tauri.conf.json`**

```diff
  "windows": [
    {
      "title": "Dev Utils",
-     "width": 800,
-     "height": 600,
+     "width": 1280,
+     "height": 800,
      "resizable": true,
-     "fullscreen": false
+     "fullscreen": false,
+     "decorations": false
    }
  ]
```

无边框窗口 + 自定义 Header 实现拖拽。

---

## 主题实现方案

**`src/styles/index.css`**

使用 Tailwind CSS v4 的 `@theme` 和 `@custom-variant`：

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  /* 暗色作为默认值 */
  --color-background: #0a0a0a;
  --color-foreground: #ffffff;
  --color-surface: #111111;
  --color-input-bg: #181818;
  --color-border: #1f1f1f;
  --color-border-alt: #2a2a2a;
  --color-accent: #a855f7;
  --color-accent2: #06b6d4;
  /* ... */
}
```

暗色为默认（`<html>` 无 class），亮色通过 `.dark` class 移除后的默认样式，或反过来用 `.dark` class。

实际方案：以暗色为默认，亮色通过给 `<html>` 添加 `.light` class 切换。或使用标准 Tailwind dark mode 方式。

---

## 依赖安装

```bash
pnpm add @fontsource/geist @fontsource/jetbrains-mono
```

---

## 实施顺序

1. 安装字体依赖 + 更新全局样式
2. 更新 Tauri 配置（窗口尺寸 + 无边框）
3. 创建 App Store (Zustand)
4. 创建工具注册表 + 类型定义
5. 实现布局组件（AppShell → Header → Sidebar → StatusBar）
6. 实现命令面板（CommandPalette）
7. 重构 App.tsx 路由
8. 实现 JSON Formatter 工具（utils → store → components → page）
9. 创建占位工具页面
10. 集成测试 + 视觉验证

---

## 验证方案

1. `pnpm build` — 构建通过
2. `pnpm lint` — 无 lint 错误
3. `pnpm format:check` — 格式正确
4. `pnpm test` — 现有测试不受影响
5. `pnpm tauri dev` — 启动桌面应用
   - 无边框窗口正确显示，可拖拽
   - 暗色主题默认，切换亮色主题
   - 侧边栏展开/收起动画
   - ⌘K 命令面板弹出、搜索、键盘导航
   - JSON Formatter：Beautify / Compress / Unescape / Indent 功能
   - JSON Formatter：Copy / Clear 按钮
   - JSON Formatter：JMESPath 查询
   - 路由切换到占位工具页面
