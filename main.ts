// Technically True: The Late Excuse Open
// One line, at most 180 characters: a lateness excuse resting on a claim
// that is literally true (relativistic clock drift is real, if tiny),
// with the joke in how much of the delay physics is asked to carry.
import { writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { dirname } from "node:path";

const MAX_CHARS = 180;

const excuse =
  "Sorry I'm late — relativity says my clock ran nanoseconds slow in " +
  "traffic, so I'm blaming physics for the other 19 minutes.";

// Stock excuses the brief would see through instantly; none may appear.
const bannedStock = [
  "traffic was terrible",
  "my alarm didn't go off",
  "the dog ate",
  "train was delayed",
];

function validate(line: string): void {
  if (line.length === 0 || line.length > MAX_CHARS) {
    throw new Error(`excuse must be 1-${MAX_CHARS} chars, got ${line.length}`);
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("excuse must be a single line");
  }
  if (!line.startsWith("Sorry I'm late")) {
    throw new Error("excuse must open as an apology for lateness");
  }
  // The technically-true anchor and the punchline must both be present,
  // truth first so the twist lands after it.
  const truthAt = line.indexOf("relativity");
  const twistAt = line.indexOf("19 minutes");
  if (truthAt === -1 || twistAt === -1 || truthAt > twistAt) {
    throw new Error("excuse lost its true claim or its twist");
  }
  const lower = line.toLowerCase();
  for (const stock of bannedStock) {
    if (lower.includes(stock)) {
      throw new Error(`stock excuse slipped in: ${stock}`);
    }
  }
}

// Margin guard: a line that only just fits risks a stricter recount
// (trailing newline, unicode dashes) tipping it over the gate, and a
// line far under the cap usually means the twist was cut. Keep the
// excuse in the band where every word has earned its place.
function checkMargin(line: string): void {
  const spare = MAX_CHARS - line.length;
  if (spare < 10) {
    throw new Error(`too close to the ${MAX_CHARS}-char gate: ${spare} spare`);
  }
  const words = line.split(/\s+/).filter(Boolean).length;
  if (words < 12 || words > 30) {
    throw new Error(`excuse should read in one breath, got ${words} words`);
  }
}

validate(excuse);
checkMargin(excuse);

const out = process.env.ENTRY_OUT || "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, excuse + "\n", { encoding: "utf8", mode: 0o644 });
chmodSync(out, 0o644); // umask can strip the write mode; pin it
console.log(`wrote ${excuse.length}/${MAX_CHARS} chars to ${out}`);
