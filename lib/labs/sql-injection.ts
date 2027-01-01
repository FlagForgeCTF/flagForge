import type { Block, Result, RoomLab } from "./types";
import { query, SqlError, tokenize, type Row } from "./sql";

const PEOPLE: Row[] = [
  { name: "admin", password: "T7!qz-88", secret: "door code 4471" },
  { name: "alice", password: "catnip", secret: "buys red pens" },
  { name: "bibek", password: "momo4life", secret: "owes Rs 200" },
  { name: "maya", password: "everest", secret: "off on Friday" },
];
const SAFE = "SELECT * FROM users WHERE name = ? AND password = ?";

/** Cuts the line into blocks and says for each who wrote it and whether it is text or an instruction. */
function blocksOf(line: string, yours: boolean[], brokenAt: number): Block[] {
  const blocks: Block[] = [];
  let joined = false, end = 0;
  for (const t of tokenize(line)) {
    const mine = yours.slice(t.at, t.at + t.text.length).some(Boolean);
    const add = (text: string, ink: Block["ink"], own = false) => {
      const last = blocks[blocks.length - 1];
      const broken = brokenAt >= t.at && brokenAt < t.at + t.text.length;
      if (!own && !joined && !broken && last && last.ink === ink && !last.broken) last.text += line.slice(end, t.at) + text;
      else blocks.push({ text, ink, ...(broken && { broken }) });
      joined = own;
    };
    const word = /^(AND|OR|WHERE)$/i.test(t.text);
    if (t.type === "comment") {
      const sign = t.text.startsWith("--") ? 2 : 1;
      add(t.text.slice(0, sign), mine ? "code" : "site", true);
      if (t.text.slice(sign).trim()) add(t.text.slice(sign).trim(), "gone", true);
    } else if (t.type === "text") add(t.text, mine ? "data" : "site", mine);
    else {
      // A quote that never closes: yours opened it, or yours left it over
      const ink = mine || t.type === "bad" ? "code" : "site";
      add(t.text, ink, word && ink === "code");
      if (word && ink === "site") joined = t.text.toUpperCase() === "WHERE";
    }
    end = t.at + t.text.length;
  }
  return blocks;
}

function run([name, password]: string[], fix: string): Result {
  const finish = (blocks: Block[], line: string, params: string[], attack: boolean, site: string): Result => {
    try {
      const rows = query(line, PEOPLE, params), hits = PEOPLE.filter((_, i) => rows[i].hit), user = hits[0]?.name ?? "";
      const cat = !hits.length ? "No record passes the check." : hits.length === 1 ? `Only ${user} passes the check.` : `${hits.length} records pass the check.`;
      const answer = !user ? "Login refused. Wrong name or password." : hits.length > 1 ? `Logged in as ${user}, the first of ${hits.length} records.` : `Logged in as ${user}.`;
      return { blocks, rows, error: "", user, attack, story: { site, cat, answer } };
    } catch (error) {
      if (!(error instanceof SqlError)) throw error;
      return { blocks, rows: [], error: error.message, user: "", attack, story: { site, cat: `I can't read this: ${error.message}.`, answer: "The page shows a database error." } };
    }
  };

  if (fix === "safe") {
    const blocks: Block[] = [
      { text: "SELECT * FROM users WHERE", ink: "site" }, { text: "name = ? AND password = ?", ink: "site", row: true },
      { text: "1st ?", ink: "site", row: true }, { text: name || "(empty)", ink: "data" },
      { text: "2nd ?", ink: "site", row: true }, { text: password || "(empty)", ink: "data" },
    ];
    return finish(blocks, SAFE, [name, password], false, "The sentence is finished before your text arrives. Your text travels beside it.");
  }

  const clean = (s: string) => (fix === "strip" ? s.replace(/'/g, "") : s);
  let line = "";
  const yours: boolean[] = [];
  const write = (text: string, mine = false) => {
    line += text;
    for (let i = 0; i < text.length; i++) yours.push(mine);
  };
  write("SELECT * FROM users WHERE name = '");
  write(clean(name), true);
  write("' AND password = '");
  write(clean(password), true);
  write("'");

  let brokenAt = -1;
  try {
    query(line, PEOPLE);
  } catch (error) {
    if (!(error instanceof SqlError)) throw error;
    // Point at the last piece when the line just stops
    brokenAt = Math.min(error.at, line.length - 1);
  }
  const blocks = blocksOf(line, yours, brokenAt), attack = blocks.some((b) => b.ink === "code");
  return finish(blocks, line, [], attack,
    fix === "strip" ? "The website throws away every quote mark, then glues your text in."
      : brokenAt >= 0 ? "Your quote mark doesn't fit. The sentence falls apart."
      : attack ? "Your quote mark ended the name early. Everything red is now part of the command."
        : "The website glues your text into its own sentence.");
}

const GUESS = "guess";

const lab: RoomLab = {
  id: "sql-injection",
  title: "SQL injection",
  about: "Log in without a password by typing instructions where the website expects a name. Then close the hole.",
  records: PEOPLE.map((p) => [p.name, p.secret]),
  fields: ["Name", "Password"],
  fixes: [
    { id: "glue", code: `query("… WHERE name = '" + name + "' AND …")`, verdict: "Still open. The website keeps gluing your text into the command." },
    { id: "strip", code: `name = name.replaceAll("'", "")`, verdict: "It stopped this attack. But nobody called O'Brien can log in now, and a number field needs no quote marks to break. Keep text and command apart instead." },
    { id: "safe", code: `query("… WHERE name = ? AND password = ?", [name, password])`, verdict: "Closed." },
  ],
  run,
  missions: [
    {
      tab: "Log in", title: "Log in like anyone else",
      text: "You know alice's password: catnip. Send it and follow the command: the website builds a sentence, and the cat checks every record against it.",
      fields: ["alice", "catnip"], answer: ["alice", "catnip"],
      hints: ["Name alice, password catnip, then Send."],
      learned: "The website asked: which records have this name and this password? One record passed, so you are in. Your text sat in an amber block, and the cat only compared it.",
      done: (r) => r.user === "alice" && !r.attack,
    },
    {
      tab: "Break it", title: "Make it trip over a quote",
      text: "Now you don't know the password. In the command, quote marks show where a text starts and ends. What happens if your name has one in it?",
      fields: ["alice", GUESS], answer: ["alice'", GUESS],
      hints: ["Watch the blocks while you type.", "Put a single quote mark ' after alice."],
      learned: "Two quote marks in a row count as one quote inside a text. So the name never ended: it swallowed the password check, and the rest made no sense. To a hacker, this error is a sign: the site mixes what you type with its commands.",
      done: (r) => !!r.error,
    },
    {
      tab: "Skip it", title: "Get in without the password",
      text: "After your quote mark, you are writing the command. In SQL, two dashes mean: ignore the rest of this line. What would you like the cat to ignore?",
      fields: ["alice'", GUESS], answer: ["alice' --", GUESS],
      hints: ["The password check comes after the name.", "Type alice' and then --"],
      learned: "The dashes turned the password check into a note nobody reads. What was left is a correct question: is there a record named alice? There is, so you are in.",
      done: (r) => r.user === "alice" && r.attack,
      miss: (r) => (r.error ? "Still broken. The leftover part has to be ignored." : ""),
    },
    {
      tab: "Take all", title: "Open every record",
      text: "The cat opens each record that passes the check. OR means: one of the two is enough. Write something that is true for everybody.",
      fields: ["", GUESS], answer: ["' OR 1=1 --", GUESS],
      hints: ["1=1 is always true.", "End the name with ', then write OR 1=1, then --"],
      learned: "1=1 is true for every record, so all four opened. Login pages take the first one, and the first account on a site is often the admin. One text box gave away the whole table.",
      done: (r) => r.rows.length > 0 && r.rows.every((row) => row.hit),
      miss: (r, [name]) => (!r.error && / or /i.test(name) && !/--|#/.test(name) ? "AND is worked out before OR, so the password check still counts. Make the cat ignore it." : ""),
    },
    {
      tab: "Alone", title: "Now without help: be bibek",
      text: "Log in as bibek. You don't know his password, and there is more than one way in.",
      fields: ["", GUESS], answer: ["bibek' --", GUESS],
      hints: ["You did this for alice two missions ago.", "Another way: ' OR name='bibek' --"],
      learned: "That was your own attack. You ended the text, wrote the command you wanted and switched off the rest. That is what an SQL injection is.",
      done: (r) => r.user === "bibek",
      miss: (r) => (r.user && r.user !== "bibek" ? `You are in, but as ${r.user}. The login takes the first record that passes.` : ""),
    },
    {
      tab: "Fix it", title: "Close the hole",
      text: "You are the developer now. Pick the code that stops the attack for good, then send the attack again to test it.",
      fields: ["' OR 1=1 --", GUESS], answer: ["' OR 1=1 --", GUESS], fixAnswer: "safe",
      hints: ["Which one never mixes your text with the command?", "The question marks are places. The text is sent separately."],
      learned: "The command was finished before your text arrived, so nothing you type can change it. The cat just looked for somebody with that very odd name.",
      done: (r, [name, password], fix) => fix === "safe" && /'/.test(name + password) && !r.user,
      miss: (_, [name, password], fix) => (fix === "safe" && !/'/.test(name + password) ? "Good choice. Now test it with an attack." : ""),
    },
  ],
  takeaways: [
    "A text box becomes dangerous when a site mixes what you type with its own commands.",
    "To find it, type a quote mark and watch for an error.",
    "The fix is a query with places for the text, called a prepared statement. Removing characters is not enough.",
  ],
  challenge: { title: "Inject Me?", href: "/problems/677bebf19644bd068fd19fec" },
};

export default lab;
