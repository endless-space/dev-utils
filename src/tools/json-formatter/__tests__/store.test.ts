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
