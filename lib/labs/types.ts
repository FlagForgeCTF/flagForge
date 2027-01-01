/** What every lab in the 3D room hands to the page. See lib/labs/README.md. */

// site: written by the website. data: your text, read as text. code: your text, obeyed. gone: ignored.
export type Ink = "site" | "data" | "code" | "gone";

export interface Block {
  text: string;
  ink: Ink;
  /** The piece that makes no sense: it shakes */
  broken?: boolean;
  /** Starts a new row of blocks */
  row?: boolean;
}

export interface RowCheck {
  hit: boolean;
  why: string;
}

export interface Result {
  blocks: Block[];
  /** One per record, in order. Empty when the line could not be read */
  rows: RowCheck[];
  error: string;
  /** Whose record you got, or "" */
  user: string;
  /** You got what you should not: things turn red */
  attack: boolean;
  /** One line for each stop: the website, the cat, the answer */
  story: { site: string; cat: string; answer: string };
}

export interface Fix {
  id: string;
  code: string;
  /** Said after an attack was sent against it */
  verdict: string;
}

export interface Mission {
  tab: string;
  title: string;
  text: string;
  fields: string[];
  hints: string[];
  /** What "Show me" types */
  answer: string[];
  /** The code the website runs in this mission. The first of `fixes` when left out */
  fix?: string;
  /** Last mission only: the fix that closes the hole */
  fixAnswer?: string;
  /** Shown once it is done: what happened and why */
  learned: string;
  done: (result: Result, fields: string[], fix: string) => boolean;
  /** A nudge when a try misses the goal */
  miss?: (result: Result, fields: string[], fix: string) => string;
}

export interface RoomLab {
  id: string;
  title: string;
  /** For the list of labs and for search engines */
  about: string;
  /** What the cat guards: four of them, the cabinet has four drawers */
  records: [name: string, secret: string][];
  fields: string[];
  /** The first one is the code as it stands, with the hole in it. The last mission lets you choose */
  fixes: Fix[];
  missions: Mission[];
  /** What really happens with the typed text. The only code a lab needs */
  run: (fields: string[], fix: string) => Result;
  takeaways: string[];
  challenge: { title: string; href: string };
}
