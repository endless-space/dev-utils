# Tauri v2 项目初始化设计

## 概述

初始化一个基于 Tauri v2 的开发者工具桌面应用项目，专注技术栈选型、工程规范、项目脚手架搭建。不包含业务代码。

目标平台：macOS + Windows + Linux

## 技术栈

### 前端核心

| 类别 | 选型 | 版本 |
|------|------|------|
| 桌面框架 | Tauri | v2 |
| 前端框架 | React | 19 |
| 语言 | TypeScript | ~5.7 (strict mode) |
| 构建工具 | Vite | 6.x |
| 样式 | Tailwind CSS | v4 |
| UI 库 | shadcn/ui | radix-nova 风格 |
| 路由 | React Router | v7 |
| 状态管理 | Zustand | latest |
| 图标 | lucide-react | latest |

### Rust 后端

| 类别 | 选型 |
|------|------|
| 序列化 | serde + serde_json |
| 错误处理 | thiserror |

### shadcn/ui 集成

- 初始化：`npx shadcn@latest init -t vite`
- `rsc: false`（桌面应用无 React Server Components）
- 图标库：lucide-react
- 新增依赖：class-variance-authority, clsx, tailwind-merge
- Radix UI 组件随 shadcn 组件按需安装

### 工程规范

| 类别 | 选型 |
|------|------|
| Lint | ESLint v9 (flat config) |
| Format | Prettier |
| Test | Vitest + React Testing Library |
| Git Hooks | Husky + lint-staged |
| Editor | .editorconfig |
| 包管理 | pnpm |

## 项目结构

```
dev-utils/
├── src/                          # 前端源码
│   ├── App.tsx                   # 根组件
│   ├── main.tsx                  # 入口
│   ├── styles/
│   │   └── index.css             # Tailwind 入口 + shadcn/ui 主题变量
│   ├── components/
│   │   └── ui/                   # shadcn/ui 组件（自动生成）
│   ├── hooks/                    # 自定义 hooks
│   ├── lib/
│   │   ├── utils.ts              # cn() 等 shadcn 工具函数
│   │   └── tauri.ts              # Tauri API 封装
│   └── types/                    # TypeScript 类型定义
├── src-tauri/                    # Rust 后端
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   ├── capabilities/
│   │   └── default.json          # 权限配置（最小权限）
│   ├── icons/                    # 应用图标
│   └── src/
│       ├── main.rs               # 入口
│       └── lib.rs                # 应用逻辑（commands, state）
├── index.html
├── components.json               # shadcn/ui 配置
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── package.json
├── pnpm-lock.yaml
├── .gitignore
├── .prettierrc
├── .prettierignore
├── .editorconfig
├── eslint.config.js
└── README.md
```

## 关键设计决策

### Rust 逻辑放在 lib.rs

Tauri v2 推荐模式。`main.rs` 仅作为入口调用 `lib.rs` 中的 `run()` 函数，便于测试和未来移动端复用。

### Tauri v2 权限模型

使用 `capabilities/default.json` 做细粒度权限控制，默认最小权限原则。

### 前端 Tauri API 封装

`src/lib/tauri.ts` 统一封装 `@tauri-apps/api` 调用，前端组件不直接依赖 Tauri API，便于维护和测试。

### Vite 配置

- 固定端口 5173
- 排除 `src-tauri/` 文件监听
- 按平台设置构建 target（Windows: chrome105, macOS/Linux: safari13）
- 环境变量前缀：`VITE_` + `TAURI_ENV_*`

### 状态管理 - Zustand

- 极简 API，零 boilerplate
- 天然契合 Tauri 的 Rust↔JS 通信模式
- 支持中间件（persist, devtools）按需启用
- 不需要 Provider 包裹

## 不包含

- 业务代码
- 具体功能实现
- CI/CD 配置
