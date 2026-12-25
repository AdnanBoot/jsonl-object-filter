# JSONL Object Filter

[![make.fun · u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/AdnanBoot/jsonl-object-filter/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/AdnanBoot/jsonl-object-filter/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

A Node 22 program that filters JSON Lines, keeping only the lines that are
valid top-level JSON objects — written for the
[make.fun bounty](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
"First to pass: JSONL object filter in Node 22".

## How it works

The grader runs the program with no argument. It reads the single file in
the input directory (`MAKEFUN_INPUT_DIR`, falling back to `/input`) and
writes the answer to the output directory (`MAKEFUN_OUTPUT_DIR`, falling
back to `/output`) under the same `<id>` with a `.out` suffix.

For each input line, in input order:

- If the line parses, per RFC 8259, as a single JSON value whose top level
  is an object, the line's original bytes are written unchanged, followed
  by one LF.
- Anything else is dropped: arrays, strings, numbers, booleans, null,
  malformed JSON, and blank or whitespace-only lines.
- The output file is always written, even when no line passes (an empty
  file then), and the run exits 0.

A line ends at LF and nowhere else: a CR is a byte of its line, U+2028 /
U+2029 never end a line, and a last line with no LF after it is still a
line (when it passes, it is written with an LF).

Correctness comes from `JSON.parse`, which implements exactly the RFC 8259
grammar the competition's reference was checked against, plus a
`typeof` / `Array.isArray` check for "object" (never a property lookup,
so keys such as `__proto__` or `constructor` cannot change the verdict).
A cheap byte pre-filter skips the parse for lines whose first
non-whitespace byte is not `{`, since no such line can be an object.

Standard library only, no network, deterministic.

## Local test

```sh
MAKEFUN_INPUT_DIR=/path/to/input MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
