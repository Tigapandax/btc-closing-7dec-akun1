// Bitcoin Closing Price on 7 December — make.fun entry.
// Writes one exact BTC price call for the Binance BTC/USDT daily close
// on 7 December plus one sentence of reasoning to /output/entry.txt,
// where the sealed scorer reads it (1-240 chars).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Revised after a shrink pass: firmer verb, tighter path from the
// capitulation low to the $44,000 retest.
const ENTRY =
  "$44,217. After the $41,334 capitulation low, Monday short-covering lifts BTC back to the broken $44,000 support, where sellers from the weekend breakdown cap the close.";

function validate(text: string): void {
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new Error("entry must be non-empty text");
  }
  if (text.length < 1 || text.length > 240) {
    throw new Error(`entry must be 1-240 characters, got ${text.length}`);
  }
  if (!/^\$\d{2},\d{3}\. /.test(text)) {
    throw new Error("entry must open with one exact price stated to the dollar");
  }
  if (/\b(roughly|around|about|maybe|perhaps)\b/i.test(text)) {
    throw new Error("entry must not hedge the price call");
  }
  const reasoning = text.slice(text.indexOf(". ") + 2);
  const sentences = reasoning.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length !== 1 || !/[.!?]$/.test(reasoning.trim())) {
    throw new Error("reasoning must be exactly one sentence");
  }
}

function selfTest(): void {
  const invalid = [
    "",
    "   ",
    "x".repeat(241),
    "BTC will probably go up.",
    "$44,000. Roughly there because sentiment feels better.",
    "$44,217. Shorts cover. Then sellers cap it.",
  ];
  for (const bad of invalid) {
    let threw = false;
    try {
      validate(bad);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`self-test failed: invalid case accepted: ${JSON.stringify(bad.slice(0, 30))}`);
  }
  validate(ENTRY);
}

selfTest();

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const target = join(outputDir, "entry.txt");
writeFileSync(target, ENTRY + "\n", "utf8");

const written = readFileSync(target, "utf8").trim();
if (written !== ENTRY) {
  throw new Error("entry.txt does not match ENTRY");
}

console.log(ENTRY);
console.log(`chars=${ENTRY.length} bytes=${Buffer.byteLength(ENTRY, "utf8")}`);
