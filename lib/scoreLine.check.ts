// node --experimental-strip-types lib/scoreLine.check.ts
import assert from "node:assert";
// @ts-expect-error node needs the file ending
import { scoreLine, scoreAt } from "./scoreLine.ts";

const line = scoreLine([{ t: "2026-01-01", points: 100 }, { t: "2026-02-01", points: 300 }], 200);
assert.deepEqual(line.map((p: { score: number }) => p.score), [50, 200]);
assert.equal(scoreAt(line, Date.parse("2025-12-31")), 0);
assert.equal(scoreAt(line, Date.parse("2026-01-15")), 50);
assert.deepEqual(scoreLine([], 90), []);
assert.deepEqual(scoreLine([{ t: "2026-01-01", points: 0 }], 90), []);
