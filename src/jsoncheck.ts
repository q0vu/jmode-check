export type JsonCheckError = {
  byte: number;
  line: number;
  column: number;
  message: string;
};

function locate(message: string): number {
  const match = /position (\d+)/.exec(message);
  return match ? Number(match[1]) : 0;
}

export function firstJsonError(text: string): JsonCheckError | null {
  try {
    JSON.parse(text);
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const index = locate(message);
    const prefix = text.slice(0, index);
    let line = 1;
    let column = 1;
    for (const ch of prefix) {
      if (ch === "\n") {
        line += 1;
        column = 1;
      } else {
        column += 1;
      }
    }
    return {
      byte: Buffer.byteLength(prefix, "utf8"),
      line,
      column,
      message: message.replace(/ in JSON at position.*$/, ""),
    };
  }
}

export function escapeRawNewlines(text: string): { text: string; changed: number } {
  let out = "";
  let inString = false;
  let escaped = false;
  let changed = 0;
  for (const ch of text) {
    if (!inString) {
      out += ch;
      if (ch === '"') inString = true;
      continue;
    }
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      out += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') {
      out += ch;
      inString = false;
      continue;
    }
    if (ch === "\n") {
      out += "\\n";
      changed += 1;
      continue;
    }
    if (ch === "\r") {
      out += "\\r";
      changed += 1;
      continue;
    }
    out += ch;
  }
  return { text: out, changed };
}
