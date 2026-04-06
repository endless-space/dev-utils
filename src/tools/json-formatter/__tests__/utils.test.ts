import { describe, it, expect } from "vitest";
import {
  formatJSON,
  compressJSON,
  validateJSON,
  unescapeJSON,
  queryJMESPath,
} from "../utils";

describe("formatJSON", () => {
  it("formats JSON with 2-space indent", () => {
    const input = '{"name":"John","age":30}';
    const result = formatJSON(input, 2);
    expect(result).toBe('{\n  "name": "John",\n  "age": 30\n}');
  });

  it("formats JSON with 4-space indent", () => {
    const input = '{"name":"John"}';
    const result = formatJSON(input, 4);
    expect(result).toBe('{\n    "name": "John"\n}');
  });

  it("formats JSON with tab indent", () => {
    const input = '{"name":"John"}';
    const result = formatJSON(input, "tab");
    expect(result).toBe('{\n\t"name": "John"\n}');
  });

  it("throws on invalid JSON", () => {
    expect(() => formatJSON("not json", 2)).toThrow();
  });
});

describe("compressJSON", () => {
  it("compresses formatted JSON", () => {
    const input = '{\n  "name": "John",\n  "age": 30\n}';
    const result = compressJSON(input);
    expect(result).toBe('{"name":"John","age":30}');
  });
});

describe("validateJSON", () => {
  it("returns null for valid JSON", () => {
    expect(validateJSON('{"key":"value"}')).toBeNull();
  });

  it("returns error message for invalid JSON", () => {
    const error = validateJSON("not json");
    expect(error).toBeTruthy();
  });
});

describe("unescapeJSON", () => {
  it("unescapes a JSON-escaped string", () => {
    const input = '"hello\\nworld"';
    const result = unescapeJSON(input);
    expect(result).toBe("hello\nworld");
  });

  it("returns original string if not a JSON string", () => {
    const input = '{"key":"value"}';
    const result = unescapeJSON(input);
    expect(result).toBe(input);
  });
});

describe("queryJMESPath", () => {
  it("queries a simple field", () => {
    const data = { name: "John", age: 30 };
    expect(queryJMESPath(data, "name")).toBe("John");
  });

  it("queries nested field", () => {
    const data = { people: [{ name: "John" }] };
    expect(queryJMESPath(data, "people[0].name")).toBe("John");
  });
});
