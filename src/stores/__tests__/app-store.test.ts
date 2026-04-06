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
