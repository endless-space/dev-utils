import jmespath from "jmespath";

export function formatJSON(input: string, indent: number | "tab"): string {
  const parsed = JSON.parse(input);
  const indentStr = indent === "tab" ? "\t" : indent;
  return JSON.stringify(parsed, null, indentStr);
}

export function compressJSON(input: string): string {
  const parsed = JSON.parse(input);
  return JSON.stringify(parsed);
}

export function validateJSON(input: string): string | null {
  try {
    JSON.parse(input);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

export function unescapeJSON(input: string): string {
  try {
    const parsed = JSON.parse(input);
    if (typeof parsed === "string") {
      return parsed;
    }
    return input;
  } catch {
    return input
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\")
      .replace(/\\n/g, "\n")
      .replace(/\\t/g, "\t");
  }
}

export function queryJMESPath(data: unknown, query: string): unknown {
  return jmespath.search(data, query);
}
