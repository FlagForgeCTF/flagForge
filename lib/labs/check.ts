// npx tsx lib/labs/check.ts: plays every lab and says what is wrong with it
import assert from "node:assert";
import labs from "./index";
import idor from "./idor";
import sql from "./sql-injection";

// Every lab, also the one you just added
assert.equal(new Set(labs.map((l) => l.id)).size, labs.length, "two labs have the same id");
for (const lab of labs) {
  const at = (text: string) => `${lab.id}: ${text}`, asIs = lab.fixes[0].id, fixes = lab.fixes.map((f) => f.id);
  assert.match(lab.id, /^[a-z0-9-]+$/, at("the id is part of the address: small letters, numbers and -"));
  assert.equal(lab.records.length, 4, at("the cabinet has four drawers"));
  const sane = (fields: string[], fix: string) => {
    const r = lab.run(fields, fix), typed = JSON.stringify([fields, fix]);
    assert.ok(r.blocks.length && r.blocks.every((b) => b.text), at(`an empty block for ${typed}`));
    assert.ok(r.story.site && r.story.cat && r.story.answer, at(`nothing to say for ${typed}`));
    assert.equal(r.rows.length, r.error ? 0 : 4, at(`rows for ${typed}`));
    if (r.error) assert.ok(r.blocks.some((b) => b.broken), at(`nothing shakes for ${typed}`));
    return r;
  };
  lab.missions.forEach((m, i) => {
    const name = at(`mission ${i + 1}`), start = m.fix ?? asIs, fix = m.fixAnswer ?? start;
    assert.ok(fixes.includes(start) && fixes.includes(fix), `${name}: no such fix`);
    assert.ok(m.fields.length === lab.fields.length && m.answer.length === lab.fields.length, `${name}: one text for each field`);
    assert.ok(m.hints.length, `${name}: no hint`);
    assert.ok(m.done(sane(m.answer, fix), m.answer, fix), `${name}: its own answer doesn't solve it`);
    if (i) assert.ok(!m.done(sane(m.fields, start), m.fields, start), `${name}: solved before you start`);
  });
  const last = lab.missions[lab.missions.length - 1];
  assert.ok(last.fixAnswer, at("the last mission needs a fixAnswer"));
  for (const fix of fixes) if (fix !== last.fixAnswer) assert.ok(!last.done(lab.run(last.answer, fix), last.answer, fix), at(`"${fix}" also closes the hole`));
  for (const odd of ["", " ", "0", "-1", "99999999999", "'", "a'b", "<b>", "é", "\u{1F408}", "%", "Mg==", "MQ=="]) for (const fix of fixes) {
    const r = sane(lab.fields.map(() => odd), fix);
    if (fix === last.fixAnswer) assert.ok(!r.attack, at(`the fix lets ${JSON.stringify(odd)} through`));
  }
}

const page = (typed: string, fix = "login") => {
  const r = idor.run([typed], fix);
  return r.error ? "error" : `${r.user}${r.attack ? "!" : ""}`;
};
for (const [want, typed, fix] of [
  ["alice", "2"], ["alice", " 2 "], ["bibek!", "3"], ["admin!", "1"], ["admin!", "01"], ["", "7"], ["", "0"], ["error", "abc"], ["error", ""], ["error", "1 OR 1=1"],
  ["alice", "Mg==", "disguise"], ["bibek!", "Mw==", "disguise"], ["admin!", "MQ==", "disguise"], ["error", "1", "disguise"], ["error", "%%", "disguise"],
  ["alice", "2", "owner"], ["", "1", "owner"], ["", "4", "owner"],
]) assert.equal(page(typed, fix), want, JSON.stringify([typed, fix]));

const hits = (name: string, password = "guess", fix = "glue") => {
  const r = sql.run([name, password], fix);
  return r.error ? "error" : sql.records.filter((_, i) => r.rows[i].hit).map(([n]) => n).join();
};
const all = "admin,alice,bibek,maya";
for (const [want, ...args] of [
  ["alice", "alice", "catnip"], ["", "alice"], ["", ""], ["error", "alice'"], ["alice", "alice' --"], ["alice", "alice'--"], ["alice", "alice' #"],
  [all, "' OR 1=1 --"], [all, "' or 'a'='a' --"], [all, "' OR TRUE --"], [all, "x' OR 2>1 -- "], [all, "' OR name LIKE '%' --"], [all, "' OR NOT 1=2 --"],
  // AND goes before OR: without the dashes the password still counts
  ["", "' OR '1'='1"], ["alice", "' OR '1'='1", "catnip"], ["alice", "alice' OR '1'='1"],
  ["bibek", "bibek' --"], ["bibek", "' OR name='bibek' --"], ["admin,maya", "admin' OR name = 'maya' --"], ["admin", "' OR 1=1 LIMIT 1 --"],
  [all, "x", "' OR 1=1 --"], [all, "", "' OR '1'='1"], ["", "alice' AND 1=2 --"], ["error", "' UNION SELECT 1 --"], ["error", "' OR --"], ["error", "' OR nope=1 --"], ["error", "' OR (1=1 --"],
  ["", "O''Brien"], ["error", "O'Brien", "x"], ["", "1' AND NULL=NULL --"], ["error", "'; DROP TABLE users --"],
  ["", "' OR 1=1 --", "guess", "strip"], ["alice", "alice", "catnip", "strip"],
  ["", "' OR 1=1 --", "' OR 1=1 --", "safe"], ["alice", "alice", "catnip", "safe"], ["", "", "", "safe"],
] as [string, string, string?, string?][])
  assert.equal(hits(...args), want, JSON.stringify(args));

// Nothing anyone types may crash the page or open a record through the safe query
const bits = ["'", "''", "--", "#", " OR ", " AND ", "1=1", "alice", "(", ")", "%", "\\", '"', "é", "\u{1F408}", "?", ";", "<", "name", " LIKE ", "NULL", " ", "3.", "*"];
let seed = 7;
const pick = () => bits[(seed = (seed * 16807) % 2147483647) % bits.length];
for (let n = 0; n < 20000; n++) {
  const name = Array.from({ length: n % 9 }, pick).join(""), password = n % 3 ? "guess" : pick() + pick();
  for (const fix of ["glue", "strip", "safe"]) {
    const r = sql.run([name, password], fix);
    assert.ok(r.blocks.length && r.blocks.every((b) => b.text), name);
    if (fix === "safe") assert.ok(!r.user && !r.attack && !r.error, name);
    if (r.error) assert.ok(r.blocks.some((b) => b.broken), `nothing shakes for ${JSON.stringify([name, password, r.error])}`);
  }
}

console.log("ok");
