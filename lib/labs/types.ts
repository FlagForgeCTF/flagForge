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

/** Where the camera stands */
export type View = "room" | "you" | "site" | "cat" | "answer";

interface StepParts {
  /** Short name for the list of steps. Progress is saved under it, so each one is used once per lab */
  tab: string;
  /** Starts a new chapter with this name */
  chapter?: string;
  title: string;
  /** One paragraph, or several. `backticks` mark code */
  text: string | string[];
  /** What stands in the form, and so what the room shows */
  fields: string[];
  /** The code the website runs in this step. The first of `fixes` when left out */
  fix?: string;
}

/** Explains one idea while the room shows it */
export interface Read extends StepParts {
  kind: "read";
  view: View;
  /** For a true story: where the facts come from */
  source?: { name: string; href: string };
}

/** Say what you think happens. The right answer plays it in the room */
export interface Ask extends StepParts {
  kind: "ask";
  view: View;
  options: { text: string; why: string; right?: boolean }[];
  /** The stop to watch after the right answer. The cat when left out */
  show?: View;
}

/** Your turn: type it yourself */
export interface Mission extends StepParts {
  kind: "do";
  hints: string[];
  /** What "Show me" types */
  answer: string[];
  /** Last step only: the fix that closes the hole */
  fixAnswer?: string;
  /** Shown once it is done: what happened and why */
  learned: string;
  done: (result: Result, fields: string[], fix: string) => boolean;
  /** A nudge when a try misses the goal */
  miss?: (result: Result, fields: string[], fix: string) => string;
}

export type Step = Read | Ask | Mission;

/** How one kind of hole behaves: the only code a lab needs */
export interface Rules {
  /** What the cat guards: four of them, the cabinet has four drawers */
  records: [name: string, secret: string][];
  fields: string[];
  /** The first one is the code as it stands, with the hole in it. The last step lets you choose */
  fixes: Fix[];
  /** What really happens with the typed text */
  run: (fields: string[], fix: string) => Result;
}

export interface RoomLab extends Rules {
  id: string;
  title: string;
  /** For the list of labs and for search engines */
  about: string;
  /** The lesson, in order. The last one is a `do` with a `fixAnswer` */
  steps: Step[];
  takeaways: string[];
  challenge?: { title: string; href: string };
}
