import type { Block, Result, RoomLab } from "./types";

const ME = "alice";
const PAGES = [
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

function run([typed]: string[], fix: string): Result {
  const asked = typed.trim(), number = fix === "disguise" ? plain(asked) : asked, checks = fix === "owner";
  const id = /^\d{1,9}$/.test(number) ? Number(number) : 0, page = PAGES[id - 1];
  const open = !!page && (!checks || page.owner === ME), attack = open && page.owner !== ME;
  const broken = !/^\d{1,9}$/.test(number);

  const blocks: Block[] = [{ text: "SELECT * FROM accounts", ink: "site" }, { text: "WHERE id =", ink: "site" }];
  blocks.push({ text: number || asked || "(empty)", ink: attack || broken ? "code" : "data", ...(broken && { broken }) });
  if (fix === "disguise" && !broken) blocks.push({ text: "turned back from", ink: "site", row: true }, { text: asked, ink: "data" });
  blocks.push(checks ? { text: `AND owner = '${ME}'`, ink: "site", row: true } : { text: `signed in as ${ME}`, ink: "gone", row: true });

  const site = broken ? "The website expects a number here."
    : checks ? "The website adds who is asking. That part comes from your login, so you can't type it."
      : fix === "disguise" ? "The website turns your text back into a number. It still doesn't use who you are."
        : attack ? `The website knows you are ${ME}, but it never uses that. Any number will do.`
          : "The website looks for the number you sent. It knows who you are, but leaves that out.";
  if (broken) return { blocks, rows: [], error: "not a number", user: "", attack: false, story: { site, cat: "I can't read this: that isn't a page number.", answer: "The page shows an error." } };

  return {
    blocks, error: "", attack, user: open ? page.owner : "",
    rows: PAGES.map((_, i) => {
      const fits = i + 1 === id;
      return { hit: fits && open, why: `id = ${id}: ${fits ? "yes" : "no"}${checks && fits ? `, owner = ${ME}: ${open ? "yes" : "no"}` : ""}` };
    }),
    story: {
      site,
      cat: !page ? `There is no page ${id}.` : !open ? `Page ${id} isn't ${ME}'s. It stays shut.` : attack ? `Page ${id}? Nobody told me to check who asks. Here you go.` : `Page ${id}. Here you go.`,
      answer: !open ? "Not found. The website shows you nothing." : attack ? `You are reading ${page.owner}'s page. It isn't yours.` : "Your own page.",
    },
  };
}

const lab: RoomLab = {
  id: "idor",
  title: "Someone else's page",
  about: "Change one number in an address and read what belongs to another person. Hackers call this hole IDOR.",
  records: PAGES.map(({ owner, secret }, i) => [`${i + 1} ${owner}`, secret]),
  fields: ["Page"],
  fixes: [
    { id: "login", code: "if (!user) return login()", verdict: "Still open. It checks that somebody is logged in, not whose page they ask for." },
    { id: "disguise", code: "id = atob(id) // Mg== is 2", verdict: "The plain number is refused now, but MQ== still opens the admin's page. Hiding a number is not a lock." },
    { id: "owner", code: 'query("… WHERE id = ? AND owner = ?", [id, user.name])', verdict: "Closed." },
  ],
  run,
  missions: [
    {
      tab: "Your page", title: "Open your own page",
      text: "You are logged in as alice, and your page is number 2. Real sites put this number in the address, like /account/2. Send it and follow it.",
      fields: ["2"], answer: ["2"],
      hints: ["Leave the 2 and press Send."],
      learned: "The cat opened the record with number 2, and it happens to be yours. Look at the grey block: the website knew you were alice, but never told the cat.",
      done: (r) => r.user === ME,
    },
    {
      tab: "Change it", title: "Read someone else's page",
      text: "The website shows you a link to your page only. But the number sits in the address, and you can change an address. Ask for another page.",
      fields: ["2"], answer: ["3"],
      hints: ["There are four records.", "Type 3 in place of 2."],
      learned: "You didn't break anything. You asked a normal question about somebody else's record, and nobody checked if it was yours. This hole is called IDOR: insecure direct object reference.",
      done: (r) => r.attack,
      miss: (r) => (r.user === ME ? "That is your own page. Ask for a number that isn't yours." : r.error ? "" : "There are only four pages."),
    },
    {
      tab: "The admin", title: "Find the admin",
      text: "Numbers that count up are easy to guess. Most sites give them out in order, from the first account made. Who made the first account?",
      fields: ["3"], answer: ["1"],
      hints: ["The people who build a site sign up first.", "Ask for the lowest number."],
      learned: "Number 1 is often the admin. A real attacker doesn't guess: a small script asks for 1, 2, 3 and so on, and saves every page it gets.",
      done: (r) => r.user === "admin",
      miss: (r) => (r.attack ? `That is ${r.user}'s page. The admin was here before them.` : ""),
    },
    {
      tab: "Disguise", title: "See through the disguise",
      text: "The developer hid the numbers. Your page 2 is now called Mg==. That is base64: another way to write the same text. Open bibek's page, number 3.",
      fields: ["Mg=="], fix: "disguise", answer: ["Mw=="],
      hints: ["Two equals signs at the end often mean base64. Anyone can write it and read it.", 'Press F12, open the console and type btoa("3").', "3 is written Mw=="],
      learned: "Base64 has no key and no secret, so it hides nothing. Long random numbers are harder to guess, but they leak through links and emails. The missing check is still missing.",
      done: (r, _, fix) => r.user === "bibek" && fix === "disguise",
      miss: (r) => (r.error ? "The website can't turn that back into a number. Write the 3 in base64." : r.attack ? `It works, but that is ${r.user}'s page. You want number 3.` : ""),
    },
    {
      tab: "Fix it", title: "Close the hole",
      text: "You are the developer now. Pick the code that stops the attack for good, then ask for the admin's page again to test it.",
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
