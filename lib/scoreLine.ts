export interface Solve {
  t: string;
  points: number;
}

/**
 * Score after every solve, ending exactly at `total`.
 * What a challenge pays falls as more people solve it and hints cost points, so the recorded solves add up to more than
 * the score of today. Each solve keeps its share of today's score, so the line never climbs past it and drops back.
 */
export function scoreLine(solves: Solve[], total: number) {
  const sum = solves.reduce((all, s) => all + s.points, 0);
  let score = 0;
  return sum > 0
    ? solves.map((s) => {
        score += s.points;
        return { t: new Date(s.t).getTime(), score: Math.round((score / sum) * total) };
      })
    : [];
}

/** The score at a moment: that of the last solve before it. */
export const scoreAt = (line: { t: number; score: number }[], t: number) => line.findLast((p) => p.t <= t)?.score ?? 0;
