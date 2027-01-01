/** How far someone got, kept in their own browser because labs need no account. */
export interface Progress {
  /** Steps done, by `tab` */
  done: string[];
  /** The step they were on */
  at: string;
}

const KEY = "flagforge-labs";

const all = (): Record<string, Progress> => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
};

export const readProgress = (lab: string): Progress => {
  const saved = all()[lab];
  return { done: Array.isArray(saved?.done) ? saved.done : [], at: String(saved?.at ?? "") };
};

export const saveProgress = (lab: string, progress: Progress) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...all(), [lab]: progress }));
  } catch {
    // Storage is blocked or full: the lab still works, it just starts over next time
  }
};
