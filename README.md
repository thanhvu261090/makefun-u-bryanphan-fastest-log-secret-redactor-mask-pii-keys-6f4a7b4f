[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/thanhvu261090/makefun-u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/thanhvu261090/makefun-u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

# Fastest Log Secret Redactor: Mask PII & Keys

Entry for the make.fun bounty above. `main.ts` (plain JavaScript, Node 22,
standard library only) reads the only `/input/<id>.in` log file and writes
`/output/<id>.out`, identical byte for byte except that API keys, email
addresses and 16-digit card numbers are masked as `[KEY]`, `[EMAIL]` and
`[CARD]`.

## Approach

The three brief patterns are applied as three sequential global
`String.replace` passes, in the brief's order (keys, then emails, then
cards), so each later pass sees what the earlier ones wrote.

The file is read and written as latin1 instead of UTF-8. Latin1 maps each
byte to exactly one code unit and back, so untouched bytes round-trip
unchanged. Every character any of the three patterns can match is ASCII, and
`\b` / `\d` without the `u` flag are ASCII-based, so the bytes of a
multi-byte UTF-8 character (all >= 0x80) can never join, start or block a
match differently than the decoded character would. The output is therefore
byte-identical to the UTF-8 version, while skipping UTF-8 decode validation
and re-encoding; V8 also keeps the string in its fast one-byte form.

## Run

```sh
node main.ts   # reads /input/<id>.in, writes /output/<id>.out
```

## Test

Put one example in `/input`, run, and byte-compare against the expected
output:

```sh
cp examples/input/p1-practice.in /input/
node main.ts
cmp /output/p1-practice.out examples/reference/p1-practice.out
```

All four public examples (including the non-ASCII / CRLF edge cases and the
1.8 MB practice log) match byte for byte, and a randomized fuzz comparison
against a straightforward UTF-8 three-`replace` reference (keys, emails,
cards, near-misses, non-ASCII text and CRLF mixed together) agrees on every
case. Trigger-substring guards that skip a pass were measured on the
practice log and rejected: real logs contain `_`, `@` and digits anyway, so
the extra scans only add overhead.

## License

MIT — see [LICENSE](LICENSE).
