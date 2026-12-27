import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line: string =
  "With deepest respect: please cover your food, wipe the splatter, and take the fish elsewhere -- we adore you, just not at 900 watts.";

const MAX_LENGTH = 180;
// Topic beats that must appear, in order: the ultra-polite framing, the
// two shared-microwave duties everyone recognises, the fish, and the
// affectionate sign-off that keeps it a sign rather than a scolding.
const beats: string[] = [
  "With deepest respect",
  "please cover your food",
  "wipe the splatter",
  "take the fish elsewhere",
  "we adore you",
];

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_LENGTH) {
    throw new Error(`line must be 1-${MAX_LENGTH} chars, got ${text.length}`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("line must be a single line");
  }
  if (!/^[\x20-\x7e]+$/.test(text)) {
    throw new Error("line must be printable ASCII only");
  }
  if (text.includes("  ")) {
    throw new Error("line must not contain double spaces");
  }
  if (text !== text.trim()) {
    throw new Error("line must not have leading or trailing space");
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("line must end with punctuation");
  }
  let cursor = -1;
  for (const beat of beats) {
    const at = text.indexOf(beat, cursor + 1);
    if (at === -1) {
      throw new Error(`missing or out-of-order topic beat: ${beat}`);
    }
    cursor = at;
  }
  // A taped-up sign must stay clean and courteous: no shouting, no
  // profanity, and the politeness markers must outnumber the orders.
  if (/[A-Z]{3,}/.test(text)) {
    throw new Error("sign must not shout in all caps");
  }
  if (/\b(damn|hell|stupid|idiot|gross)\b/i.test(text)) {
    throw new Error("sign must stay clean and kind");
  }
  const courtesy = ["deepest respect", "please", "adore"].filter((word) =>
    text.toLowerCase().includes(word),
  ).length;
  if (courtesy < 3) {
    throw new Error("sign needs at least three courtesy markers");
  }
  if (Buffer.byteLength(text, "utf8") !== text.length) {
    throw new Error("line byte length must equal char length (pure ASCII)");
  }
  // The wattage punchline is what makes the fish joke land, and a sign
  // people actually read stays within a short word budget.
  if (!/\b\d+ watts\b/.test(text)) {
    throw new Error("sign must keep the wattage punchline");
  }
  const words = text.split(" ").length;
  if (words > 30) {
    throw new Error(`sign must be at most 30 words, got ${words}`);
  }
}

validate(line);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
const payload = Buffer.from(line + "\n", "utf8");
writeFileSync(outPath, payload);

const readBack = readFileSync(outPath);
if (!readBack.equals(payload)) {
  throw new Error("entry.txt read-back does not match written bytes");
}

console.log(line);
