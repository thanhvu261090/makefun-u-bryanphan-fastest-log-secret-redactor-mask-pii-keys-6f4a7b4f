// Fastest Log Secret Redactor: mask API keys, emails and card numbers in a log.
//
// Reads the only /input/<id>.in file and writes /output/<id>.out, byte-for-byte
// identical except for three global regex replacements applied in this order:
//   1. /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g            -> [KEY]
//   2. /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g -> [EMAIL]
//   3. /\b(?:\d{4}[- ]?){3}\d{4}\b/g                -> [CARD]
// The passes stay separate and sequential so each later pattern sees the text
// the earlier passes produced, exactly as the brief specifies.
//
// Speed: the file is decoded as latin1, which maps every byte to one code unit
// and back again unchanged. Every character the three patterns can match is
// ASCII, and \b / \d without the u flag are ASCII-based, so a multi-byte UTF-8
// character (all of whose bytes are >= 0x80) can never join, start or block a
// match differently than it would in the decoded text. Working on the latin1
// string therefore gives byte-identical output while skipping UTF-8 decode
// validation and re-encoding, and V8 keeps the string one-byte throughout.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Guard checks (skip a pass when no '_' / '@' / digit is present) were
// measured on the 1.8 MB practice log and made it slower, not faster: real
// logs contain all three triggers, so the extra full-text scans are pure
// overhead on top of the regex passes. The plain three passes stay.
const inputName = readdirSync('/input').find((entry) => entry.endsWith('.in'));
const text = readFileSync('/input/' + inputName, 'latin1');

const redacted = text
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

mkdirSync('/output', { recursive: true });
writeFileSync('/output/' + inputName.slice(0, -3) + '.out', redacted, 'latin1');
