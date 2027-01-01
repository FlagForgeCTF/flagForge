/** Labs written in the admin form: how one is saved, when it may be published, and how it becomes a playable lab. Used by the form and by the server. */
import { idorRules, PAGES } from "./idor";
import { PEOPLE, sqlRules } from "./sql-injection";
import type { Mission, Result, RoomLab, Rules, Step, View } from "./types";

export type Hole = "sql" | "idor";
export type Goal = "open" | "every" | "other" | "error" | "refused";

/** One of the four records. In an idor lab the password stays empty. */
export interface Person {
  name: string;
  password: string;
  secret: string;
}

/** Every step has every field, so changing its kind in the form loses nothing. */
export interface WrittenStep {
  kind: "read" | "ask" | "do";
  title: string;
  /** Starts a new chapter with this name, or "" */
  chapter: string;
  /** An empty line starts a new paragraph */
  text: string;
  fields: string[];
  fix: string;
  view: View;
  source: { name: string; href: string };
  options: { text: string; why: string }[];
  /** Number of the right option */
  right: number;
  goal: Goal;
  /** Number of the record to open, for the goal "open" */
  who: number;
  answer: string[];
  hints: string[];
  learned: string;
}

export interface WrittenLab {
  type: Hole;
  title: string;
  about: string;
  /** Id of the real challenge at the end, or "" */
  challenge: string;
  people: Person[];
  steps: WrittenStep[];
  takeaways: string[];
}

interface HoleKind {
  name: string;
  about: string;
  columns: [key: keyof Person, label: string][];
  rules: (people: Person[]) => Rules;
  /** In the order of the rules' `fixes` */
  fixes: [id: string, label: string][];
  /** The fix that closes the hole */
  closes: string;
  goals: [id: Goal, label: string][];
}

// A new kind of hole: write its rules, then add it here
export const HOLES: Record<Hole, HoleKind> = {
  sql: {
    name: "SQL injection",
    about: "A login form. The typed name and password become part of a command.",
    columns: [["name", "Name"], ["password", "Password"], ["secret", "Secret in the drawer"]],
    rules: (people) => sqlRules(people.map(({ name, password, secret }) => ({ name, password, secret }))),
    fixes: [["glue", "Text is glued in (the hole)"], ["strip", "Quote marks removed (looks safe)"], ["safe", "Prepared statement (safe)"]],
    closes: "safe",
    goals: [["open", "Opens one record"], ["every", "Opens every record"], ["error", "Causes an error"], ["refused", "The attack is refused (last step)"]],
  },
  idor: {
    name: "Someone else's page",
    about: "A page number in the address. Change it and you may see what isn't yours.",
    columns: [["name", "Owner"], ["secret", "Secret in the drawer"]],
    rules: (people) => idorRules(people.map(({ name, secret }) => ({ owner: name, secret }))),
    fixes: [["login", "Only checks the login (the hole)"], ["disguise", "Number in base64 (looks safe)"], ["owner", "Checks the owner (safe)"]],
    closes: "owner",
    goals: [["open", "Opens one record"], ["other", "Opens any record that isn't theirs"], ["error", "Causes an error"], ["refused", "The attack is refused (last step)"]],
  },
};

export const VIEWS: [id: View, label: string][] = [["room", "The whole room"], ["site", "The website's command"], ["cat", "The cat checking"], ["answer", "The answer"]];

/** Longest text of each kind. 16 letters is what fits on a drawer. */
export const MAX = { title: 80, about: 300, person: 16, chapter: 60, text: 1500, typed: 60, source: 100, href: 500, option: 150, why: 500, hint: 250, learned: 1000, takeaway: 250, steps: 40, options: 4, hints: 4, takeaways: 5 };

export const newStep = (type: Hole, more: Partial<WrittenStep> = {}): WrittenStep => {
  const blank = type === "sql" ? ["", ""] : [""];
  return {
    kind: "read", title: "", chapter: "", text: "", fields: blank, fix: HOLES[type].fixes[0][0], view: "site", source: { name: "", href: "" },
    options: [{ text: "", why: "" }, { text: "", why: "" }], right: 0, goal: "open", who: 0, answer: blank, hints: [""], learned: "", ...more,
  };
};

/** A new lab: three steps to fill in. */
export const newLab = (type: Hole): WrittenLab => ({
  type, title: "", about: "", challenge: "", takeaways: ["", ""],
  ...(type === "sql"
    ? {
        people: [["guard", "torch-9", "night shift"], ["lena", "tea4two", "key in pot"], ["omar", "b1cycle", "day off"], ["boss", "Zx!81-qq", "safe 7719"]].map(([name, password, secret]) => ({ name, password, secret })),
        steps: [
          newStep(type, { chapter: "How it works", fields: ["lena", "tea4two"] }),
          newStep(type, { kind: "do", fields: ["lena", "x"], who: 3 }),
          newStep(type, { kind: "do", chapter: "Close the hole", goal: "refused", fields: ["", "x"], answer: ["", "x"] }),
        ],
      }
    : {
        people: PAGES.map(({ owner, secret }) => ({ name: owner, password: "", secret })),
        steps: [
          newStep(type, { chapter: "How it works", fields: ["2"] }),
          newStep(type, { kind: "do", fields: ["2"], goal: "other", answer: ["3"] }),
          newStep(type, { kind: "do", chapter: "Close the hole", goal: "refused", fields: ["1"], answer: ["1"] }),
        ],
      }),
});

const reaches = (lab: WrittenLab, s: WrittenStep, rules: Rules, r: Result, typed: string[], fix: string) => {
  const hits = r.rows.filter((row) => row.hit).length;
  if (s.goal === "open") return hits === 1 && r.user === lab.people[s.who].name;
  if (s.goal === "every") return hits === 4;
  if (s.goal === "other") return r.attack;
  if (s.goal === "error") return !!r.error;
  // Refused, and it would have worked on the website with the hole
  return fix === HOLES[lab.type].closes && !r.error && !r.user && !!rules.run(typed, rules.fixes[0].id).user;
};

/** The code a step is solved with. */
export const fixOf = (lab: WrittenLab, s: WrittenStep) => (s.kind === "do" && s.goal === "refused" ? HOLES[lab.type].closes : s.fix);

/** Plays the step's own answer. */
export const playAnswer = (lab: WrittenLab, s: WrittenStep, rules: Rules = HOLES[lab.type].rules(lab.people)): { ok: boolean; text: string } => {
  const fix = fixOf(lab, s), r = rules.run(s.answer, fix);
  const names = lab.people.filter((_, i) => r.rows[i]?.hit).map((p) => p.name);
  const happens = r.error ? "causes an error" : !names.length ? "opens nothing" : `opens ${names.length === 4 ? "every record" : names.join(" and ")}`;
  if (reaches(lab, s, rules, r, s.answer, fix)) return { ok: true, text: s.goal === "refused" ? "Played: it works on the unsafe website and the safe one refuses it." : `Played: the answer ${happens}.` };
  if (s.goal === "refused" && !r.user) return { ok: false, text: "This isn't an attack: it opens nothing on the unsafe website either." };
  return { ok: false, text: `This answer doesn't reach the goal: it ${happens}.` };
};

export interface Problem {
  /** Number of the step, or -1 for the lab itself */
  step: number;
  /** Id of the form field to fix */
  field: string;
  text: string;
}

/** Everything that keeps a lab from being published. */
export const problemsOf = (lab: WrittenLab): Problem[] => {
  const out: Problem[] = [], rules = HOLES[lab.type].rules(lab.people), end = lab.steps.length - 1;
  const of = (step: number, field: string, text: string) => out.push({ step, field, text: step < 0 ? text : `Step ${step + 1}: ${text}` });
  if (!lab.title.trim()) of(-1, "lab-title", "The lab has no title.");
  if (!lab.about.trim()) of(-1, "lab-about", "The lab has no description.");
  lab.people.forEach((p, i) => {
    const empty = HOLES[lab.type].columns.find(([key]) => !p[key].trim());
    if (empty) of(-1, `person-${i}-${empty[0]}`, `Record ${i + 1} has an empty field.`);
    else if (lab.people.findIndex((q) => q.name.trim().toLowerCase() === p.name.trim().toLowerCase()) < i) of(-1, `person-${i}-name`, `Record ${i + 1} has the same name as another one.`);
  });
  if (!lab.steps[0].chapter.trim()) of(0, "step-chapter", "the first step has to start a chapter.");
  lab.steps.forEach((s, i) => {
    if (!s.title.trim()) of(i, "step-title", "no title.");
    if (!s.text.trim()) of(i, "step-text", "no text.");
    if (s.kind === "read" && (s.source.name.trim() || s.source.href.trim())) {
      if (!s.source.name.trim()) of(i, "step-source", "the source has a link but no name.");
      else if (!/^https?:\/\/\S+$/.test(s.source.href.trim())) of(i, "step-href", "the source needs a link that starts with https://");
    }
    if (s.kind === "ask") {
      const empty = s.options.findIndex((o) => !o.text.trim() || !o.why.trim());
      if (empty >= 0) of(i, `option-${empty}${s.options[empty].text.trim() ? "-why" : ""}`, "every answer needs its text and a reason.");
    }
    if (s.kind !== "do") return;
    const played = playAnswer(lab, s, rules);
    if (!played.ok) of(i, "answer-0", played.text);
    else if (s.goal !== "refused" && s.fields.join("\n") !== s.answer.join("\n") && reaches(lab, s, rules, rules.run(s.fields, s.fix), s.fields, s.fix)) of(i, "typed-0", "what stands in the form already solves it.");
    if (!s.hints.some((h) => h.trim())) of(i, "hint-0", "no hint.");
    if (!s.learned.trim()) of(i, "step-learned", "nothing to say after it is solved.");
    if (s.goal === "refused" && i < end) of(i, "step-goal", "only the last step can be the fix. Pick another goal or move it down.");
  });
  if (lab.steps[end].kind !== "do" || lab.steps[end].goal !== "refused") of(end, lab.steps[end].kind === "do" ? "step-goal" : "step-title", 'the last step has to be the fix: "Your turn", solved when the attack is refused.');
  return out;
};

/** Short names for the steps, each one different: progress is saved under them. */
export const tabsOf = (steps: { title: string }[]) => {
  const used = new Set<string>();
  return steps.map(({ title }, i) => {
    let tab = title.trim() || `Step ${i + 1}`;
    while (used.has(tab)) tab += ` (${i + 1})`;
    used.add(tab);
    return tab;
  });
};

const filled = (lines: string[]) => lines.map((l) => l.trim()).filter(Boolean);

/** A saved lab as one that can be played. */
export const toLab = (id: string, lab: WrittenLab, challenge?: RoomLab["challenge"]): RoomLab => {
  const rules = HOLES[lab.type].rules(lab.people), tabs = tabsOf(lab.steps);
  const steps = lab.steps.map((s, i): Step => {
    const parts = { tab: tabs[i], chapter: s.chapter.trim() || undefined, title: s.title, text: filled(s.text.split(/\n\s*\n/)), fields: s.fields, fix: s.fix };
    if (s.kind === "read") return { ...parts, kind: "read", view: s.view, source: /^https?:\/\//.test(s.source.href.trim()) ? { name: s.source.name, href: s.source.href.trim() } : undefined };
    if (s.kind === "ask") return { ...parts, kind: "ask", view: s.view, options: s.options.map((o, n) => ({ ...o, right: n === s.right })) };
    const miss: Mission["miss"] = (r, _, fix) =>
      s.goal === "refused" ? (fix === HOLES[lab.type].closes ? "Good choice. Now test it with an attack that worked before." : "")
        : s.goal === "error" && !r.error ? "The website still understands that. Send something it can't read."
          : s.goal === "open" && r.user && r.user !== lab.people[s.who].name ? `That opens ${r.user}'s record. You want ${lab.people[s.who].name}'s.`
            : s.goal === "open" && r.user ? `That opens more than one record. Open only ${r.user}'s.` : "";
    return {
      ...parts, kind: "do", hints: filled(s.hints), answer: s.answer, learned: s.learned, miss,
      ...(s.goal === "refused" && { fix: undefined, fixAnswer: HOLES[lab.type].closes }),
      done: (r, typed, fix) => reaches(lab, s, rules, r, typed, fix),
    };
  });
  return { ...rules, id, title: lab.title, about: lab.about, steps, takeaways: filled(lab.takeaways), challenge };
};

/** A built-in lab as one the form can change. */
export const copyOf = (lab: RoomLab): WrittenLab => {
  const type: Hole = lab.fixes[0].id === HOLES.sql.fixes[0][0] ? "sql" : "idor";
  const people = type === "sql" ? PEOPLE.map(({ name, password, secret }) => ({ name, password, secret })) : PAGES.map(({ owner, secret }) => ({ name: owner, password: "", secret }));
  const goalOf = (s: Mission): Partial<WrittenStep> => {
    if (s.fixAnswer) return { goal: "refused" };
    const fix = s.fix ?? lab.fixes[0].id, r = lab.run(s.answer, fix);
    if (r.error) return { goal: "error" };
    if (r.rows.every((row) => row.hit)) return { goal: "every" };
    if (type === "idor" && ["1", "3", "4"].every((page) => s.done(lab.run([page], fix), [page], fix))) return { goal: "other" };
    return { goal: "open", who: people.findIndex((p) => p.name === r.user) };
  };
  return {
    type, people, title: `${lab.title} copy`, about: lab.about, challenge: lab.challenge?.href.split("/").pop() ?? "", takeaways: lab.takeaways,
    steps: lab.steps.map((s) =>
      newStep(type, {
        kind: s.kind, title: s.title, chapter: s.chapter ?? "", text: [s.text].flat().join("\n\n"), fields: s.fields, fix: s.fix ?? lab.fixes[0].id,
        ...(s.kind === "do" ? { ...goalOf(s), answer: s.answer, hints: s.hints, learned: s.learned } : { view: s.view }),
        ...(s.kind === "read" && s.source && { source: s.source }),
        ...(s.kind === "ask" && { options: s.options.map(({ text, why }) => ({ text, why })), right: s.options.findIndex((o) => o.right) }),
      })
    ),
  };
};

class BadLab extends Error {}

/** Takes what the form sent and keeps only what a lab is made of, or says what is wrong with it. Unfinished labs pass: see problemsOf. */
export const readLab = (body: any): { lab: WrittenLab; error?: undefined } | { lab?: undefined; error: string } => {
  const text = (value: unknown, name: string, max: number) => {
    if (typeof value !== "string") throw new BadLab(`${name} is missing`);
    if (value.length > max) throw new BadLab(`${name} is too long (max ${max} characters)`);
    return value;
  };
  const list = <T,>(value: unknown, name: string, min: number, max: number, each: (item: any, name: string, i: number) => T) => {
    if (!Array.isArray(value) || value.length < min || value.length > max) throw new BadLab(`${name}: ${min === max ? min : `${min} to ${max}`} needed`);
    return value.map((item, i) => each(item, `${name} ${i + 1}`, i));
  };
  const one = <T extends string>(value: unknown, name: string, allowed: readonly T[]) => {
    if (!allowed.includes(value as T)) throw new BadLab(`${name} isn't one we know`);
    return value as T;
  };
  const index = (value: unknown, name: string, count: number) => {
    if (!Number.isInteger(value) || (value as number) < 0 || (value as number) >= count) throw new BadLab(`${name} doesn't exist`);
    return value as number;
  };
  try {
    const type = one(body?.type, "The attack", Object.keys(HOLES) as Hole[]), hole = HOLES[type], boxes = type === "sql" ? 2 : 1;
    const challenge = text(body.challenge, "The challenge", 24);
    if (challenge && !/^[0-9a-f]{24}$/i.test(challenge)) throw new BadLab("The challenge doesn't exist");
    return {
      lab: {
        type, challenge,
        title: text(body.title, "The title", MAX.title).trim(),
        about: text(body.about, "The description", MAX.about).trim(),
        people: list(body.people, "Records", 4, 4, (p, name) => ({ name: text(p?.name, `${name} name`, MAX.person), password: text(p?.password, `${name} password`, MAX.person), secret: text(p?.secret, `${name} secret`, MAX.person) })),
        takeaways: list(body.takeaways, "Points to remember", 0, MAX.takeaways, (t, name) => text(t, name, MAX.takeaway)),
        steps: list(body.steps, "Step", 1, MAX.steps, (s, name): WrittenStep => {
          const options = list(s?.options, `${name}: answers`, 2, MAX.options, (o) => ({ text: text(o?.text, `${name}: an answer`, MAX.option), why: text(o?.why, `${name}: a reason`, MAX.why) }));
          const typed = (value: unknown, what: string) => list(value, `${name}: ${what}`, boxes, boxes, (t) => text(t, `${name}: ${what}`, MAX.typed));
          return {
            options,
            kind: one(s.kind, `${name}: the kind`, ["read", "ask", "do"] as const),
            title: text(s.title, `${name}: the title`, MAX.title),
            chapter: text(s.chapter, `${name}: the chapter`, MAX.chapter),
            text: text(s.text, `${name}: the text`, MAX.text),
            fields: typed(s.fields, "the form"),
            fix: one(s.fix, `${name}: the website's code`, hole.fixes.map(([id]) => id)),
            view: one(s.view, `${name}: the place to show`, VIEWS.map(([id]) => id)),
            source: { name: text(s.source?.name, `${name}: the source`, MAX.source), href: text(s.source?.href, `${name}: the source's link`, MAX.href) },
            right: index(s.right, `${name}: the right answer`, options.length),
            goal: one(s.goal, `${name}: the goal`, hole.goals.map(([id]) => id)),
            who: index(s.who, `${name}: the record`, 4),
            answer: typed(s.answer, "the answer"),
            hints: list(s.hints, `${name}: hints`, 1, MAX.hints, (h) => text(h, `${name}: a hint`, MAX.hint)),
            learned: text(s.learned, `${name}: the text after it is solved`, MAX.learned),
          };
        }),
      },
    };
  } catch (error) {
    if (error instanceof BadLab) return { error: `${error.message}.` };
    throw error;
  }
};
