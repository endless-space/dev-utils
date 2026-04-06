import { lazy, type LazyExoticComponent, type ComponentType } from "react";
import {
  Braces,
  FileCode,
  Hash,
  Kanban,
  Link,
  MessageSquare,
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
    name: "Base64",
    icon: FileCode,
    description: "Encode and decode Base64 strings",
    path: "/base64",
    component: lazy(() => import("@/tools/base64")),
  },
  {
    id: "kanban",
    name: "Kanban Board",
    icon: Kanban,
    description: "Task board with drag & drop",
    path: "/kanban",
    component: lazy(() => import("@/tools/kanban")),
  },
  {
    id: "ai-chat",
    name: "AI Chat",
    icon: MessageSquare,
    description: "Chat with AI assistant",
    path: "/ai-chat",
    component: lazy(() => import("@/tools/ai-chat")),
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
