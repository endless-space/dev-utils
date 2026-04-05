import { create } from "zustand";
import { encodeBase64, decodeBase64, detectBase64 } from "./utils";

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

function convert(input: string, mode: "encode" | "decode") {
  if (mode === "encode") {
    const output = encodeBase64(input);
    return { output, error: null };
  }
  const result = decodeBase64(input);
  if (result.ok) {
    return { output: result.value, error: null };
  }
  return { output: "", error: result.error };
}

export const useBase64Store = create<Base64State>((set, get) => ({
  input: "",
  output: "",
  mode: "encode",
  autoDetect: true,
  error: null,

  setInput: (input) => {
    const { autoDetect } = get();
    let mode = get().mode;
    if (autoDetect) {
      mode = detectBase64(input);
    }
    const { output, error } = convert(input, mode);
    set({ input, output, error, mode: autoDetect ? mode : mode });
  },

  setMode: (mode) => {
    const { input } = get();
    const { output, error } = convert(input, mode);
    set({ mode, output, error });
  },

  toggleAutoDetect: () => set((state) => ({ autoDetect: !state.autoDetect })),

  clearInput: () =>
    set({
      input: "",
      output: "",
      error: null,
    }),

  copyOutput: () => {
    const { output } = get();
    navigator.clipboard.writeText(output);
  },
}));
