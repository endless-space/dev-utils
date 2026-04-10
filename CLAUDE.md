# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**dev-utils** — 开发者离线工具箱桌面应用。Tauri v2 + React 19 + TypeScript 6。提供 JSON Formatter、Base64 Encoder、Hash Generator、URL Encoder、Color Converter 等工具。UI 文本为英文，设计文档/计划为中文。

## Approach

- Think before acting. Read existing files before writing code.
- Be concise in output but thorough in reasoning.
- Prefer editing over rewriting whole files.
- Do not re-read files you have already read unless the file may have changed.
- Test your code before declaring done.
- No sycophantic openers or closing fluff.
- Keep solutions simple and direct.
- User instructions always override this file.

## Commands

```bash
pnpm dev              # Vite 开发服务器 (port 5173)
pnpm build            # tsc -b 类型检查 + Vite 构建
pnpm tauri dev        # Tauri 开发模式
pnpm tauri build      # Tauri 生产构建
pnpm lint             # ESLint
pnpm format           # Prettier 格式化 src/**/*.{ts,tsx,css,json}
pnpm test             # Vitest 单次运行
pnpm test:watch       # Vitest 监听模式
pnpm test -- --run src/stores/__tests__/app-store.test.ts  # 运行单个测试文件
```

## Architecture

### App Shell

```
AppShell (full viewport, flex column)
  Header (48px, fixed)
  Content (flex row, flex-1)
    Sidebar (220px/52px, collapsible)
    Main (flex-1)
      Tool Workspace (flex-1, scrollable)
      StatusBar (36px, fixed)
  CommandPalette (overlay, Cmd+K)
```

### Routing

React Router v7。`/` 重定向到 `/json-formatter`。路由从 tool registry 动态生成 (`src/App.tsx`)。

### Tool Registry Pattern

`src/tools/registry.ts` 定义所有工具。每个工具: `id`, `name`, `icon`, `description`, `path`, `component` (React.lazy 懒加载)。

**添加新工具:** 在 `src/tools/<tool-name>/` 下创建 `index.tsx`(页面)、`store.ts`(Zustand store)、`utils.ts`，然后在 registry 注册。

### State Management

- **全局状态**: `src/stores/app-store.ts` — theme、sidebar、activeTool、commandPalette
- **工具状态**: 每个工具有独立 Zustand store（如 `src/tools/json-formatter/store.ts`）
- 测试中通过 `setState({ ...initialState })` 重置 store

### Styling

- Tailwind CSS v4 + `@theme inline` 自定义设计令牌
- **深色优先**: `:root` 为深色主题；`:root.light` 为浅色主题
- 主题持久化: localStorage key `dev-utils-theme`
- shadcn/ui (`new-york` style, `rsc: false`) — 组件在 `src/components/ui/`
- 自定义令牌: `--bg`, `--fg`, `--surface`, `--input-bg`, `--border`, `--border-alt`, `--accent`(紫 #A855F7), `--accent2`(青 #06B6D4), `--text-secondary`, `--text-tertiary`
- 字体: Geist (sans), JetBrains Mono (mono)，通过 @fontsource 加载

### Path Alias

`@/` → `./src/`（tsconfig + vite.config.ts 同步配置）

## Key Conventions

- **组件导出**: 布局/UI 组件用命名导出；页面/路由组件用默认导出
- **测试**: 同目录 `__tests__/` 放置。Vitest globals 已启用。
- **CSS**: Tailwind 工具类内联，无 CSS Modules
- **Commits**: Conventional commits (`feat:`, `chore:`, `fix:`)
- **Pre-commit hook**: Husky + lint-staged（TS/TSX → eslint --fix + prettier；CSS/JSON/MD → prettier）

## TypeScript

Strict mode: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noUncheckedSideEffectImports`。Build info 缓存在 `node_modules/.tmp/`。

## Tauri

- 窗口: 1280x800 默认，最小 900x600
- Rust 后端极简: 单个 `greet` command (`src-tauri/src/lib.rs`)
- Capabilities: `core:default` only
- Bundle identifier: `com.dev-utils.devutils`

## Design Docs

设计规格和实现计划在 `docs/superpowers/specs/` 和 `docs/superpowers/plans/`，中文撰写，面向 agentic worker 的结构化格式。
