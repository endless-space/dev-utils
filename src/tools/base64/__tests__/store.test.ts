import { describe, it, expect, beforeEach, vi } from "vitest";
import { useBase64Store } from "../store";

const initialState = {
  input: "",
  output: "",
  mode: "encode" as const,
  autoDetect: true,
  error: null as string | null,
};

describe("base64 store", () => {
  beforeEach(() => {
    useBase64Store.setState({ ...initialState });
  });

  it("has correct initial state", () => {
    const state = useBase64Store.getState();
    expect(state.input).toBe("");
    expect(state.output).toBe("");
    expect(state.mode).toBe("encode");
    expect(state.autoDetect).toBe(true);
    expect(state.error).toBeNull();
  });

  it("encodes input in real-time", () => {
    useBase64Store.getState().setInput("Hello, World!");
    const state = useBase64Store.getState();
    expect(state.output).toBe("SGVsbG8sIFdvcmxkIQ==");
    expect(state.error).toBeNull();
  });

  it("decodes in decode mode", () => {
    useBase64Store.getState().setMode("decode");
    useBase64Store.getState().setInput("SGVsbG8sIFdvcmxkIQ==");
    const state = useBase64Store.getState();
    expect(state.output).toBe("Hello, World!");
    expect(state.error).toBeNull();
  });

  it("shows error on invalid decode input", () => {
    useBase64Store.getState().toggleAutoDetect(); // disable auto-detect
    useBase64Store.getState().setMode("decode");
    useBase64Store.getState().setInput("!!invalid!!");
    const state = useBase64Store.getState();
    expect(state.error).toBeTruthy();
    expect(state.output).toBe("");
  });

  it("auto-detects base64 and decodes", () => {
    // autoDetect is true by default
    useBase64Store.getState().setInput("SGVsbG8sIFdvcmxkIQ==");
    const state = useBase64Store.getState();
    expect(state.output).toBe("Hello, World!");
    expect(state.mode).toBe("decode");
  });

  it("toggles autoDetect", () => {
    expect(useBase64Store.getState().autoDetect).toBe(true);
    useBase64Store.getState().toggleAutoDetect();
    expect(useBase64Store.getState().autoDetect).toBe(false);
    useBase64Store.getState().toggleAutoDetect();
    expect(useBase64Store.getState().autoDetect).toBe(true);
  });

  it("clears input, output, and error", () => {
    useBase64Store.getState().setInput("Hello, World!");
    expect(useBase64Store.getState().output).toBeTruthy();
    useBase64Store.getState().clearInput();
    const state = useBase64Store.getState();
    expect(state.input).toBe("");
    expect(state.output).toBe("");
    expect(state.error).toBeNull();
  });

  it("copies output via clipboard", () => {
    const writeText = vi.fn();
    Object.assign(navigator, {
      clipboard: { writeText },
    });

    useBase64Store.getState().setInput("Hello, World!");
    useBase64Store.getState().copyOutput();

    expect(writeText).toHaveBeenCalledWith("SGVsbG8sIFdvcmxkIQ==");
  });
});
