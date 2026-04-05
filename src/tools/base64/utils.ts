export type DecodeResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

/**
 * Unicode-safe Base64 encoding using TextEncoder.
 */
export function encodeBase64(input: string): string {
  if (input === "") return "";
  const bytes = new TextEncoder().encode(input);
  const binString = Array.from(bytes, (byte) =>
    String.fromCodePoint(byte),
  ).join("");
  return btoa(binString);
}

/**
 * Safe Base64 decode returning a Result type.
 */
export function decodeBase64(input: string): DecodeResult {
  const trimmed = input.trim();
  if (trimmed === "") return { ok: true, value: "" };

  try {
    // Add padding if missing
    const padded = trimmed.endsWith("=")
      ? trimmed
      : trimmed + "=".repeat((4 - (trimmed.length % 4)) % 4);
    const binString = atob(padded);
    const bytes = Uint8Array.from(binString, (char) => char.codePointAt(0)!);
    const value = new TextDecoder().decode(bytes);
    return { ok: true, value };
  } catch {
    return { ok: false, error: "Invalid Base64 input" };
  }
}

/**
 * Regex check for valid Base64 charset.
 */
export function isValidBase64(input: string): boolean {
  if (input === "") return true;
  return /^[A-Za-z0-9+/]*={0,2}$/.test(input);
}

/**
 * Heuristic detection: if input looks like valid Base64 and meets
 * length criteria, return "decode", otherwise "encode".
 */
export function detectBase64(input: string): "encode" | "decode" {
  if (input.length > 4 && input.length % 4 === 0 && isValidBase64(input)) {
    return "decode";
  }
  return "encode";
}
