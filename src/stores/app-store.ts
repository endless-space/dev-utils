import { create } from "zustand";

interface AppState {
  theme: "dark" | "light";
  sidebarCollapsed: boolean;
  activeToolId: string;
  commandPaletteOpen: boolean;
  commandPaletteQuery: string;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setActiveToolId: (id: string) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setCommandPaletteQuery: (query: string) => void;
  toggleCommandPalette: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  theme: "dark",
  sidebarCollapsed: false,
  activeToolId: "json-formatter",
  commandPaletteOpen: false,
  commandPaletteQuery: "",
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
  setCommandPaletteOpen: (open) =>
    set({ commandPaletteOpen: open, commandPaletteQuery: "" }),
  setCommandPaletteQuery: (query) => set({ commandPaletteQuery: query }),
  toggleCommandPalette: () =>
    set((state) => ({
      commandPaletteOpen: !state.commandPaletteOpen,
      commandPaletteQuery: "",
    })),
}));
