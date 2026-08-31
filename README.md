# jmode-check

`jmode` checks JSONL files line by line. It reports the first offending byte, line, and column, and can repair raw newlines that leaked into JSON strings.

## Quick start

```sh
node --experimental-strip-types src/jmode.ts out.jsonl
node --experimental-strip-types src/jmode.ts out.jsonl --fix-newlines
```

Input is one JSON value per line. Blank lines and trailing data fail.

## Flags

| Flag | Default | Behavior |
| --- | --- | --- |
| `--fix-newlines` | off | Escapes raw `\n` and `\r` inside JSON strings before checking. Rewrites the file only when bytes change. |
| `--quiet` | off | Suppresses the repair count on stderr. Errors still print. |
| `--help` | off | Prints usage and exits 0. |

Exit codes:

| Code | Meaning |
| --- | --- |
| `0` | Every non-empty line parsed as strict JSON. |
| `1` | Invalid JSON, blank line, or trailing data. |
| `2` | Usage error or unreadable file. |

## Sample

`out.jsonl`:

```json
{"event":"invoice.paid","payload":{"id":"evt_42","amount":1900}}
{"event":"invoice.paid","payload":{"id":"evt_43","amount":2500,}}
```

Invalid output points at the first bad byte:

```text
out.jsonl:2:52: byte 119: Expected double-quoted property name
```

## Tests

```sh
npm test
```

Tests cover strict parsing, leading zeros, trailing commas, raw control characters, and newline repair. The parser wraps `JSON.parse` and converts V8 positions to byte offsets. The optional `src/webhook.ts` client posts JSON mode responses and reuses the same checker.
