// npx tsx lib/labs/check.ts: plays every lab and says what is wrong with it
import assert from "node:assert";
import labs from "./index";
import idor from "./idor";
import sql from "./sql-injection";
import { copyOf, newLab, playAnswer, problemsOf, readLab, tabsOf, toLab, type WrittenLab } from "./written";

// Every lab, also the one you just added
assert.equal(new Set(labs.map((l) => l.id)).size, labs.length, "two labs have the same id");
// The labs from the admin form go through the same test: a copy of each one has to play like the original
const copies = labs.map((lab) => toLab(`${lab.id}-copy`, readLab(JSON.parse(JSON.stringify(copyOf(lab)))).lab!));
for (const lab of [...labs, ...copies]) {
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
  assert.equal(new Set(lab.steps.map((s) => s.tab)).size, lab.steps.length, at("two steps have the same tab, progress is saved under it"));
  assert.ok(lab.steps[0].chapter, at("the first step starts a chapter"));
  lab.steps.forEach((s, i) => {
    const name = at(`step ${i + 1} (${s.tab})`), start = s.fix ?? asIs;
    assert.ok(fixes.includes(start), `${name}: no such fix`);
    assert.equal(s.fields.length, lab.fields.length, `${name}: one text for each field`);
    const first = sane(s.fields, start);
    if (s.kind === "ask") assert.ok(s.options.length > 1 && s.options.filter((o) => o.right).length === 1 && s.options.every((o) => o.why), `${name}: one right answer, and a why for each`);
    if (s.kind !== "do") return;
    const fix = s.fixAnswer ?? start;
    assert.ok(fixes.includes(fix) && s.answer.length === lab.fields.length, `${name}: the answer doesn't fit the form`);
    assert.ok(s.hints.length, `${name}: no hint`);
    assert.ok(s.done(sane(s.answer, fix), s.answer, fix), `${name}: its own answer doesn't solve it`);
    if (s.answer.join() !== s.fields.join() || s.fixAnswer) assert.ok(!s.done(first, s.fields, start), `${name}: solved before you start`);
  });
  const last = lab.steps[lab.steps.length - 1];
  assert.ok(last.kind === "do" && last.fixAnswer, at("the last step is a \"do\" with a fixAnswer"));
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

// Labs from the admin form
for (const lab of labs) {
  const copy = copyOf(lab), change = (edit: (l: WrittenLab) => void) => {
    const next: WrittenLab = JSON.parse(JSON.stringify(copy));
    edit(next);
    return next;
  };
  const end = copy.steps.length - 1, first = copy.steps.findIndex((s) => s.kind === "do"), ask = copy.steps.findIndex((s) => s.kind === "ask"), story = copy.steps.findIndex((s) => s.source.href);
  assert.deepEqual(problemsOf(copy), [], `${lab.id}: its copy can't be published`);
  assert.deepEqual(readLab({ ...copy, published: true, createdBy: "x" }).lab, copy, `${lab.id}: saving changes it`);
  const stops = (field: string, edit: (l: WrittenLab) => void) => assert.ok(problemsOf(change(edit)).some((p) => p.field === field), `${lab.id}: ${field} isn't noticed`);
  stops("lab-title", (l) => (l.title = " "));
  stops("person-1-secret", (l) => (l.people[1].secret = ""));
  stops("person-3-name", (l) => (l.people[3].name = l.people[0].name.toUpperCase()));
  stops("step-chapter", (l) => (l.steps[0].chapter = ""));
  stops("answer-0", (l) => l.steps[first].answer.fill("nobody"));
  stops("answer-0", (l) => l.steps[end].answer.fill("7"));
  stops("option-1-why", (l) => (l.steps[ask].options[1].why = ""));
  stops("step-href", (l) => (l.steps[story].source.href = "javascript:alert(1)"));
  stops("hint-0", (l) => l.steps[end].hints.fill(""));
  stops("step-goal", (l) => l.steps.push({ ...l.steps[end], title: "Again" }));
  stops("step-goal", (l) => (l.steps[end].goal = "error"));
  stops("step-title", (l) => l.steps.pop());
  const last = toLab("x", copy).steps[end];
  assert.ok(last.kind === "do" && !last.done(lab.run(lab.fields.map(() => "7"), last.fixAnswer!), lab.fields.map(() => "7"), last.fixAnswer!), `${lab.id}: harmless text counts as an attack`);
  for (const [what, edit] of Object.entries<(l: any) => void>({
    "an unknown attack": (l) => (l.type = "toString"), "a long title": (l) => (l.title = "x".repeat(81)), "three records": (l) => l.people.pop(), "no steps": (l) => (l.steps = []), "a text that isn't one": (l) => (l.steps[0].text = { $gt: "" }),
    "a missing step": (l) => (l.steps[0] = null), "a wrong record": (l) => (l.steps[0].who = 4), "no such answer": (l) => (l.steps[0].right = 2.5), "another lab's code": (l) => (l.steps[0].fix = "nope"), "too many boxes": (l) => l.steps[0].fields.push("x"), "a bad challenge": (l) => (l.challenge = "../admin"),
  })) assert.ok(readLab(change(edit)).error, `${lab.id}: ${what} gets saved`);
}
for (const nothing of [null, undefined, "", 7, [], {}]) assert.ok(readLab(nothing).error);
for (const type of ["sql", "idor"] as const) assert.ok(readLab(newLab(type)).lab && problemsOf(newLab(type)).length, type);
assert.equal(new Set(tabsOf(["a", "a", "a (3)", "", " "].map((title) => ({ title })))).size, 5);
// The example from the mockup: one missing note sign is caught
const door = newLab("sql");
Object.assign(door.steps[1], { answer: ["boss'", "x"] });
assert.match(playAnswer(door, door.steps[1]).text, /causes an error/);
Object.assign(door.steps[1], { answer: ["boss' --", "x"] });
assert.ok(playAnswer(door, door.steps[1]).ok);

console.log("ok");
