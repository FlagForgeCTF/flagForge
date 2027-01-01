import type { Block, Result, RoomLab, Rules } from "./types";

const ME = "alice";
export const PAGES = [
  { owner: "admin", secret: "door code 4471" },
  { owner: ME, secret: "buys red pens" },
  { owner: "bibek", secret: "owes Rs 200" },
  { owner: "maya", secret: "off on Friday" },
];

/** base64 back to text, or "" when it isn't base64. */
const plain = (text: string) => {
  try {
    return atob(text);
  } catch {
    return "";
  }
};

interface Page {
  owner: string;
  secret: string;
}

function run(pages: Page[], [typed]: string[], fix: string): Result {
  const me = pages[1].owner;
  const asked = typed.trim(), number = fix === "disguise" ? plain(asked) : asked, checks = fix === "owner";
  const id = /^\d{1,9}$/.test(number) ? Number(number) : 0, page = pages[id - 1];
  const open = !!page && (!checks || page.owner === me), attack = open && page.owner !== me;
  const broken = !/^\d{1,9}$/.test(number);

  const blocks: Block[] = [{ text: "SELECT * FROM accounts", ink: "site" }, { text: "WHERE id =", ink: "site" }];
  blocks.push({ text: number || asked || "(empty)", ink: attack || broken ? "code" : "data", ...(broken && { broken }) });
  if (fix === "disguise" && !broken) blocks.push({ text: "turned back from", ink: "site", row: true }, { text: asked, ink: "data" });
  blocks.push(checks ? { text: `AND owner = '${me}'`, ink: "site", row: true } : { text: `signed in as ${me}`, ink: "gone", row: true });

  const site = broken ? "The website expects a number here."
    : checks ? "The website adds who is asking. That part comes from your login, so you can't type it."
      : fix === "disguise" ? "The website turns your text back into a number. It still doesn't use who you are."
        : attack ? `The website knows you are ${me}, but it never uses that. Any number will do.`
          : "The website looks for the number you sent. It knows who you are, but leaves that out.";
  if (broken) return { blocks, rows: [], error: "not a number", user: "", attack: false, story: { site, cat: "I can't read this: that isn't a page number.", answer: "The page shows an error." } };

  return {
    blocks, error: "", attack, user: open ? page.owner : "",
    rows: pages.map((_, i) => {
      const fits = i + 1 === id;
      return { hit: fits && open, why: `id = ${id}: ${fits ? "yes" : "no"}${checks && fits ? `, owner = ${me}: ${open ? "yes" : "no"}` : ""}` };
    }),
    story: {
      site,
      cat: !page ? `There is no page ${id}.` : !open ? `Page ${id} isn't ${me}'s. It stays shut.` : attack ? `Page ${id}? Nobody told me to check who asks. Here you go.` : `Page ${id}. Here you go.`,
      answer: !open ? "Not found. The website shows you nothing." : attack ? `You are reading ${page.owner}'s page. It isn't yours.` : "Your own page.",
    },
  };
}

/** How a site with this hole behaves, for any four pages. The visitor is logged in as the owner of page 2. */
export const idorRules = (pages: Page[]): Rules => ({
  records: pages.map(({ owner, secret }, i) => [`${i + 1} ${owner}`, secret]),
  fields: ["Page"],
  fixes: [
    { id: "login", code: "if (!user) return login()", verdict: "Still open. It checks that somebody is logged in, not whose page they ask for." },
    { id: "disguise", code: "id = atob(id) // Mg== is 2", verdict: "The plain number is refused now, but MQ== still opens page 1. Hiding a number is not a lock." },
    { id: "owner", code: 'query("… WHERE id = ? AND owner = ?", [id, user.name])', verdict: "Closed." },
  ],
  run: (fields, fix) => run(pages, fields, fix),
});

const lab: RoomLab = {
  id: "idor",
  title: "Someone else's page",
  about: "Change one number in an address and read what belongs to another person. Hackers call this hole IDOR.",
  ...idorRules(PAGES),
  steps: [
    {
      kind: "read", tab: "Numbers", chapter: "Whose page is it?", title: "Every record has a number", view: "room",
      text: [
        "A website keeps your orders, messages and bills as records, and gives each one a number. To show you one, it needs that number back.",
        "Look at the address bar of almost any site and you will find one: `/account/2`, `/invoice?id=8841`.",
      ],
      fields: ["2"],
    },
    {
      kind: "read", tab: "Two questions", title: "Logged in is not the same as allowed", view: "site",
      text: [
        "A safe website asks two questions. Who are you? And: may you see this? The login answers only the first.",
        "Look at the grey block. The website knows you are alice. But it is crossed out, because the command never uses it.",
      ],
      fields: ["2"],
    },
    {
      kind: "do", tab: "Your page", title: "Open your own page",
      text: "You are logged in as alice, and your page is number 2. Send it and follow it to the cat.",
      fields: ["2"], answer: ["2"],
      hints: ["Leave the 2 and press Send."],
      learned: "The cat opened the record with number 2, and it happens to be yours. Look at the grey block: the website knew you were alice, but never told the cat.",
      done: (r) => r.user === ME,
    },
    {
      kind: "ask", tab: "Guess", chapter: "Change the number", title: "What if you ask for page 4?", view: "room",
      text: "You are still alice. Page 4 belongs to maya. The website shows you no link to it, but you ask for it anyway. What happens?",
      fields: ["4"],
      options: [
        { text: "The website logs you out", why: "Why would it? For the website this is a normal request from somebody who is logged in." },
        { text: "The cat refuses, because you aren't maya", why: "It would, if somebody told it who is asking. Look at the command again at stop 2." },
        { text: "The cat opens maya's page", right: true, why: "Right. The command only says: number 4. Nobody mentioned you, so the cat can't object." },
      ],
    },
    {
      kind: "do", tab: "Change it", title: "Read someone else's page",
      text: "Now you. Ask for any page that isn't yours.",
      fields: ["2"], answer: ["3"],
      hints: ["There are four records.", "Type 3 in place of 2."],
      learned: "You didn't break anything. You asked a normal question about somebody else's record, and nobody checked if it was yours. This hole is called IDOR: insecure direct object reference.",
      done: (r) => r.attack,
      miss: (r) => (r.user === ME ? "That is your own page. Ask for a number that isn't yours." : r.error ? "" : "There are only four pages."),
    },
    {
      kind: "do", tab: "The admin", title: "Find the admin",
      text: "Numbers that count up are easy to guess. Most sites give them out in order, from the first account made. Who made the first account?",
      fields: ["3"], answer: ["1"],
      hints: ["The people who build a site sign up first.", "Ask for the lowest number."],
      learned: "Number 1 is often the admin. A real attacker doesn't guess: a small script asks for 1, 2, 3 and so on, and saves every page it gets.",
      done: (r) => r.user === "admin",
      miss: (r) => (r.attack ? `That is ${r.user}'s page. The admin was here before them.` : ""),
    },
    {
      kind: "read", tab: "First American", title: "It happened: First American, 2019", view: "answer",
      text: [
        "First American, a large American insurer of house sales, put its documents online with a number in each link. Change the number and you saw somebody else's. You didn't even have to log in.",
        "About 885 million files were open this way, some with bank account and social security numbers. No tools, no code: just counting.",
      ],
      source: { name: "Krebs on Security", href: "https://krebsonsecurity.com/2019/05/first-american-financial-corp-leaked-hundreds-of-millions-of-title-insurance-records/" },
      fields: ["1"],
    },
    {
      kind: "read", tab: "base64", chapter: "Hiding is not a lock", title: "A number in disguise", view: "site",
      text: [
        "Some developers hide the number instead of checking it. Here page 2 is called `Mg==`. It looks secret, but it is base64: the same text written with other letters.",
        "There is no key. Anyone can turn it back, and every browser can do it: `atob(\"Mg==\")` gives 2, and `btoa(\"2\")` gives Mg==.",
      ],
      fields: ["Mg=="], fix: "disguise",
    },
    {
      kind: "do", tab: "Disguise", title: "See through the disguise",
      text: "Open bibek's page, number 3. This website only takes the disguised form, so you have to write it that way.",
      fields: ["Mg=="], fix: "disguise", answer: ["Mw=="],
      hints: ["You need the base64 form of 3.", 'Press F12, open the console and type btoa("3").', "3 is written Mw=="],
      learned: "Base64 has no key and no secret, so it hides nothing. Long random numbers are harder to guess, but they leak through links and emails. The missing check is still missing.",
      done: (r, _, fix) => r.user === "bibek" && fix === "disguise",
      miss: (r) => (r.error ? "The website can't turn that back into a number. Write the 3 in base64." : r.attack ? `It works, but that is ${r.user}'s page. You want number 3.` : ""),
    },
    {
      kind: "ask", tab: "Whose name", chapter: "Close the hole", title: "Where should the owner's name come from?", view: "room",
      text: "You are the developer now. The command should also check the owner. Where do you get the name of the person who asks?",
      fields: ["1"], fix: "owner",
      options: [
        { text: "From the address, next to the number", why: "Then an attacker changes both. Anything in the address can be edited." },
        { text: "From a hidden field in the page", why: "Hidden only means you don't see it. Press F12 and you can change it like any other field." },
        { text: "From the login the server keeps", right: true, why: "Right. It is the one thing the visitor can't type. Watch what the cat does with the admin's page now." },
      ],
    },
    {
      kind: "read", tab: "Both", title: "The right number and the right owner", view: "cat",
      text: [
        "Now the command asks for two things: number 2, and owner alice. Your own page still opens, so nothing breaks for honest people.",
        "Every page, every download and every button that changes something needs this check. One forgotten place is enough.",
      ],
      fields: ["2"], fix: "owner",
    },
    {
      kind: "do", tab: "Fix it", title: "Close the hole",
      text: "Pick the code that stops the attack for good, then ask for the admin's page again to test it.",
      fields: ["1"], answer: ["1"], fixAnswer: "owner",
      hints: ["Which one looks at whose page it is?", "The owner has to come from the login, not from the address."],
      learned: "Now the cat needs two things to be true: the right number and the right owner. You control the number, but the owner comes from your login. Your own page 2 still opens.",
      done: (r, [page], fix) => fix === "owner" && !r.error && !r.user && Number(page) <= PAGES.length && Number(page) > 0,
      miss: (_, __, fix) => (fix === "owner" ? "Good choice. Now test it with a page that isn't yours." : ""),
    },
  ],
  takeaways: [
    "Being logged in is not enough. Check for every record whether this person may see it.",
    "To find this hole, change a number in an address or a request and see whose data comes back.",
    "Hiding or disguising a number is not a check. Test it on the server, every time.",
  ],
  challenge: { title: "IDOR?", href: "/problems/677beb989644bd068fd19fea" },
};

export default lab;
