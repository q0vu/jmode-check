import { readFileSync, writeFileSync } from "node:fs";
import { escapeRawNewlines, firstJsonError } from "./jsoncheck.ts";

type CliOptions = {
  file: string;
  fixNewlines: boolean;
  quiet: boolean;
};

const USAGE = "usage: jmode <file.jsonl> [--fix-newlines] [--quiet]";

function parseArgs(argv: string[]): CliOptions {
  let file = "";
  let fixNewlines = false;
  let quiet = false;
  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") {
      console.log(USAGE);
      process.exit(0);
    }
    if (arg === "--fix-newlines") {
      fixNewlines = true;
      continue;
    }
    if (arg === "--quiet") {
      quiet = true;
      continue;
    }
    if (arg.startsWith("-")) throw new Error(`unknown flag: ${arg}`);
    if (file.length > 0) throw new Error("expected exactly one file");
    file = arg;
  }
  if (file.length === 0) throw new Error("missing file");
  return { file, fixNewlines, quiet };
}

function checkLines(file: string, input: string): boolean {
  const lines = input.split("\n");
  let byteBase = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.length === 0 && index === lines.length - 1) break;
    const error = firstJsonError(line);
    if (error !== null) {
      const byte = byteBase + error.byte;
      console.error(`${file}:${index + 1}:${error.column}: byte ${byte}: ${error.message}`);
      return false;
    }
    byteBase += Buffer.byteLength(line, "utf8") + 1;
  }
  return true;
}

export function main(argv: string[]): number {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`jmode: ${message}`);
    console.error(USAGE);
    return 2;
  }

  try {
    let input = readFileSync(options.file, "utf8");
    if (options.fixNewlines) {
      const repaired = escapeRawNewlines(input);
      if (repaired.changed > 0) {
        writeFileSync(options.file, repaired.text, "utf8");
        input = repaired.text;
        if (!options.quiet) {
          console.error(`jmode: escaped ${repaired.changed} raw newline(s)`);
        }
      }
    }
    if (!checkLines(options.file, input)) return 1;
    if (!options.quiet) console.log(`${options.file}: ok`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`jmode: ${message}`);
    return 2;
  }
}

process.exitCode = main(process.argv.slice(2));
