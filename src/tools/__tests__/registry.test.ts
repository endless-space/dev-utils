import { describe, it, expect } from "vitest";
import { tools, getToolById, getToolByPath } from "../registry";

describe("tool registry", () => {
  it("has 5 tools registered", () => {
    expect(tools).toHaveLength(5);
  });

  it("finds tool by id", () => {
    const tool = getToolById("json-formatter");
    expect(tool?.name).toBe("JSON Formatter");
  });

  it("finds tool by path", () => {
    const tool = getToolByPath("/json-formatter");
    expect(tool?.name).toBe("JSON Formatter");
  });

  it("returns undefined for unknown id", () => {
    expect(getToolById("nonexistent")).toBeUndefined();
  });

  it("returns undefined for unknown path", () => {
    expect(getToolByPath("/nonexistent")).toBeUndefined();
  });

  it("each tool has required fields", () => {
    for (const tool of tools) {
      expect(tool.id).toBeTruthy();
      expect(tool.name).toBeTruthy();
      expect(tool.icon).toBeTruthy();
      expect(tool.description).toBeTruthy();
      expect(tool.path).toMatch(/^\//);
      expect(tool.component).toBeTruthy();
    }
  });
});
