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
