import type { Block, Result, RoomLab, Rules } from "./types";
import { query, SqlError, tokenize, type Row } from "./sql";

export const PEOPLE: Row[] = [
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

function run(people: Row[], [name, password]: string[], fix: string): Result {
  const finish = (blocks: Block[], line: string, params: string[], attack: boolean, site: string): Result => {
    try {
      const rows = query(line, people, params), hits = people.filter((_, i) => rows[i].hit), user = hits[0]?.name ?? "";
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
    return finish(blocks, SAFE, [name, password], false, "The command is finished before your text arrives. Your text travels beside it.");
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
    query(line, people);
  } catch (error) {
    if (!(error instanceof SqlError)) throw error;
    // Point at the last piece when the line just stops
    brokenAt = Math.min(error.at, line.length - 1);
  }
  const blocks = blocksOf(line, yours, brokenAt), attack = blocks.some((b) => b.ink === "code");
  return finish(blocks, line, [], attack,
    fix === "strip" ? "The website throws away every quote mark, then glues your text in."
      : brokenAt >= 0 ? "Your quote mark doesn't fit. The command falls apart."
      : attack ? "Your quote mark ended the name early. Everything red is now part of the command."
        : "The website glues your text into its own command.");
}

/** How a login with this hole behaves, for any four accounts. */
export const sqlRules = (people: Row[]): Rules => ({
  records: people.map((p) => [p.name, p.secret]),
  fields: ["Name", "Password"],
  fixes: [
    { id: "glue", code: `query("… WHERE name = '" + name + "' AND …")`, verdict: "Still open. The website keeps gluing your text into the command." },
    { id: "strip", code: `name = name.replaceAll("'", "")`, verdict: "It stopped this attack. But nobody called O'Brien can log in now, and a number field needs no quote marks to break. Keep text and command apart instead." },
    { id: "safe", code: `query("… WHERE name = ? AND password = ?", [name, password])`, verdict: "Closed." },
  ],
  run: (fields, fix) => run(people, fields, fix),
});

const GUESS = "guess";

const lab: RoomLab = {
  id: "sql-injection",
  title: "SQL injection",
  about: "Log in without a password by typing instructions where the website expects a name. Then close the hole.",
  ...sqlRules(PEOPLE),
  steps: [
    {
      kind: "read", tab: "Who is who", chapter: "How a login works", title: "Three things behind every login", view: "room",
      text: [
        "You type a name and a password. The website takes them, but it doesn't know who you are. It has to ask.",
        "It asks the database, the place where all accounts are kept. Here that is the cat. It sits on four records and opens the ones that fit the question.",
      ],
      fields: ["alice", "catnip"],
    },
    {
      kind: "read", tab: "The command", title: "The website writes a command", view: "site",
      text: [
        "The question is written in a language called SQL. Read it aloud: find everything in `users` where the name is alice and the password is catnip.",
        "The grey blocks were written by the developer, long ago. The amber ones are what you typed just now. The website glues them into one line.",
      ],
      fields: ["alice", "catnip"],
    },
    {
      kind: "do", tab: "Log in", title: "Log in like anyone else",
      text: "You are alice, and your password is catnip. Send it, then follow the command to the cat. It checks all four records, one by one.",
      fields: ["alice", "catnip"], answer: ["alice", "catnip"],
      hints: ["Name alice, password catnip, then Send."],
      learned: "The website asked: which records have this name and this password? One record passed, so you are in. Your text sat in an amber block, and the cat only compared it.",
      done: (r) => r.user === "alice" && !r.attack,
    },
    {
      kind: "ask", tab: "AND", title: "What does the cat do now?", view: "site",
      text: "bibek is a real account, but catnip is alice's password. AND stands between the two checks. How many records open?",
      fields: ["bibek", "catnip"],
      options: [
        { text: "One: bibek's", why: "His name fits, but catnip isn't his password. AND wants both." },
        { text: "Two: bibek's and alice's", why: "Each of them fits only half. AND wants both halves in the same record." },
        { text: "None", right: true, why: "Right. AND means both must be true in the same record. Watch the cat check each one." },
      ],
    },
    {
      kind: "read", tab: "Quotes", chapter: "Break the command", title: "Quote marks are fences", view: "site",
      text: [
        "How does the cat know where your text stops? By the quote marks: `'alice'`. Everything between two of them is text to compare. Everything outside is an order to follow.",
        "The website puts those fences around your text. But what if you bring a quote mark of your own?",
      ],
      fields: ["alice", GUESS],
    },
    {
      kind: "do", tab: "Break it", title: "Make it trip over a quote",
      text: "From now on you don't know the password. Put a quote mark in the name and see what it does to the command.",
      fields: ["alice", GUESS], answer: ["alice'", GUESS],
      hints: ["Watch the blocks while you type.", "Put a single quote mark ' after alice."],
      learned: "Two quote marks in a row count as one quote inside a text. So the name never ended: it swallowed the password check, and the rest made no sense. To a hacker, this error is a sign: the site mixes what you type with its commands.",
      done: (r) => !!r.error,
    },
    {
      kind: "read", tab: "Two dashes", title: "Two dashes switch off the rest", view: "site",
      text: [
        "An error proves the hole, but it doesn't let you in. You need a command that still makes sense.",
        "In SQL, `--` starts a note for humans. The cat skips everything after it. Look at what is left here: find the user named admin. The password check is crossed out.",
      ],
      fields: ["admin' --", GUESS],
    },
    {
      kind: "do", tab: "Skip it", title: "Get in without the password",
      text: "You have seen it done to the admin. Now get into alice's account without her password.",
      fields: ["alice'", GUESS], answer: ["alice' --", GUESS],
      hints: ["End the name with a quote mark, then switch off the rest.", "Type alice' and then --"],
      learned: "The dashes turned the password check into a note nobody reads. What was left is a correct question: is there a record named alice? There is, so you are in.",
      done: (r) => r.user === "alice" && r.attack,
      miss: (r) => (r.error ? "Still broken. The leftover part has to be ignored." : ""),
    },
    {
      kind: "ask", tab: "Passwords", title: "Would a stronger password help?", view: "site",
      text: "Say alice had a password of 40 random characters. Would that have kept you out?",
      fields: ["alice' --", GUESS],
      options: [
        { text: "Yes, nobody can guess that", why: "You never guessed. Look at the crossed out part: was the password read at all?" },
        { text: "No", right: true, why: "Right. The cat never compared the password, so it doesn't matter how good it is. The website has to fix this, not alice." },
      ],
    },
    {
      kind: "read", tab: "OR", chapter: "Take everything", title: "OR: one of the two is enough", view: "cat",
      text: [
        "AND wants both sides to be true. OR is happy with one.",
        "Here nobody is called x, so the first half is never true. But the second half is true for maya, so her record opens. You choose what stands after OR.",
      ],
      fields: ["x' OR name = 'maya' --", GUESS],
    },
    {
      kind: "do", tab: "Take all", title: "Open every record",
      text: "Write something after OR that is true for every record, whatever is in it.",
      fields: ["x", GUESS], answer: ["' OR 1=1 --", GUESS],
      hints: ["1=1 is always true.", "End the name with ', then write OR 1=1, then --"],
      learned: "1=1 is true for every record, so all four opened. Login pages take the first one, and the first account on a site is often the admin. One text box gave away the whole table.",
      done: (r) => r.rows.length > 0 && r.rows.every((row) => row.hit),
      miss: (r, [name]) => (!r.error && / or /i.test(name) && !/--|#/.test(name) ? "AND is worked out before OR, so the password check still counts. Make the cat ignore it." : ""),
    },
    {
      kind: "do", tab: "Alone", title: "Now without help: be bibek",
      text: "Log in as bibek. This time nobody shows you how, and there is more than one way in.",
      fields: ["x", GUESS], answer: ["bibek' --", GUESS],
      hints: ["You did this for alice. The same way works here.", "Another way: ' OR name='bibek' --"],
      learned: "That was your own attack. You ended the text, wrote the command you wanted and switched off the rest. That is what an SQL injection is.",
      done: (r) => r.user === "bibek",
      miss: (r) => (r.user && r.user !== "bibek" ? `You are in, but as ${r.user}. The login takes the first record that passes.` : ""),
    },
    {
      kind: "read", tab: "TalkTalk", title: "It happened: TalkTalk, 2015", view: "answer",
      text: [
        "TalkTalk, a British phone company, had three old web pages it had forgotten about. In October 2015, attackers used this same trick on them.",
        "They got into the details of 156,959 customers, 15,656 of them with bank account numbers. TalkTalk was fined 400,000 pounds. The fix had been known for years.",
      ],
      source: { name: "the UK's data protection office", href: "https://ico.org.uk/about-the-ico/media-centre/talktalk-cyber-attack-how-the-ico-investigation-unfolded/" },
      fields: ["' OR 1=1 --", GUESS],
    },
    {
      kind: "ask", tab: "Cleaning", chapter: "Close the hole", title: "Just throw away the quote marks?", view: "site",
      text: "You are the developer now. This website removes every quote mark before it builds the command. Is that a good fix?",
      fields: ["' OR 1=1 --", GUESS], fix: "strip", show: "site",
      options: [
        { text: "Yes, no quote mark means no attack", why: "It stops this one. But some fields, like a number, have no quotes around them, so there an attack needs none. And what about a customer called O'Brien?" },
        { text: "No", right: true, why: "Right. It breaks real names like O'Brien and misses fields without quotes. You would have to get every field right, forever. An attacker needs one you forgot." },
      ],
    },
    {
      kind: "read", tab: "Places", title: "Send the text beside the command", view: "site",
      text: [
        "The real fix is simple. Write the command with a `?` where the text belongs, and send the text separately.",
        "The cat reads the command first. By the time your text arrives, the command is finished. Quote marks and dashes are now just odd letters in an odd name. This is called a prepared statement.",
      ],
      fields: ["' OR 1=1 --", GUESS], fix: "safe",
    },
    {
      kind: "do", tab: "Fix it", title: "Close the hole",
      text: "Pick the code that stops the attack for good, then send the attack again to test it.",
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
