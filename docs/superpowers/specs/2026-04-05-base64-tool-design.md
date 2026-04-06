# Base64 Encoder/Decoder 工具设计

## 概述

为 DevUtils 添加 Base64 编码/解码工具。支持纯文本的双向实时转换，采用方案 A（单输入框 + 模式切换）的交互方式。页面设计已添加到 `docs/design/ui.pen`（节点 ID: `B64p1`，名称 `Base64Tool`）。

## 需求总结

- **功能**: 纯文本 Base64 编码和解码
- **交互方式**: 分栏实时转换，输入变化时即时输出结果
- **模式切换**: 工具栏 Encode/Decode 按钮切换方向
- **辅助功能**: 自动检测输入类型、复制结果、清空、错误提示（全部需要）

## 设计稿分析

### 页面节点

| 节点 ID | 名称       | 说明                                        |
| ------- | ---------- | ------------------------------------------- |
| B64p1   | Base64Tool | 暗色主题，侧边栏展开，Base64 工具完整工作区 |

### 工作区布局

```
┌─ Tool Workspace (flex-1, padding 8, gap 12, flex col) ────────────────┐
│ Toolbar (flex-shrink-0)                                                │
│ Editor Area (flex-1, flex row, gap 8)                                  │
│ ┌── Input Panel ──┐  ┌── Output Panel ──┐                             │
│ │ Header: Input × │  │ Header: Output 📋│                             │
│ │ (textarea)      │  │ (readonly text)   │                             │
│ └─────────────────┘  └──────────────────┘                             │
└────────────────────────────────────────────────────────────────────────┘
```

### Toolbar 设计

| 控件        | 样式                                                                                      | 行为               |
| ----------- | ----------------------------------------------------------------------------------------- | ------------------ |
| Encode 按钮 | 选中态: bg `$accent-primary`，文字 `$foreground-inverse`，lock 图标 12px                  | 切换到编码模式     |
| Decode 按钮 | 选中态同上；默认态: ghost，文字 `$foreground-secondary`，unlock 图标 12px                 | 切换到解码模式     |
| 分隔符      | 1px 宽，`$border-default`，高 24px                                                        | 视觉分隔           |
| Auto 徽章   | bg `$accent-primary-dim`，border `$accent-primary`，sparkles 图标 10px + "Auto" 文字 11px | 提示自动检测已启用 |
| Clear 按钮  | ghost，x 图标 10px + "Clear" 文字 11px                                                    | 清空输入和输出     |
| Copy 按钮   | ghost，copy 图标 10px + "Copy" 文字 11px                                                  | 复制输出到剪贴板   |

### Editor Panels

- Input/Output 各 50% 宽度（flex-1）
- bg `$surface-secondary`，border `$border-default`，cornerRadius `$rounded-md`
- Header: padding 8px 12px，底部 border `$border-subtle`
  - Input: file-text 图标 14px + "Input" 文字 13px/600 + Clear 按钮
  - Output: file-code 图标 14px（紫色 `$accent-primary`）+ "Output" 文字 13px/600 + Copy 按钮
- Content: JetBrains Mono 12px，行高 1.6，padding 12px
- Input Panel 使用 `<textarea>`
- Output Panel 为 `<pre>` 只读展示，输出文字颜色 `$accent-tertiary`（青色）

### 示例内容

- Input: `Hello, World!`
- Output (Encode 模式): `SGVsbG8sIFdvcmxkIQ==`

---

## 架构设计

### 目录结构

```
src/tools/base64/
├── index.tsx                # 页面入口（默认导出）
├── store.ts                 # Zustand store
├── utils.ts                 # 编解码函数 + 自动检测
└── __tests__/
    ├── utils.test.ts        # 编解码逻辑测试
    └── store.test.ts        # Store 测试
```

### 工具函数

**`src/tools/base64/utils.ts`**

| 函数            | 输入          | 输出                                                          | 说明                                                                    |
| --------------- | ------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `encodeBase64`  | input: string | string                                                        | `btoa(unescapeURIComponent(encodeURIComponent(input)))`，支持 Unicode   |
| `decodeBase64`  | input: string | `{ ok: true, value: string } \| { ok: false, error: string }` | 安全解码，返回 Result 类型                                              |
| `detectBase64`  | input: string | `'encode' \| 'decode'`                                        | 启发式检测：仅含 Base64 字符集且长度为 4 的倍数 → decode；否则 → encode |
| `isValidBase64` | input: string | boolean                                                       | 正则校验是否为合法 Base64 字符串                                        |

### Zustand Store

**`src/tools/base64/store.ts`**

```typescript
interface Base64State {
  input: string;
  output: string;
  mode: "encode" | "decode";
  autoDetect: boolean;
  error: string | null;

  setInput: (input: string) => void;
  setMode: (mode: "encode" | "decode") => void;
  toggleAutoDetect: () => void;
  clearInput: () => void;
  copyOutput: () => void;
}
```

**实时转换逻辑**（在 `setInput` 中）：

- 如果 `autoDetect` 为 true，先调用 `detectBase64` 确定方向，然后执行对应操作
- 否则按当前 `mode` 执行
- 错误通过 `error` 字段展示

### 组件结构

**`src/tools/base64/index.tsx`**

```
Base64Tool (default export)
  Toolbar
    ModeGroup (Encode | Decode 按钮)
    Separator
    AutoDetect badge
    Spacer
    ClearBtn
    CopyBtn
  EditorArea
    InputPanel
      Header (file-text icon + "Input" + Clear)
      textarea
    OutputPanel
      Header (file-code icon + "Output" + Copy)
      pre (output text, cyan color)
```

组件内联在同一文件中（Toolbar 和 EditorArea 不拆分独立文件，功能简单不需要）。

### Registry 变更

**`src/tools/registry.ts`**

```diff
  {
    id: "base64",
-   name: "Base64 Encoder",
+   name: "Base64",
    icon: FileCode,
-   description: "Encode / decode strings",
+   description: "Encode and decode Base64 strings",
    path: "/base64",
-   component: lazy(() => import("@/tools/placeholder")),
+   component: lazy(() => import("@/tools/base64")),
  },
```

### 路由变更

`/base64` 路由已存在于 `src/App.tsx`，只需将组件从 `Placeholder` 改为 `Base64Tool`（通过 registry 的 lazy import 自动生效）。

---

## 自动检测策略

`detectBase64` 的启发式规则：

1. 空输入 → 保持当前 mode
2. 字符串仅包含 `[A-Za-z0-9+/=\s]`，去除空白后长度为 4 的倍数，且长度 > 4 → 判定为 Base64，建议 decode
3. 否则 → 建议encode

---

## 错误处理

- 解码失败时（非法 Base64 字符串），Output 区域显示错误信息
- 错误文字颜色：红色（`#EF4444`），使用 `$foreground-secondary` 字体大小
- 错误状态不覆盖 output 内容，而是显示在 output 区域内

---

## 测试方案

### 单元测试

**`utils.test.ts`**

- `encodeBase64`: ASCII、中文、emoji、空字符串、特殊字符
- `decodeBase64`: 合法 Base64、非法字符、不完整 padding
- `detectBase64`: 普通文本、Base64 文本、空输入、边界情况
- `isValidBase64`: 各种合法/非法输入

**`store.test.ts`**

- setInput 触发实时转换
- setMode 切换方向后重新转换
- autoDetect 开关行为
- error 状态正确设置
- clearInput 重置状态
- copyOutput 调用 clipboard API

---

## 验证方案

1. `pnpm build` — 构建通过
2. `pnpm lint` — 无 lint 错误
3. `pnpm test` — 所有测试通过
4. `pnpm tauri dev` — 启动桌面应用
   - 侧边栏点击 Base64 工具，路由正确跳转
   - 输入文本，实时显示编码结果
   - 切换 Decode 模式，输入 Base64，实时显示解码结果
   - Auto 检测正常工作
   - Clear 清空所有内容
   - Copy 复制输出到剪贴板
   - 非法输入显示错误提示
   - 亮/暗主题切换正常
