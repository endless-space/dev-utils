# UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现 DevUtils 桌面应用的完整 UI 布局、主题系统、工具注册机制和 JSON Formatter 工具。

**Architecture:** 采用 AppShell 布局模式（Header + Sidebar + Main + StatusBar），暗色主题为默认，通过 CSS 变量实现主题切换。工具通过注册表管理，React Router v7 实现路由，Zustand 管理全局状态。

**Tech Stack:** React 19, React Router v7, Zustand, Tailwind CSS v4, shadcn/ui, Lucide React, jmespath

**Design Spec:** `docs/superpowers/specs/2026-04-04-ui-implementation-design.md`

---

## File Structure

| File                                                      | Responsibility                     |
| --------------------------------------------------------- | ---------------------------------- |
| `package.json`                                            | 添加字体和 jmespath 依赖           |
| `src/styles/index.css`                                    | 重写：自定义主题变量（暗色默认）   |
| `src/main.tsx`                                            | 添加字体导入 + 主题初始化          |
| `src/App.tsx`                                             | 重写：路由配置 + 布局              |
| `src/stores/app-store.ts`                                 | 全局状态（主题、侧边栏、活动工具） |
| `src/tools/registry.ts`                                   | 工具注册表 + 类型定义              |
| `src/tools/placeholder.tsx`                               | 占位工具页面                       |
| `src/tools/json-formatter/index.tsx`                      | JSON Formatter 页面                |
| `src/tools/json-formatter/store.ts`                       | JSON Formatter 状态                |
| `src/tools/json-formatter/utils.ts`                       | JSON 处理工具函数                  |
| `src/tools/json-formatter/components/Toolbar.tsx`         | 工具栏组件                         |
| `src/tools/json-formatter/components/EditorArea.tsx`      | 输入/输出面板                      |
| `src/tools/json-formatter/components/JmesPathSection.tsx` | JMESPath 查询区                    |
| `src/components/layout/AppShell.tsx`                      | 应用外壳布局                       |
| `src/components/layout/Header.tsx`                        | 顶部栏                             |
| `src/components/layout/Sidebar.tsx`                       | 侧边栏                             |
| `src/components/layout/StatusBar.tsx`                     | 状态栏                             |
| `src/components/layout/CommandPalette.tsx`                | 命令面板                           |
| `src/types/jmespath.d.ts`                                 | jmespath 类型声明                  |
| `src-tauri/tauri.conf.json`                               | 更新窗口配置                       |
| Test files                                                | 各模块单元测试                     |

---

## Task 1: 安装依赖 & 配置测试

**Files:**

- Modify: `package.json`
- Create: `src/types/jmespath.d.ts`
- Modify: `vite.config.ts`

- [ ] **Step 1: 安装字体和 jmespath 依赖**

```bash
pnpm add jmespath
pnpm add -D @fontsource/geist @fontsource/jetbrains-mono
```

- [ ] **Step 2: 创建 jmespath 类型声明**

创建 `src/types/jmespath.d.ts`：

```typescript
declare module "jmespath" {
  export function search(data: unknown, expression: string): unknown;
}
```

- [ ] **Step 3: 添加测试 setup 文件**

创建 `src/test/setup.ts`：

```typescript
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 4: 更新 vite.config.ts 的 test.setupFiles**

修改 `vite.config.ts`，将 `setupFiles: []` 改为：

```typescript
test: {
  globals: true,
  environment: "jsdom",
  setupFiles: ["./src/test/setup.ts"],
  css: true,
},
```

- [ ] **Step 5: 验证依赖安装**

```bash
pnpm install
pnpm test
```

Expected: 现有测试通过

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: add fonts, jmespath, and test setup"
```

---

## Task 2: 实现主题系统

**Files:**

- Rewrite: `src/styles/index.css`
- Modify: `src/main.tsx`

- [ ] **Step 1: 重写 src/styles/index.css**

```css
@import "tailwindcss";

@theme inline {
  --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  --color-background: var(--bg);
  --color-foreground: var(--fg);
  --color-surface: var(--surface);
  --color-card: var(--surface);
  --color-card-foreground: var(--fg);
  --color-popover: var(--surface);
  --color-popover-foreground: var(--fg);
  --color-primary: var(--accent);
  --color-primary-foreground: var(--bg);
  --color-secondary: var(--surface);
  --color-secondary-foreground: var(--fg);
  --color-muted: var(--surface);
  --color-muted-foreground: var(--text-secondary);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--bg);
  --color-destructive: #ef4444;
  --color-destructive-foreground: #ffffff;
  --color-border: var(--border);
  --color-input: var(--border);
  --color-ring: var(--accent);

  --color-input-bg: var(--input-bg);
  --color-border-alt: var(--border-alt);
  --color-accent2: var(--accent2);
  --color-text-secondary: var(--text-secondary);
  --color-text-tertiary: var(--text-tertiary);

  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
}

/* Dark theme (default) */
:root {
  --bg: #0a0a0a;
  --fg: #ffffff;
  --surface: #111111;
  --input-bg: #181818;
  --border: #1f1f1f;
  --border-alt: #2a2a2a;
  --accent: #a855f7;
  --accent2: #06b6d4;
  --text-secondary: #a1a1aa;
  --text-tertiary: #525252;
}

/* Light theme */
:root.light {
  --bg: #ffffff;
  --fg: #111111;
  --surface: #f8f9fa;
  --input-bg: #f1f3f5;
  --border: #f3f4f6;
  --border-alt: #e5e7eb;
  --accent: #a855f7;
  --accent2: #06b6d4;
  --text-secondary: #9ca3af;
  --text-tertiary: #525252;
}

@layer base {
  * {
    border-color: var(--border);
  }
  body {
    background-color: var(--bg);
    color: var(--fg);
    font-family: var(--font-sans);
  }
}
```

- [ ] **Step 2: 更新 src/main.tsx**

```typescript
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/styles/index.css";
import "@fontsource/geist/400.css";
import "@fontsource/geist/500.css";
import "@fontsource/geist/600.css";
import "@fontsource/jetbrains-mono/400.css";
import App from "./App.tsx";

// Initialize theme from localStorage
const savedTheme = localStorage.getItem("dev-utils-theme");
if (savedTheme === "light") {
  document.documentElement.classList.add("light");
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 3: 验证样式生效**

```bash
pnpm dev
```

Expected: 页面背景变为深色 (#0A0A0A)。Ctrl+C 停止。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: implement dark-first theme system with CSS variables"
```

---

## Task 3: 更新 Tauri 窗口配置

**Files:**

- Modify: `src-tauri/tauri.conf.json`

- [ ] **Step 1: 更新窗口配置**

修改 `src-tauri/tauri.conf.json`，将 `app.windows` 部分替换为：

```json
{
  "app": {
    "windows": [
      {
        "title": "Dev Utils",
        "width": 1280,
        "height": 800,
        "minWidth": 900,
        "minHeight": 600,
        "resizable": true,
        "fullscreen": false,
        "decorations": true
      }
    ],
    "security": {
      "csp": null
    }
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "chore: update Tauri window size to 1280x800"
```

---

## Task 4: 创建工具注册表

**Files:**

- Create: `src/tools/registry.ts`
- Create: `src/tools/__tests__/registry.test.ts`

- [ ] **Step 1: 创建 src/tools/registry.ts**

```typescript
import { lazy, type LazyExoticComponent, type ComponentType } from "react";
import {
  Braces,
  FileCode,
  Hash,
  Link,
  Palette,
  type LucideIcon,
} from "lucide-react";

export interface ToolConfig {
  id: string;
  name: string;
  icon: LucideIcon;
  description: string;
  path: string;
  component: LazyExoticComponent<ComponentType>;
}

export const tools: ToolConfig[] = [
  {
    id: "json-formatter",
    name: "JSON Formatter",
    icon: Braces,
    description: "Format and validate JSON",
    path: "/json-formatter",
    component: lazy(() => import("@/tools/json-formatter")),
  },
  {
    id: "base64",
    name: "Base64 Encoder",
    icon: FileCode,
    description: "Encode / decode strings",
    path: "/base64",
    component: lazy(() => import("@/tools/placeholder")),
  },
  {
    id: "hash",
    name: "Hash Generator",
    icon: Hash,
    description: "MD5, SHA-1, SHA-256",
    path: "/hash",
    component: lazy(() => import("@/tools/placeholder")),
  },
  {
    id: "url-encoder",
    name: "URL Encoder",
    icon: Link,
    description: "Encode / decode URLs",
    path: "/url-encoder",
    component: lazy(() => import("@/tools/placeholder")),
  },
  {
    id: "color-converter",
    name: "Color Converter",
    icon: Palette,
    description: "HEX, RGB, HSL convert",
    path: "/color-converter",
    component: lazy(() => import("@/tools/placeholder")),
  },
];

export function getToolById(id: string): ToolConfig | undefined {
  return tools.find((t) => t.id === id);
}

export function getToolByPath(path: string): ToolConfig | undefined {
  return tools.find((t) => t.path === path);
}
```

- [ ] **Step 2: 创建测试 src/tools/**tests**/registry.test.ts**

```typescript
import { describe, it, expect } from "vitest";
import { tools, getToolById, getToolByPath } from "../registry";

describe("tool registry", () => {
  it("has 5 tools registered", () => {
    expect(tools).toHaveLength(5);
  });

  it("finds tool by id", () => {
    const tool = getToolById("json-formatter");
    expect(tool?.name).toBe("JSON Formatter");
  });

  it("finds tool by path", () => {
    const tool = getToolByPath("/json-formatter");
    expect(tool?.name).toBe("JSON Formatter");
  });

  it("returns undefined for unknown id", () => {
    expect(getToolById("nonexistent")).toBeUndefined();
  });

  it("returns undefined for unknown path", () => {
    expect(getToolByPath("/nonexistent")).toBeUndefined();
  });

  it("each tool has required fields", () => {
    for (const tool of tools) {
      expect(tool.id).toBeTruthy();
      expect(tool.name).toBeTruthy();
      expect(tool.icon).toBeTruthy();
      expect(tool.description).toBeTruthy();
      expect(tool.path).toMatch(/^\//);
      expect(tool.component).toBeTruthy();
    }
  });
});
```

- [ ] **Step 3: 运行测试**

```bash
pnpm test
```

Expected: 新测试通过

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: create tool registry with 5 tools"
```

---

## Task 5: 创建全局状态 Store

**Files:**

- Create: `src/stores/app-store.ts`
- Create: `src/stores/__tests__/app-store.test.ts`

- [ ] **Step 1: 创建 src/stores/app-store.ts**

```typescript
import { create } from "zustand";

interface AppState {
  theme: "dark" | "light";
  sidebarCollapsed: boolean;
  activeToolId: string;
  commandPaletteOpen: boolean;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setActiveToolId: (id: string) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  theme: "dark",
  sidebarCollapsed: false,
  activeToolId: "json-formatter",
  commandPaletteOpen: false,
  toggleTheme: () =>
    set((state) => {
      const next = state.theme === "dark" ? "light" : "dark";
      localStorage.setItem("dev-utils-theme", next);
      document.documentElement.classList.toggle("light", next === "light");
      return { theme: next };
    }),
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setActiveToolId: (id) => set({ activeToolId: id }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  toggleCommandPalette: () =>
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
}));
```

- [ ] **Step 2: 创建测试 src/stores/**tests**/app-store.test.ts**

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import { useAppStore } from "../app-store";

describe("app store", () => {
  beforeEach(() => {
    useAppStore.setState({
      theme: "dark",
      sidebarCollapsed: false,
      activeToolId: "json-formatter",
      commandPaletteOpen: false,
    });
  });

  it("has correct initial state", () => {
    const state = useAppStore.getState();
    expect(state.theme).toBe("dark");
    expect(state.sidebarCollapsed).toBe(false);
    expect(state.activeToolId).toBe("json-formatter");
    expect(state.commandPaletteOpen).toBe(false);
  });

  it("toggles theme", () => {
    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().theme).toBe("light");
    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().theme).toBe("dark");
  });

  it("toggles sidebar", () => {
    useAppStore.getState().toggleSidebar();
    expect(useAppStore.getState().sidebarCollapsed).toBe(true);
    useAppStore.getState().toggleSidebar();
    expect(useAppStore.getState().sidebarCollapsed).toBe(false);
  });

  it("sets active tool id", () => {
    useAppStore.getState().setActiveToolId("base64");
    expect(useAppStore.getState().activeToolId).toBe("base64");
  });

  it("controls command palette", () => {
    useAppStore.getState().setCommandPaletteOpen(true);
    expect(useAppStore.getState().commandPaletteOpen).toBe(true);
    useAppStore.getState().toggleCommandPalette();
    expect(useAppStore.getState().commandPaletteOpen).toBe(false);
  });
});
```

- [ ] **Step 3: 运行测试**

```bash
pnpm test
```

Expected: 所有测试通过

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: create global app store with Zustand"
```

---

## Task 6: 创建布局组件 - AppShell

**Files:**

- Create: `src/components/layout/AppShell.tsx`

- [ ] **Step 1: 创建 src/components/layout/AppShell.tsx**

```typescript
import { Outlet } from "react-router";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { StatusBar } from "./StatusBar";

export function AppShell() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background text-foreground">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-auto p-2">
            <Outlet />
          </div>
          <StatusBar />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: create AppShell layout component"
```

---

## Task 7: 创建 Header 组件

**Files:**

- Create: `src/components/layout/Header.tsx`

- [ ] **Step 1: 创建 src/components/layout/Header.tsx**

```typescript
import { useAppStore } from "@/stores/app-store";
import { Moon, Sun, Search } from "lucide-react";
import { getToolById } from "@/tools/registry";

export function Header() {
  const { theme, toggleTheme, activeToolId, toggleCommandPalette } =
    useAppStore();
  const activeTool = getToolById(activeToolId);

  return (
    <header
      className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface px-4"
      data-tauri-drag-region
    >
      {/* Left: Logo + App name + active tool */}
      <div className="flex items-center gap-2.5" data-tauri-drag-region>
        <div
          className="h-7 w-7 shrink-0 rounded bg-gradient-to-br from-purple-500 to-cyan-500"
          data-tauri-drag-region
        />
        <span
          className="text-sm font-semibold"
          data-tauri-drag-region
        >
          DevUtils
        </span>
        {activeTool && (
          <span
            className="text-[13px] text-text-secondary"
            data-tauri-drag-region
          >
            / {activeTool.name}
          </span>
        )}
      </div>

      {/* Center: Search */}
      <button
        onClick={toggleCommandPalette}
        className="flex h-[34px] w-[320px] items-center gap-2 rounded border border-border bg-input-bg px-3 text-sm text-text-secondary hover:border-border-alt"
      >
        <Search className="h-4 w-4" />
        <span>Search...</span>
        <kbd className="ml-auto rounded bg-border px-1.5 py-0.5 text-[11px]">
          ⌘K
        </kbd>
      </button>

      {/* Right: Theme toggle */}
      <button
        onClick={toggleTheme}
        className="flex h-[34px] w-[34px] items-center justify-center rounded border border-border bg-input-bg hover:bg-border"
      >
        {theme === "dark" ? (
          <Moon className="h-4 w-4" />
        ) : (
          <Sun className="h-4 w-4" />
        )}
      </button>
    </header>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: create Header component with logo, search, and theme toggle"
```

---

## Task 8: 创建 Sidebar 组件

**Files:**

- Create: `src/components/layout/Sidebar.tsx`

- [ ] **Step 1: 创建 src/components/layout/Sidebar.tsx**

```typescript
import { useAppStore } from "@/stores/app-store";
import { tools } from "@/tools/registry";
import { Link, useLocation } from "react-router";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, setActiveToolId } = useAppStore();
  const location = useLocation();

  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-r border-border bg-surface transition-all duration-200",
        sidebarCollapsed ? "w-[52px]" : "w-[220px]"
      )}
    >
      {/* Tool list */}
      <nav className="flex-1 overflow-y-auto py-2">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isActive = location.pathname === tool.path;
          return (
            <Link
              key={tool.id}
              to={tool.path}
              onClick={() => setActiveToolId(tool.id)}
              className={cn(
                "flex h-9 items-center gap-2.5 px-4 text-[13px] font-medium transition-colors",
                isActive
                  ? "border-l-2 border-accent bg-accent/10 text-foreground"
                  : "text-text-secondary hover:bg-white/5 hover:text-foreground"
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!sidebarCollapsed && <span>{tool.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse button */}
      <div className="border-t border-border p-2">
        <button
          onClick={toggleSidebar}
          className="flex h-8 w-full items-center gap-2 rounded px-2 text-xs text-text-secondary hover:bg-white/5"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-[18px] w-[18px] shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="h-[18px] w-[18px] shrink-0" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: create Sidebar component with tool list and collapse"
```

---

## Task 9: 创建 StatusBar 组件

**Files:**

- Create: `src/components/layout/StatusBar.tsx`

- [ ] **Step 1: 创建 src/components/layout/StatusBar.tsx**

```typescript
import { useAppStore } from "@/stores/app-store";
import { getToolById } from "@/tools/registry";

export function StatusBar() {
  const { activeToolId } = useAppStore();
  const activeTool = getToolById(activeToolId);

  return (
    <footer className="flex h-9 shrink-0 items-center border-t border-border bg-input-bg px-3">
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-1.5 rounded-full bg-accent2" />
        <span className="font-mono text-[11px] text-text-secondary">
          {activeTool?.name ?? "DevUtils"}
        </span>
      </div>
      <span className="ml-auto font-mono text-[11px] text-text-secondary">
        v0.1.0
      </span>
    </footer>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: create StatusBar component"
```

---

## Task 10: 创建 CommandPalette 组件

**Files:**

- Create: `src/components/layout/CommandPalette.tsx`

- [ ] **Step 1: 创建 src/components/layout/CommandPalette.tsx**

```typescript
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router";
import { useAppStore } from "@/stores/app-store";
import { tools } from "@/tools/registry";
import { cn } from "@/lib/utils";

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setActiveToolId } =
    useAppStore();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredTools = tools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(query.toLowerCase()) ||
      tool.description.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery("");
      setSelectedIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const selectTool = useCallback(
    (index: number) => {
      const tool = filteredTools[index];
      if (tool) {
        setActiveToolId(tool.id);
        navigate(tool.path);
        setCommandPaletteOpen(false);
      }
    },
    [filteredTools, navigate, setActiveToolId, setCommandPaletteOpen]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((i) =>
          i > 0 ? i - 1 : filteredTools.length - 1
        );
        break;
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((i) =>
          i < filteredTools.length - 1 ? i + 1 : 0
        );
        break;
      case "Enter":
        selectTool(selectedIndex);
        break;
      case "Escape":
        setCommandPaletteOpen(false);
        break;
    }
  };

  if (!commandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => setCommandPaletteOpen(false)}
      />
      {/* Palette */}
      <div className="relative w-[400px] rounded-lg border border-border bg-surface shadow-2xl">
        {/* Search input */}
        <div className="border-b border-border px-3 py-2.5">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search..."
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-text-tertiary"
          />
        </div>
        {/* Tool list */}
        <div className="py-1">
          {filteredTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.id}
                onClick={() => selectTool(index)}
                className={cn(
                  "flex h-[38px] cursor-pointer items-center gap-3 px-3 text-sm",
                  index === selectedIndex
                    ? "bg-accent/20 text-foreground"
                    : "text-text-secondary hover:bg-white/5"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1">{tool.name}</span>
                <span className="text-xs text-text-tertiary">
                  {tool.description}
                </span>
                {index === selectedIndex && (
                  <kbd className="rounded bg-border px-1.5 py-0.5 text-[11px]">
                    ↵
                  </kbd>
                )}
              </div>
            );
          })}
        </div>
        {/* Footer */}
        <div className="flex items-center gap-3 border-t border-border bg-surface px-3 py-2 text-[11px] text-text-secondary">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: create CommandPalette component with keyboard navigation"
```

---

## Task 11: 重构路由和 App.tsx

**Files:**

- Rewrite: `src/App.tsx`
- Create: `src/tools/placeholder.tsx`

- [ ] **Step 1: 创建 src/tools/placeholder.tsx**

```typescript
import { Construction } from "lucide-react";
import { useLocation } from "react-router";
import { getToolByPath } from "./registry";

export default function Placeholder() {
  const location = useLocation();
  const tool = getToolByPath(location.pathname);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-text-secondary">
      <Construction className="h-12 w-12" />
      <h2 className="text-lg font-semibold">{tool?.name ?? "Tool"}</h2>
      <p className="text-sm">Coming soon...</p>
    </div>
  );
}
```

- [ ] **Step 2: 重写 src/App.tsx**

```typescript
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { tools } from "@/tools/registry";

function Loading() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-text-secondary">
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CommandPalette />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/json-formatter" replace />} />
          {tools.map((tool) => (
            <Route
              key={tool.id}
              path={tool.path}
              element={
                <Suspense fallback={<Loading />}>
                  <tool.component />
                </Suspense>
              }
            />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 3: 验证路由工作**

```bash
pnpm dev
```

Expected: 应用启动，自动跳转到 /json-formatter（显示 Loading... 然后报错，因为组件还未创建）。Ctrl+C 停止。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: refactor App.tsx with React Router and lazy loading"
```

---

## Task 12: JSON Formatter - Utils (TDD)

**Files:**

- Create: `src/tools/json-formatter/utils.ts`
- Create: `src/tools/json-formatter/__tests__/utils.test.ts`

- [ ] **Step 1: 写失败的测试**

创建 `src/tools/json-formatter/__tests__/utils.test.ts`：

```typescript
import { describe, it, expect } from "vitest";
import {
  formatJSON,
  compressJSON,
  validateJSON,
  unescapeJSON,
  queryJMESPath,
} from "../utils";

describe("formatJSON", () => {
  it("formats JSON with 2-space indent", () => {
    const input = '{"name":"John","age":30}';
    const result = formatJSON(input, 2);
    expect(result).toBe('{\n  "name": "John",\n  "age": 30\n}');
  });

  it("formats JSON with 4-space indent", () => {
    const input = '{"name":"John"}';
    const result = formatJSON(input, 4);
    expect(result).toBe('{\n    "name": "John"\n}');
  });

  it("formats JSON with tab indent", () => {
    const input = '{"name":"John"}';
    const result = formatJSON(input, "tab");
    expect(result).toBe('{\n\t"name": "John"\n}');
  });

  it("throws on invalid JSON", () => {
    expect(() => formatJSON("not json", 2)).toThrow();
  });
});

describe("compressJSON", () => {
  it("compresses formatted JSON", () => {
    const input = '{\n  "name": "John",\n  "age": 30\n}';
    const result = compressJSON(input);
    expect(result).toBe('{"name":"John","age":30}');
  });
});

describe("validateJSON", () => {
  it("returns null for valid JSON", () => {
    expect(validateJSON('{"key":"value"}')).toBeNull();
  });

  it("returns error message for invalid JSON", () => {
    const error = validateJSON("not json");
    expect(error).toBeTruthy();
  });
});

describe("unescapeJSON", () => {
  it("unescapes a JSON-escaped string", () => {
    const input = '"hello\\nworld"';
    const result = unescapeJSON(input);
    expect(result).toBe("hello\nworld");
  });

  it("returns original string if not a JSON string", () => {
    const input = '{"key":"value"}';
    const result = unescapeJSON(input);
    expect(result).toBe(input);
  });
});

describe("queryJMESPath", () => {
  it("queries a simple field", () => {
    const data = { name: "John", age: 30 };
    expect(queryJMESPath(data, "name")).toBe("John");
  });

  it("queries nested field", () => {
    const data = { people: [{ name: "John" }] };
    expect(queryJMESPath(data, "people[0].name")).toBe("John");
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

```bash
pnpm test src/tools/json-formatter/__tests__/utils.test.ts
```

Expected: 测试失败，提示模块不存在

- [ ] **Step 3: 实现 utils**

创建 `src/tools/json-formatter/utils.ts`：

```typescript
import jmespath from "jmespath";

export function formatJSON(input: string, indent: number | "tab"): string {
  const parsed = JSON.parse(input);
  const indentStr = indent === "tab" ? "\t" : indent;
  return JSON.stringify(parsed, null, indentStr);
}

export function compressJSON(input: string): string {
  const parsed = JSON.parse(input);
  return JSON.stringify(parsed);
}

export function validateJSON(input: string): string | null {
  try {
    JSON.parse(input);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

export function unescapeJSON(input: string): string {
  try {
    const parsed = JSON.parse(input);
    if (typeof parsed === "string") {
      return parsed;
    }
    return input;
  } catch {
    return input
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\")
      .replace(/\\n/g, "\n")
      .replace(/\\t/g, "\t");
  }
}

export function queryJMESPath(data: unknown, query: string): unknown {
  return jmespath.search(data, query);
}
```

- [ ] **Step 4: 运行测试确认通过**

```bash
pnpm test src/tools/json-formatter/__tests__/utils.test.ts
```

Expected: 所有测试通过

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: implement JSON formatter utils with tests"
```

---

## Task 13: JSON Formatter - Store (TDD)

**Files:**

- Create: `src/tools/json-formatter/store.ts`
- Create: `src/tools/json-formatter/__tests__/store.test.ts`

- [ ] **Step 1: 写失败的测试**

创建 `src/tools/json-formatter/__tests__/store.test.ts`：

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import { useJsonFormatterStore } from "../store";

describe("json formatter store", () => {
  beforeEach(() => {
    useJsonFormatterStore.setState({
      input: "",
      output: "",
      error: null,
      indent: 2,
      unescape: false,
      jmesQuery: "",
      jmesResult: null,
      jmesError: null,
    });
  });

  it("sets input", () => {
    useJsonFormatterStore.getState().setInput('{"key":"value"}');
    expect(useJsonFormatterStore.getState().input).toBe('{"key":"value"}');
  });

  it("beautifies JSON", () => {
    useJsonFormatterStore.getState().setInput('{"name":"John","age":30}');
    useJsonFormatterStore.getState().beautify();
    expect(useJsonFormatterStore.getState().output).toBe(
      '{\n  "name": "John",\n  "age": 30\n}',
    );
    expect(useJsonFormatterStore.getState().error).toBeNull();
  });

  it("compresses JSON", () => {
    useJsonFormatterStore.getState().setInput('{\n  "name": "John"\n}');
    useJsonFormatterStore.getState().compress();
    expect(useJsonFormatterStore.getState().output).toBe('{"name":"John"}');
  });

  it("handles invalid JSON on beautify", () => {
    useJsonFormatterStore.getState().setInput("not json");
    useJsonFormatterStore.getState().beautify();
    expect(useJsonFormatterStore.getState().error).toBeTruthy();
  });

  it("sets indent", () => {
    useJsonFormatterStore.getState().setIndent(4);
    expect(useJsonFormatterStore.getState().indent).toBe(4);
  });

  it("toggles unescape", () => {
    expect(useJsonFormatterStore.getState().unescape).toBe(false);
    useJsonFormatterStore.getState().toggleUnescape();
    expect(useJsonFormatterStore.getState().unescape).toBe(true);
  });

  it("clears input", () => {
    useJsonFormatterStore.getState().setInput('{"key":"value"}');
    useJsonFormatterStore.getState().clearInput();
    const state = useJsonFormatterStore.getState();
    expect(state.input).toBe("");
    expect(state.output).toBe("");
    expect(state.error).toBeNull();
  });

  it("executes JMESPath query", () => {
    useJsonFormatterStore.getState().setInput('{"people":[{"name":"John"}]}');
    useJsonFormatterStore.getState().setJmesQuery("people[0].name");
    useJsonFormatterStore.getState().executeJmesQuery();
    expect(useJsonFormatterStore.getState().jmesResult).toBe('"John"');
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

```bash
pnpm test src/tools/json-formatter/__tests__/store.test.ts
```

Expected: 测试失败

- [ ] **Step 3: 实现 store**

创建 `src/tools/json-formatter/store.ts`：

```typescript
import { create } from "zustand";
import { formatJSON, compressJSON, unescapeJSON, queryJMESPath } from "./utils";

interface JsonFormatterState {
  input: string;
  output: string;
  error: string | null;
  indent: 2 | 4 | "tab";
  unescape: boolean;
  jmesQuery: string;
  jmesResult: string | null;
  jmesError: string | null;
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

export const useJsonFormatterStore = create<JsonFormatterState>((set, get) => ({
  input: "",
  output: "",
  error: null,
  indent: 2,
  unescape: false,
  jmesQuery: "",
  jmesResult: null,
  jmesError: null,

  setInput: (input) => set({ input }),

  beautify: () => {
    const { input, indent, unescape } = get();
    try {
      let processed = input;
      if (unescape) {
        processed = unescapeJSON(processed);
      }
      const result = formatJSON(processed, indent);
      set({ output: result, error: null });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  compress: () => {
    const { input, unescape } = get();
    try {
      let processed = input;
      if (unescape) {
        processed = unescapeJSON(processed);
      }
      const result = compressJSON(processed);
      set({ output: result, error: null });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  setIndent: (indent) => set({ indent }),

  toggleUnescape: () => set((state) => ({ unescape: !state.unescape })),

  setJmesQuery: (jmesQuery) => set({ jmesQuery }),

  executeJmesQuery: () => {
    const { input, jmesQuery } = get();
    if (!jmesQuery.trim()) {
      set({ jmesResult: null, jmesError: null });
      return;
    }
    try {
      const parsed = JSON.parse(input);
      const result = queryJMESPath(parsed, jmesQuery);
      set({
        jmesResult: JSON.stringify(result, null, 2),
        jmesError: null,
      });
    } catch (e) {
      set({ jmesError: (e as Error).message, jmesResult: null });
    }
  },

  clearInput: () =>
    set({
      input: "",
      output: "",
      error: null,
      jmesResult: null,
      jmesError: null,
    }),

  copyOutput: () => {
    const { output } = get();
    navigator.clipboard.writeText(output);
  },
}));
```

- [ ] **Step 4: 运行测试确认通过**

```bash
pnpm test src/tools/json-formatter/__tests__/store.test.ts
```

Expected: 所有测试通过

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: implement JSON formatter store with tests"
```

---

## Task 14: JSON Formatter - 组件

**Files:**

- Create: `src/tools/json-formatter/components/Toolbar.tsx`
- Create: `src/tools/json-formatter/components/EditorArea.tsx`
- Create: `src/tools/json-formatter/components/JmesPathSection.tsx`

- [ ] **Step 1: 创建 Toolbar.tsx**

```typescript
import { useJsonFormatterStore } from "../store";
import { Sparkles, Minimize2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Toolbar() {
  const {
    beautify,
    compress,
    indent,
    setIndent,
    unescape,
    toggleUnescape,
    clearInput,
  } = useJsonFormatterStore();

  return (
    <div className="flex shrink-0 items-center gap-2 rounded-md border border-border-alt bg-surface px-3 py-2">
      {/* Beautify */}
      <button
        onClick={beautify}
        className="flex h-7 items-center gap-1.5 rounded bg-accent px-3 text-xs font-medium text-background hover:bg-accent/90"
      >
        <Sparkles className="h-3 w-3" />
        Beautify
      </button>

      {/* Compress */}
      <button
        onClick={compress}
        className="flex h-7 items-center gap-1.5 rounded px-3 text-xs font-medium text-text-secondary hover:bg-white/5"
      >
        <Minimize2 className="h-3 w-3" />
        Compress
      </button>

      {/* Separator */}
      <div className="h-6 w-px bg-border-alt" />

      {/* Unescape toggle */}
      <label className="flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
        <span>Unescape</span>
        <button
          onClick={toggleUnescape}
          className={cn(
            "relative h-5 w-9 rounded-full transition-colors",
            unescape ? "bg-accent" : "bg-border-alt"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform",
              unescape ? "left-[18px]" : "left-0.5"
            )}
          />
        </button>
      </label>

      {/* Separator */}
      <div className="h-6 w-px bg-border-alt" />

      {/* Indent selector */}
      <div className="flex items-center gap-1 text-xs">
        {([2, 4, "tab"] as const).map((value) => (
          <button
            key={value}
            onClick={() => setIndent(value)}
            className={cn(
              "rounded px-2 py-1 text-xs",
              indent === value
                ? "bg-accent text-background"
                : "text-text-secondary hover:bg-white/5"
            )}
          >
            {value === "tab" ? "Tab" : value}
          </button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Clear */}
      <button
        onClick={clearInput}
        className="flex h-7 items-center gap-1 rounded px-2 text-xs text-text-secondary hover:bg-white/5"
      >
        <X className="h-3 w-3" />
        Clear
      </button>
    </div>
  );
}
```

- [ ] **Step 2: 创建 EditorArea.tsx**

```typescript
import { useJsonFormatterStore } from "../store";
import { Copy, X } from "lucide-react";

export function EditorArea() {
  const { input, output, error, setInput, copyOutput, clearInput } =
    useJsonFormatterStore();

  return (
    <div className="flex flex-1 gap-2 overflow-hidden">
      {/* Input panel */}
      <div className="flex flex-1 flex-col rounded-md border border-border-alt bg-surface">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-xs font-medium text-text-secondary">
            Input
          </span>
          {input && (
            <button
              onClick={clearInput}
              className="text-text-secondary hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste your JSON here..."
          className="flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground outline-none placeholder:text-text-tertiary"
          spellCheck={false}
        />
      </div>

      {/* Output panel */}
      <div className="flex flex-1 flex-col rounded-md border border-border-alt bg-surface">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-xs font-medium text-text-secondary">
            Output
          </span>
          {output && (
            <button
              onClick={copyOutput}
              className="flex items-center gap-1 text-text-secondary hover:text-foreground"
            >
              <Copy className="h-3.5 w-3.5" />
              <span className="text-xs">Copy</span>
            </button>
          )}
        </div>
        {error ? (
          <pre className="flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed text-red-400">
            {error}
          </pre>
        ) : (
          <pre className="flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed text-foreground">
            {output}
          </pre>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 创建 JmesPathSection.tsx**

```typescript
import { useJsonFormatterStore } from "../store";
import { Search, Copy } from "lucide-react";

export function JmesPathSection() {
  const {
    jmesQuery,
    setJmesQuery,
    executeJmesQuery,
    jmesResult,
    jmesError,
  } = useJsonFormatterStore();

  const handleCopyResult = () => {
    if (jmesResult) {
      navigator.clipboard.writeText(jmesResult);
    }
  };

  return (
    <div className="flex shrink-0 flex-col gap-2">
      {/* Query row */}
      <div className="flex items-center gap-2">
        <Search className="h-3.5 w-3.5 shrink-0 text-pink-500" />
        <span className="text-xs font-semibold">JMESPath</span>
        <input
          value={jmesQuery}
          onChange={(e) => setJmesQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && executeJmesQuery()}
          placeholder="e.g. people[0].name"
          className="h-8 flex-1 rounded border border-border-alt bg-surface px-3 font-mono text-xs text-foreground outline-none placeholder:text-text-tertiary"
        />
      </div>

      {/* Result panel */}
      {(jmesResult !== null || jmesError) && (
        <div className="rounded-md border border-border-alt bg-surface">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <span className="text-xs font-medium text-text-secondary">
              Result
            </span>
            {jmesResult && (
              <button
                onClick={handleCopyResult}
                className="flex items-center gap-1 text-text-secondary hover:text-foreground"
              >
                <Copy className="h-3.5 w-3.5" />
                <span className="text-xs">Copy</span>
              </button>
            )}
          </div>
          {jmesError ? (
            <pre className="p-3 font-mono text-xs leading-relaxed text-red-400">
              {jmesError}
            </pre>
          ) : (
            <pre className="p-3 font-mono text-xs leading-relaxed text-accent2">
              {jmesResult}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: create JSON formatter components (Toolbar, EditorArea, JmesPathSection)"
```

---

## Task 15: JSON Formatter - 页面组装

**Files:**

- Create: `src/tools/json-formatter/index.tsx`

- [ ] **Step 1: 创建 src/tools/json-formatter/index.tsx**

```typescript
import { Toolbar } from "./components/Toolbar";
import { EditorArea } from "./components/EditorArea";
import { JmesPathSection } from "./components/JmesPathSection";

export default function JsonFormatter() {
  return (
    <div className="flex h-full flex-col gap-3 p-2">
      <Toolbar />
      <EditorArea />
      <JmesPathSection />
    </div>
  );
}
```

- [ ] **Step 2: 验证完整应用工作**

```bash
pnpm dev
```

Expected:

- 应用启动，自动跳转到 /json-formatter
- 侧边栏显示 5 个工具
- 点击 Beautify 可以格式化 JSON
- 主题切换工作
- ⌘K 打开命令面板

Ctrl+C 停止。

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: complete JSON Formatter tool implementation"
```

---

## Task 16: 最终集成验证

**Files:**

- 无新文件

- [ ] **Step 1: 运行所有测试**

```bash
pnpm test
```

Expected: 所有测试通过

- [ ] **Step 2: 运行 lint 检查**

```bash
pnpm lint
```

Expected: 无错误

- [ ] **Step 3: 运行格式检查**

```bash
pnpm format:check
```

Expected: 无错误

- [ ] **Step 4: 构建前端**

```bash
pnpm build
```

Expected: 构建成功

- [ ] **Step 5: 视觉验证清单**

启动应用：

```bash
pnpm tauri dev
```

验证以下功能：

- [ ] 窗口尺寸为 1280x800
- [ ] 暗色主题为默认（背景 #0A0A0A）
- [ ] Header 显示 logo + "DevUtils" + 当前工具名
- [ ] Header 搜索框点击打开命令面板
- [ ] Header 主题切换按钮工作（暗/亮切换）
- [ ] Sidebar 显示 5 个工具图标和名称
- [ ] Sidebar 点击工具切换路由
- [ ] Sidebar 底部折叠按钮工作
- [ ] StatusBar 显示当前工具名 + 版本号
- [ ] ⌘K / Ctrl+K 打开命令面板
- [ ] 命令面板键盘导航（↑↓ Enter Esc）
- [ ] JSON Formatter: 输入 JSON，点击 Beautify 格式化
- [ ] JSON Formatter: 点击 Compress 压缩
- [ ] JSON Formatter: Indent 选择器工作
- [ ] JSON Formatter: Unescape 开关工作
- [ ] JSON Formatter: JMESPath 查询工作
- [ ] JSON Formatter: Copy 按钮复制到剪贴板
- [ ] 其他工具显示 "Coming soon..." 占位

- [ ] **Step 6: 最终 Commit**

```bash
git add -A
git commit -m "feat: complete UI implementation with layout, theme, and JSON Formatter"
```

---

## Self-Review

### 1. Spec Coverage

| Spec Section                        | Task              |
| ----------------------------------- | ----------------- |
| 主题系统 (暗色默认 + 亮色切换)      | Task 2, Task 5    |
| 字体 (Geist + JetBrains Mono)       | Task 1, Task 2    |
| 窗口配置 (1280x800)                 | Task 3            |
| 工具注册表 (5个工具)                | Task 4            |
| AppShell 布局                       | Task 6-9          |
| Header (logo, search, theme toggle) | Task 7            |
| Sidebar (工具列表, 折叠)            | Task 8            |
| StatusBar                           | Task 9            |
| Command Palette (⌘K)                | Task 10           |
| 路由 (React Router v7)              | Task 11           |
| JSON Formatter Utils                | Task 12           |
| JSON Formatter Store                | Task 13           |
| JSON Formatter Components           | Task 14           |
| JSON Formatter Page                 | Task 15           |
| 占位页面                            | Task 11           |
| 测试                                | Task 4, 5, 12, 13 |

### 2. Placeholder Scan

- ✅ 无 "TBD", "TODO", "implement later"
- ✅ 无 "Add appropriate error handling"
- ✅ 无 "Write tests for the above"
- ✅ 无 "Similar to Task N"
- ✅ 所有代码步骤包含完整代码

### 3. Type Consistency

- ✅ `ToolConfig` 接口在 registry.ts 定义，所有使用处一致
- ✅ `AppState` 接口在 app-store.ts 定义
- ✅ `JsonFormatterState` 接口在 store.ts 定义
- ✅ 所有函数签名在测试和实现中一致

---

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-04-04-ui-implementation.md`. Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**
