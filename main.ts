// JSONL object filter — Node 22, standard library only.
//
// Grader contract (see kit RULES.txt / competition.yaml):
//   - Started with no argument. Reads the single file in the input
//     directory (MAKEFUN_INPUT_DIR, falling back to /input) and writes
//     the answer to the output directory (MAKEFUN_OUTPUT_DIR, falling
//     back to /output) under the same <id> with a .out suffix.
//   - A line ends at LF (0x0A) and nowhere else: a CR is a byte of its
//     line, U+2028 / U+2029 never end a line, and a last line with no LF
//     after it is still a line.
//   - A line passes when the whole line parses, per RFC 8259, as a
//     single JSON value whose top level is an object. The line's bytes
//     are written unchanged, followed by one LF.
//   - Anything else is dropped: arrays, strings, numbers, booleans,
//     null, malformed JSON, blank or whitespace-only lines.
//   - The output file is always written, even when no line passes
//     (an empty file then), and the run exits 0.
//
// Node's JSON.parse implements exactly the RFC 8259 grammar the
// competition's reference was checked against, so parsing decides
// validity and a typeof / Array.isArray check decides "object".
// The parsed value is never inspected by property, so keys such as
// "__proto__" or "constructor" cannot change the verdict.

import * as fs from "node:fs";
import * as path from "node:path";

const LF = 0x0a;
const SPACE = 0x20;
const TAB = 0x09;
const CR = 0x0d;
const OPEN_BRACE = 0x7b;

// A JSON value starts, after JSON whitespace (space / tab / CR), with
// one of '"', '{', '[', a digit, '-', 't', 'f', 'n'. Only '{' can
// begin a top-level object, so any line whose first non-whitespace
// byte is not '{' cannot pass: skip the parse (and the string decode)
// for it. This is a pure pre-filter — lines starting with '{' still
// go through the full JSON.parse verdict below.
function isObjectLine(line: Buffer): boolean {
  if (line.length === 0) return false;
  let i = 0;
  while (i < line.length) {
    const b = line[i];
    if (b === SPACE || b === TAB || b === CR) {
      i++;
      continue;
    }
    break;
  }
  if (i >= line.length || line[i] !== OPEN_BRACE) return false;
  let value: unknown;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch {
    return false;
  }
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const names = fs
    .readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  if (names.length === 0) {
    // No input file at all: nothing to read. Still write nothing and
    // exit non-zero so a broken harness is visible instead of silent.
    throw new Error("no .in file in input directory: " + inputDir);
  }
  const inName = names[0];
  const id = inName.slice(0, -".in".length);
  const data: Buffer = fs.readFileSync(path.join(inputDir, inName));

  const kept: Buffer[] = [];
  const lfBuf = Buffer.from([LF]);
  let start = 0;
  while (start < data.length) {
    const nl = data.indexOf(LF, start);
    const end = nl === -1 ? data.length : nl;
    const line = data.subarray(start, end);
    if (isObjectLine(line)) {
      kept.push(line);
      kept.push(lfBuf);
    }
    if (nl === -1) break;
    start = nl + 1;
  }

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + ".out"), Buffer.concat(kept));
}

main();
