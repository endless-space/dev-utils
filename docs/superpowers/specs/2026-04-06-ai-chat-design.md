# AI Chat 对话工具设计

## 概述

为 dev-utils 添加 AI Chat 对话工具。**纯前端方案**，使用 OpenAI chat completions API 兼容接口，支持流式输出（SSE）。对话历史通过 Zustand persist 中间件持久化到 localStorage。

支持 Markdown 渲染 + 代码语法高亮，多轮上下文对话，Session 管理和灵活的 API 配置。

### 设计原则

- **纯前端**：所有 API 调用直接从浏览器 `fetch` 到用户配置的 Base URL，零 Rust 改动
- **OpenAI 兼容**：支持所有提供 OpenAI API 兼容接口的服务（OpenRouter、Groq、Together AI、Ollama 等）
- **开发者体验优先**：Markdown + 代码高亮、流式输出、快捷键操作

## 数据结构

### TypeScript 类型

```typescript
interface Message {
  id: string; // crypto.randomUUID()
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number; // Date.now()
}

interface Session {
  id: string; // crypto.randomUUID()
  title: string; // 首条用户消息前 30 字符
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

interface ApiConfig {
  baseUrl: string; // e.g. "https://api.openai.com/v1"
  apiKey: string;
  model: string; // e.g. "gpt-4o-mini"
  temperature: number; // 0-2, default 0.7
  maxTokens: number; // default 2048
  systemPrompt: string; // default ""
}
```

## 目录结构

```
src/tools/ai-chat/
├── index.tsx                    # 默认导出，主布局
├── store.ts                     # Zustand store (persist)
├── utils.ts                     # API 调用、SSE streaming 解析
├── types.ts                     # 类型定义
├── components/
│   ├── ChatArea.tsx             # 消息列表 + 输入框
│   ├── MessageBubble.tsx        # 单条消息（Markdown 渲染）
│   ├── SessionSidebar.tsx       # Session 列表 + 新建/删除
│   ├── ApiSettings.tsx          # API 配置面板（Modal）
│   └── CodeBlock.tsx            # 代码块 + 语法高亮 + 复制
└── __tests__/
    ├── store.test.ts
    └── utils.test.ts
```

## Store 设计

```typescript
interface AiChatStore {
  // State
  sessions: Session[];
  activeSessionId: string | null;
  apiConfig: ApiConfig;
  isStreaming: boolean;

  // Session actions
  createSession: () => string;
  deleteSession: (id: string) => void;
  setActiveSession: (id: string) => void;

  // Message actions
  sendMessage: (content: string) => Promise<void>;
  stopStreaming: () => void;

  // Config actions
  updateApiConfig: (config: Partial<ApiConfig>) => void;
}
```

使用 `persist` 中间件，localStorage key: `dev-utils-ai-chat`，持久化 `sessions` 和 `apiConfig`。

Store 内部持有 `AbortController` 实例用于中断 streaming。

### Store 行为细节

- `createSession()` — 生成新 Session，追加到 sessions 头部，设为 active
- `deleteSession(id)` — 删除指定 session；若删除的是 active session，切换到第一个或 null
- `sendMessage(content)` — 追加 user message → 创建空 assistant message → 调用 `streamChatCompletion` → 流式更新 assistant content → 完成后 `isStreaming = false`
- `stopStreaming()` — 调用 `abortController.abort()`，保留已接收的部分内容
- Session 标题：首次 user message 发送时，取 content 前 30 字符作为 title
- 请求 messages：从 session 过滤 `role === "user" | "assistant"` 的消息，若 `systemPrompt` 非空则在头部插入 system message

## API 调用与 Streaming

### SSE Streaming 流程

1. 用户输入 → `sendMessage(content)`
2. 创建 user Message，追加到 session.messages
3. 创建空 assistant Message（content=""），追加到 session
4. `isStreaming = true`
5. `fetch POST {baseUrl}/chat/completions`
   - Headers: `Authorization: Bearer {apiKey}`, `Content-Type: application/json`
   - Body: `{ model, temperature, max_tokens, stream: true, messages: [...] }`
6. 读取 SSE stream（ReadableStream），逐 chunk 解析 `data: {...}` 行
7. 提取 `choices[0].delta.content`，实时追加到 assistant message
8. 收到 `data: [DONE]` 或连接关闭 → `isStreaming = false`

### SSE 解析要点

- 使用 `TextDecoder` 解码 chunk
- 按行分割，保留未完成的行到 buffer
- 跳过空行和 `data: [DONE]`
- 解析 `data: ` 前缀后的 JSON

### 错误处理

- **网络错误**：assistant message 显示红色错误提示 + 原因
- **API 错误（401/429/500）**：解析 `error.message` 展示
- **API 未配置**：点击发送时弹出 ApiSettings modal
- **CORS 错误**：捕获并提示"请检查 API 服务是否允许浏览器跨域访问"
- **Abort**：正常中断，保留已接收内容，不报错

## UI 布局

```
┌─────────────────────────────────────────────────┐
│ Header (48px, 全局)                              │
├──────────┬──────────────────────────────────────┤
│ Session  │ ChatArea                              │
│ Sidebar  │ ┌──────────────────────────────────┐ │
│ (220px)  │ │ MessageBubble (assistant)        │ │
│          │ │ MessageBubble (user)             │ │
│ [+ New]  │ │ MessageBubble (assistant,        │ │
│          │ │   streaming...)                  │ │
│ Session1 │ │                                  │ │
│ Session2 │ ├──────────────────────────────────┤ │
│ Session3 │ │ [⚙ API Settings]  [Model: xxx]  │ │
│          │ │ ┌──────────────────┐ [Send/Stop] │ │
│          │ │ │ Input textarea   │             │ │
│          │ │ └──────────────────┘             │ │
│          │ └──────────────────────────────────┘ │
├──────────┴──────────────────────────────────────┤
│ StatusBar (36px, 全局)                           │
└─────────────────────────────────────────────────┘
```

### 组件职责

| 组件               | 职责                                                                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SessionSidebar** | Session 列表，按 `updatedAt` 降序。支持新建（`+ New` 按钮）、删除（右键/删除按钮，带确认）、切换 active。自动取首条用户消息前 30 字符作为标题                                |
| **ChatArea**       | 右侧主区域。上方可滚动消息列表，底部固定输入区。新消息自动滚动到底部。空状态显示欢迎提示                                                                                     |
| **MessageBubble**  | 用户消息右对齐，AI 消息左对齐。AI 消息使用 react-markdown 渲染。流式输出时显示光标闪烁动画                                                                                   |
| **CodeBlock**      | Markdown 中的代码块独立组件，带语言标签 + 复制按钮。使用 react-syntax-highlighter 高亮                                                                                       |
| **ApiSettings**    | Modal 弹窗，由齿轮图标触发。表单字段：Base URL、API Key（password + 显示/隐藏切换）、Model、Temperature（slider 0-2）、Max Tokens（number input）、System Prompt（textarea） |

### 输入区

底部固定。auto-resize textarea（Shift+Enter 换行，Enter 发送）。Send 按钮（流式时变为 Stop 按钮）。Model 名称标签（点击打开 ApiSettings）。

### 空状态

无 active session 时，ChatArea 居中显示图标 + "Start a new conversation" + New Chat 按钮。

## 依赖

| 包                         | 用途                       |
| -------------------------- | -------------------------- |
| `react-markdown`           | Markdown 渲染              |
| `remark-gfm`               | GFM 支持（表格、删除线等） |
| `react-syntax-highlighter` | 代码块语法高亮             |

无需额外 Tauri 依赖。

## 测试计划

### Store 测试

| 测试用例                   | 验证内容                                                     |
| -------------------------- | ------------------------------------------------------------ |
| `createSession`            | 创建新 session，自动设为 active，sessions 数组长度 +1        |
| `deleteSession`            | 删除指定 session，若是 active 则切换到第一个或 null          |
| `setActiveSession`         | 切换 activeSessionId                                         |
| `updateApiConfig`          | 部分更新配置字段，不影响其他字段                             |
| `sendMessage` (mock fetch) | 追加 user + assistant message，assistant content 非空        |
| `stopStreaming`            | 调用后 isStreaming = false，assistant message 保留已接收内容 |
| 持久化                     | setState 后 localStorage 中 `dev-utils-ai-chat` 包含正确数据 |

### Utils 测试

| 测试用例       | 验证内容                                                      |
| -------------- | ------------------------------------------------------------- |
| 正常 streaming | mock SSE 响应，验证 onChunk 被依次调用，最终 content 完整     |
| API 错误       | mock 401/429 响应，验证抛出正确错误信息                       |
| 网络错误       | mock fetch reject，验证错误捕获                               |
| `data: [DONE]` | stream 正常结束，不触发额外 onChunk                           |
| 不完整行缓冲   | 跨 chunk 的 SSE 行能正确拼接解析                              |
| AbortSignal    | 调用 abort 后 fetch 中断，不抛出未捕获异常                    |
| system prompt  | config 有 systemPrompt 时，请求 messages 头部包含 system role |

## 验证步骤

```bash
pnpm build          # 类型检查 + 构建通过
pnpm lint           # ESLint 无报错
pnpm test           # 全部测试通过
pnpm tauri dev      # 手动验证：
                     # - 新建 session，发送消息，AI 回复流式显示
                     # - Markdown + 代码块正确渲染
                     # - 切换 session，消息历史正确
                     # - 删除 session，确认弹窗
                     # - API 配置保存，重启后保留
                     # - Stop 按钮中断 streaming
                     # - 未配置 API 时友好提示
```

## 未来考虑（v2）

- Tauri HTTP proxy 解决 CORS 问题
- SQLite 持久化替代 localStorage（支持大体积对话）
- 多 Provider profile 切换
- 对话导出（Markdown / JSON）
- Token 计数显示
