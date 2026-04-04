# Tauri v2 项目初始化实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在空目录中初始化一个基于 Tauri v2 + React 19 + TypeScript + Vite 的开发者工具桌面应用脚手架，包含完整的工程规范配置。

**Architecture:** 单体结构，前端 (src/) 和 Rust 后端 (src-tauri/) 在同一仓库。前端使用 Vite 构建，通过 @tauri-apps/api 与 Rust 通信。shadcn/ui 作为 UI 组件库，Zustand 管理状态，React Router v7 管理路由。

**Tech Stack:** Tauri v2, React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, shadcn/ui, React Router v7, Zustand, ESLint v9, Prettier, Vitest, Husky + lint-staged, pnpm

**Design Spec:** `docs/superpowers/specs/2026-04-03-tauri-project-init-design.md`

---

## File Structure

| File | Responsibility |
|------|----------------|
| `package.json` | 依赖声明、脚本命令 |
| `pnpm-lock.yaml` | 锁文件（自动生成） |
| `index.html` | Vite 入口 HTML |
| `vite.config.ts` | Vite + Tauri 构建配置 |
| `tsconfig.json` | TypeScript 配置 |
| `tsconfig.node.json` | Node 环境 TS 配置 |
| `components.json` | shadcn/ui 配置 |
| `.gitignore` | Git 忽略规则 |
| `eslint.config.js` | ESLint v9 flat config |
| `.prettierrc` | Prettier 配置 |
| `.prettierignore` | Prettier 忽略规则 |
| `.editorconfig` | 编辑器统一配置 |
| `src/main.tsx` | React 应用入口 |
| `src/App.tsx` | 根组件（含路由占位） |
| `src/styles/index.css` | Tailwind + shadcn/ui 主题变量 |
| `src/lib/utils.ts` | cn() 工具函数（shadcn 依赖） |
| `src/lib/tauri.ts` | Tauri API 统一封装 |
| `src/vite-env.d.ts` | Vite 类型声明（自动生成） |
| `src-tauri/Cargo.toml` | Rust 依赖声明 |
| `src-tauri/tauri.conf.json` | Tauri 应用配置 |
| `src-tauri/src/main.rs` | Rust 入口 |
| `src-tauri/src/lib.rs` | Rust 应用逻辑（commands, state） |
| `src-tauri/capabilities/default.json` | Tauri v2 权限配置 |

---

## Task 1: 安装 Rust 工具链

**前置条件:** 无

- [ ] **Step 1: 安装 rustup**

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
```

- [ ] **Step 2: 加载环境变量并验证**

```bash
source "$HOME/.cargo/env"
rustc --version
cargo --version
```

Expected: 输出 rustc 和 cargo 版本号（rustc >= 1.77）

- [ ] **Step 3: Commit**

无需 commit（非项目文件）。

---

## Task 2: 初始化 Vite + React + TypeScript 项目

**前置条件:** Task 1 完成（Rust 工具链就绪）

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`
- Create: `src/main.tsx`, `src/App.tsx`, `src/App.css`, `src/index.css`, `src/vite-env.d.ts`
- Create: `.gitignore`

- [ ] **Step 1: 用 pnpm 创建 Vite 项目**

```bash
cd /Users/dev/Workspace/dev-utils
pnpm create vite . --template react-ts
```

如果目录非空提示确认，输入 `y`。

- [ ] **Step 2: 安装前端依赖**

```bash
pnpm install
```

Expected: `pnpm-lock.yaml` 生成，`node_modules/` 创建

- [ ] **Step 3: 验证 Vite 开发服务器**

```bash
pnpm dev
```

Expected: 终端输出 `Local: http://localhost:5173/`，浏览器打开可见 Vite + React 默认页面。Ctrl+C 停止。

- [ ] **Step 4: Commit**

```bash
git init
git add -A
git commit -m "chore: init Vite + React + TypeScript project"
```

---

## Task 3: 初始化 Tauri v2 后端

**前置条件:** Task 2 完成

**Files:**
- Create: `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/src/main.rs`, `src-tauri/src/lib.rs`
- Create: `src-tauri/capabilities/default.json`, `src-tauri/icons/*`

- [ ] **Step 1: 安装 Tauri CLI 和 API 依赖**

```bash
pnpm add -D @tauri-apps/cli@^2
pnpm add @tauri-apps/api@^2
```

- [ ] **Step 2: 初始化 Tauri 后端（非交互模式）**

```bash
pnpm tauri init \
  --app-name "dev-utils" \
  --window-title "Dev Utils" \
  --frontend-dist "../dist" \
  --dev-url "http://localhost:5173" \
  --before-dev-command "pnpm dev" \
  --before-build-command "pnpm build" \
  --ci
```

- [ ] **Step 3: 验证 Tauri 配置生成**

```bash
ls -la src-tauri/
cat src-tauri/tauri.conf.json
```

Expected: 看到 `src-tauri/` 目录，`tauri.conf.json` 包含 identifier、app name 等配置

- [ ] **Step 4: 添加 Rust 依赖**

修改 `src-tauri/Cargo.toml`，在 `[dependencies]` 下添加：

```toml
serde = { version = "1", features = ["derive"] }
serde_json = "1"
thiserror = "2"
```

- [ ] **Step 5: 配置 Tauri v2 权限**

编辑 `src-tauri/capabilities/default.json`，内容为：

```json
{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "Default capabilities for the main window",
  "windows": ["main"],
  "permissions": [
    "core:default"
  ]
}
```

- [ ] **Step 6: 验证 Rust 编译**

```bash
cd src-tauri && cargo check && cd ..
```

Expected: `Finished` 无报错

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: init Tauri v2 backend with serde and thiserror"
```

---

## Task 4: 配置 Vite for Tauri

**前置条件:** Task 3 完成

**Files:**
- Modify: `vite.config.ts`

- [ ] **Step 1: 替换 vite.config.ts 为 Tauri 专用配置**

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
  envPrefix: ["VITE_", "TAURI_ENV_*"],
  build: {
    target:
      process.env.TAURI_ENV_PLATFORM === "windows"
        ? "chrome105"
        : "safari13",
    minify: !process.env.TAURI_ENV_DEBUG ? "esbuild" : false,
    sourcemap: !!process.env.TAURI_ENV_DEBUG,
  },
});
```

- [ ] **Step 2: 添加 pnpm tauri 脚本到 package.json**

在 `package.json` 的 `scripts` 中添加：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "tauri": "tauri"
  }
}
```

- [ ] **Step 3: 验证 Vite 配置正确加载**

```bash
pnpm dev
```

Expected: 正常启动，无配置错误。Ctrl+C 停止。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: configure Vite for Tauri with path alias and build targets"
```

---

## Task 5: 配置 TypeScript 路径别名

**前置条件:** Task 4 完成

**Files:**
- Modify: `tsconfig.json`
- Modify: `tsconfig.node.json`

- [ ] **Step 1: 更新 tsconfig.json 添加路径别名**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

- [ ] **Step 2: 更新 tsconfig.node.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 3: 验证 TS 配置**

```bash
pnpm tsc --noEmit
```

Expected: 无错误输出

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: configure TypeScript strict mode and path aliases"
```

---

## Task 6: 集成 Tailwind CSS v4

**前置条件:** Task 5 完成

**Files:**
- Create: `src/styles/index.css`
- Modify: `src/main.tsx`

- [ ] **Step 1: 安装 Tailwind CSS v4 及 Vite 插件**

```bash
pnpm add -D tailwindcss @tailwindcss/vite
```

- [ ] **Step 2: 注册 Tailwind Vite 插件**

在 `vite.config.ts` 的 `plugins` 数组中添加 tailwindcss 插件：

```typescript
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // ... 其余配置不变
});
```

- [ ] **Step 3: 创建 Tailwind 入口 CSS**

创建 `src/styles/index.css`：

```css
@import "tailwindcss";
```

- [ ] **Step 4: 更新 main.tsx 引用新 CSS**

替换 `src/main.tsx`：

```typescript
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/styles/index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 5: 删除 Vite 默认样式文件**

```bash
rm -f src/App.css src/index.css
```

- [ ] **Step 6: 清理 App.tsx 中的默认内容**

替换 `src/App.tsx`：

```typescript
function App() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <h1 className="text-2xl font-bold">Dev Utils</h1>
    </div>
  );
}

export default App;
```

- [ ] **Step 7: 验证 Tailwind 生效**

```bash
pnpm dev
```

Expected: 页面居中显示 "Dev Utils" 文字，Tailwind 样式生效。Ctrl+C 停止。

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: integrate Tailwind CSS v4 with Vite plugin"
```

---

## Task 7: 集成 shadcn/ui

**前置条件:** Task 6 完成

**Files:**
- Create: `components.json`
- Create: `src/lib/utils.ts`
- Modify: `src/styles/index.css`（shadcn init 会自动添加主题变量）

- [ ] **Step 1: 安装 shadcn/ui 依赖**

```bash
pnpm add class-variance-authority clsx tailwind-merge lucide-react
```

- [ ] **Step 2: 创建 components.json**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/index.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

- [ ] **Step 3: 创建 src/lib/utils.ts**

```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 4: 更新 src/styles/index.css 添加 shadcn/ui 主题变量**

替换 `src/styles/index.css`：

```css
@import "tailwindcss";

@theme inline {
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.145 0 0);
  --color-card: oklch(1 0 0);
  --color-card-foreground: oklch(0.145 0 0);
  --color-popover: oklch(1 0 0);
  --color-popover-foreground: oklch(0.145 0 0);
  --color-primary: oklch(0.205 0 0);
  --color-primary-foreground: oklch(0.985 0 0);
  --color-secondary: oklch(0.97 0 0);
  --color-secondary-foreground: oklch(0.205 0 0);
  --color-muted: oklch(0.97 0 0);
  --color-muted-foreground: oklch(0.556 0 0);
  --color-accent: oklch(0.97 0 0);
  --color-accent-foreground: oklch(0.205 0 0);
  --color-destructive: oklch(0.577 0.245 27.325);
  --color-destructive-foreground: oklch(0.577 0.245 27.325);
  --color-border: oklch(0.922 0 0);
  --color-input: oklch(0.922 0 0);
  --color-ring: oklch(0.708 0 0);
  --color-chart-1: oklch(0.646 0.222 41.116);
  --color-chart-2: oklch(0.6 0.118 184.714);
  --color-chart-3: oklch(0.398 0.07 227.392);
  --color-chart-4: oklch(0.828 0.189 84.429);
  --color-chart-5: oklch(0.769 0.188 70.08);
  --color-sidebar: oklch(0.985 0 0);
  --color-sidebar-foreground: oklch(0.145 0 0);
  --color-sidebar-primary: oklch(0.205 0 0);
  --color-sidebar-primary-foreground: oklch(0.985 0 0);
  --color-sidebar-accent: oklch(0.97 0 0);
  --color-sidebar-accent-foreground: oklch(0.205 0 0);
  --color-sidebar-border: oklch(0.922 0 0);
  --color-sidebar-ring: oklch(0.708 0 0);
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

- [ ] **Step 5: 创建必要目录**

```bash
mkdir -p src/components/ui src/hooks src/types
```

- [ ] **Step 6: 验证 shadcn/ui 集成**

```bash
pnpm dlx shadcn@latest add button
```

Expected: 成功安装 Button 组件到 `src/components/ui/button.tsx`

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: integrate shadcn/ui with theme variables and utils"
```

---

## Task 8: 安装路由和状态管理

**前置条件:** Task 7 完成

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: 安装 React Router v7 和 Zustand**

```bash
pnpm add react-router zustand
```

- [ ] **Step 2: 创建 src/lib/tauri.ts**

```typescript
import { invoke } from "@tauri-apps/api/core";

export async function greet(name: string): Promise<string> {
  return invoke<string>("greet", { name });
}
```

- [ ] **Step 3: 更新 src/App.tsx 添加路由占位**

```typescript
import { BrowserRouter, Routes, Route } from "react-router";

function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">Dev Utils</h1>
        <p className="text-muted-foreground">Tauri v2 + React + TypeScript</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

- [ ] **Step 4: 配置 Rust 侧 greet command**

替换 `src-tauri/src/lib.rs`：

```rust
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

确认 `src-tauri/src/main.rs` 内容为：

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    dev_utils_lib::run();
}
```

注意：`main.rs` 中的库名与 `Cargo.toml` 中 `[lib]` 的 name 一致，通常是项目名（下划线形式）。

- [ ] **Step 5: 验证前端构建**

```bash
pnpm build
```

Expected: 构建成功，`dist/` 目录生成

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: add React Router v7, Zustand, and Tauri greet command"
```

---

## Task 9: 配置 ESLint v9

**前置条件:** Task 8 完成

**Files:**
- Create: `eslint.config.js`

- [ ] **Step 1: 安装 ESLint v9 及相关插件**

```bash
pnpm add -D eslint @eslint/js typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh eslint-plugin-tauri
```

- [ ] **Step 2: 创建 eslint.config.js**

```javascript
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tauri from "eslint-plugin-tauri";

export default tseslint.config(
  { ignores: ["dist", "src-tauri"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },
);
```

- [ ] **Step 3: 添加 lint 脚本到 package.json**

在 `package.json` 的 `scripts` 中添加：

```json
{
  "scripts": {
    "lint": "eslint ."
  }
}
```

- [ ] **Step 4: 验证 ESLint**

```bash
pnpm lint
```

Expected: 无错误（可能有少量 warning，可接受）

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: configure ESLint v9 with TypeScript and React rules"
```

---

## Task 10: 配置 Prettier

**前置条件:** Task 9 完成

**Files:**
- Create: `.prettierrc`
- Create: `.prettierignore`

- [ ] **Step 1: 安装 Prettier 及 ESLint 集成**

```bash
pnpm add -D prettier eslint-config-prettier
```

- [ ] **Step 2: 创建 .prettierrc**

```json
{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 80
}
```

- [ ] **Step 3: 创建 .prettierignore**

```
dist
node_modules
src-tauri/target
pnpm-lock.yaml
```

- [ ] **Step 4: 在 eslint.config.js 中集成 Prettier**

在 `eslint.config.js` 末尾的 `tseslint.config()` 参数数组中追加：

```javascript
import prettierConfig from "eslint-config-prettier";

export default tseslint.config(
  // ... 已有配置
  prettierConfig,
);
```

- [ ] **Step 5: 添加 format 脚本到 package.json**

```json
{
  "scripts": {
    "format": "prettier --write \"src/**/*.{ts,tsx,css,json}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,css,json}\""
  }
}
```

- [ ] **Step 6: 运行格式化**

```bash
pnpm format
```

Expected: 所有文件格式化完成

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: configure Prettier and integrate with ESLint"
```

---

## Task 11: 配置 .editorconfig

**前置条件:** 无特殊依赖

**Files:**
- Create: `.editorconfig`

- [ ] **Step 1: 创建 .editorconfig**

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
indent_size = 2
indent_style = space
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

- [ ] **Step 2: Commit**

```bash
git add .editorconfig
git commit -m "chore: add .editorconfig for consistent editor settings"
```

---

## Task 12: 配置 Husky + lint-staged

**前置条件:** Task 10 完成（ESLint + Prettier 配置就绪）

**Files:**
- Create: `.husky/pre-commit`
- Modify: `package.json`

- [ ] **Step 1: 安装 Husky 和 lint-staged**

```bash
pnpm add -D husky lint-staged
```

- [ ] **Step 2: 初始化 Husky**

```bash
pnpm exec husky init
```

- [ ] **Step 3: 替换 .husky/pre-commit 内容**

```bash
echo "pnpm exec lint-staged" > .husky/pre-commit
```

- [ ] **Step 4: 在 package.json 中添加 lint-staged 配置**

在 `package.json` 中添加：

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{css,json,md}": ["prettier --write"]
  }
}
```

- [ ] **Step 5: 添加 prepare 脚本到 package.json**

```json
{
  "scripts": {
    "prepare": "husky"
  }
}
```

- [ ] **Step 6: 验证 Husky hook**

```bash
git add -A
git commit -m "test: verify husky pre-commit hook"
```

Expected: 提交时自动运行 lint-staged，无报错

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: configure Husky + lint-staged for pre-commit hooks"
```

---

## Task 13: 配置 Vitest + React Testing Library

**前置条件:** Task 12 完成

**Files:**
- Create: `vitest.config.ts`（或在 vite.config.ts 中配置）
- Create: `src/lib/__tests__/utils.test.ts`

- [ ] **Step 1: 安装 Vitest 和 React Testing Library**

```bash
pnpm add -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

- [ ] **Step 2: 在 vite.config.ts 中添加 Vitest 配置**

在 `vite.config.ts` 中添加 test 配置块：

```typescript
/// <reference types="vitest" />
import { defineConfig } from "vite";
// ... 已有 imports

export default defineConfig({
  // ... 已有配置
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: [],
    css: true,
  },
});
```

- [ ] **Step 3: 添加 test 脚本到 package.json**

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 4: 创建示例测试**

创建 `src/lib/__tests__/utils.test.ts`：

```typescript
import { describe, it, expect } from "vitest";
import { cn } from "../utils";

describe("cn", () => {
  it("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("handles conditional classes", () => {
    expect(cn("foo", false && "bar", "baz")).toBe("foo baz");
  });

  it("deduplicates tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
});
```

- [ ] **Step 5: 运行测试**

```bash
pnpm test
```

Expected: 3 个测试全部通过

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: configure Vitest + React Testing Library with sample tests"
```

---

## Task 14: 清理和最终验证

**前置条件:** Task 13 完成

**Files:**
- Modify: `src-tauri/tauri.conf.json`（确认 identifier）
- Delete: `src/App.css`（如仍存在）

- [ ] **Step 1: 确认 tauri.conf.json 中的 identifier**

检查 `src-tauri/tauri.conf.json`，确保 `identifier` 为 `"com.dev-utils.app"` 或你期望的值。

- [ ] **Step 2: 清理残留的 Vite 默认文件**

```bash
rm -f src/App.css src/index.css
```

- [ ] **Step 3: 运行完整 lint 检查**

```bash
pnpm lint
pnpm format:check
pnpm test
```

Expected: 全部通过

- [ ] **Step 4: 验证 Tauri 构建（需要 Rust 工具链）**

```bash
pnpm tauri build
```

Expected: 构建成功，生成桌面应用二进制文件（首次编译 Rust 依赖较慢，约 5-10 分钟）

- [ ] **Step 5: 最终 Commit**

```bash
git add -A
git commit -m "chore: cleanup and final project verification"
```
