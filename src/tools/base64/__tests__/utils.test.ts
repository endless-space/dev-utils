import { describe, it, expect } from "vitest";
import {
  encodeBase64,
  decodeBase64,
  isValidBase64,
  detectBase64,
} from "../utils";

describe("encodeBase64", () => {
  it("encodes ASCII string", () => {
    expect(encodeBase64("Hello, World!")).toBe("SGVsbG8sIFdvcmxkIQ==");
  });

  it("encodes empty string", () => {
    expect(encodeBase64("")).toBe("");
  });

  it("encodes Chinese characters", () => {
    expect(encodeBase64("你好")).toBe("5L2g5aW9");
  });

  it("encodes emoji", () => {
    expect(encodeBase64("🎉")).toBe("8J+OiQ==");
  });

  it("encodes special characters (newline, tab)", () => {
    expect(encodeBase64("a\nb\tc")).toBe("YQpiCWM=");
  });
});

describe("decodeBase64", () => {
  it("decodes valid Base64", () => {
    const result = decodeBase64("aGVsbG8=");
    expect(result).toEqual({ ok: true, value: "hello" });
  });

  it("decodes empty string", () => {
    const result = decodeBase64("");
    expect(result).toEqual({ ok: true, value: "" });
  });

  it("decodes Chinese characters", () => {
    const result = decodeBase64("5L2g5aW9");
    expect(result).toEqual({ ok: true, value: "你好" });
  });

  it("returns ok:false for invalid Base64", () => {
    const result = decodeBase64("!!!invalid!!!");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeTruthy();
    }
  });

  it("decodes without padding", () => {
    const result = decodeBase64("aGVsbG8");
    expect(result).toEqual({ ok: true, value: "hello" });
  });
});

describe("isValidBase64", () => {
  it("returns true for valid Base64 with padding", () => {
    expect(isValidBase64("aGVsbG8=")).toBe(true);
  });

  it("returns true for valid Base64 without padding", () => {
    expect(isValidBase64("aGVsbG8")).toBe(true);
  });

  it("returns false for non-Base64 characters", () => {
    expect(isValidBase64("hello world!")).toBe(false);
  });

  it("returns true for empty string", () => {
    expect(isValidBase64("")).toBe(true);
  });
});

describe("detectBase64", () => {
  it('returns "decode" for valid Base64 string', () => {
    expect(detectBase64("aGVsbG8=")).toBe("decode");
  });

  it('returns "encode" for plain text', () => {
    expect(detectBase64("hello world")).toBe("encode");
  });

  it('returns "encode" for short strings', () => {
    expect(detectBase64("ab")).toBe("encode");
  });

  it('returns "encode" for text with spaces', () => {
    expect(detectBase64("the quick brown fox")).toBe("encode");
  });
});
