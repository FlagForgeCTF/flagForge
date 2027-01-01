// A small, real reader of `SELECT * FROM users WHERE ...`. Attacks are worked out, not recognised, so ones nobody planned work too.

type Value = string | number | boolean | null;
export type Row = Record<string, string>;
interface Token {
  type: "word" | "text" | "number" | "sign" | "comment" | "bad";
  text: string;
  at: number;
}
type Check = (row: Row, seen: string[]) => Value;

export class SqlError extends Error {
  constructor(message: string, public at: number) {
    super(message);
  }
}

const TOKEN = /\s+|(--|#)[^\n]*|'(?:[^']|'')*'(?!')|\d+(?:\.\d+)?|[a-z_]\w*|<>|!=|<=|>=|[=<>(),*;?]/iy;

export function tokenize(line: string): Token[] {
  const out: Token[] = [];
  for (let at = 0; at < line.length; ) {
    TOKEN.lastIndex = at;
    const text = TOKEN.exec(line)?.[0];
    // A quote mark that never closes swallows the rest
    if (!text) {
      out.push({ type: "bad", text: line[at] === "'" ? line.slice(at) : line[at], at });
      at += out[out.length - 1].text.length;
      continue;
    }
    const c = text[0];
    if (c.trim()) out.push({ type: /^(--|#)/.test(text) ? "comment" : c === "'" ? "text" : /\d/.test(c) ? "number" : /[a-z_]/i.test(c) ? "word" : "sign", text, at });
    at += text.length;
  }
  return out;
}

const truthy = (v: Value) => (typeof v === "string" ? parseFloat(v) > 0 : !!v);

function compare(a: Value, sign: string, b: Value): Value {
  if (a === null || b === null) return null;
  const numbers = typeof a !== "string" || typeof b !== "string";
  // Like MySQL: text next to a number is read as a number
  const [x, y] = numbers ? [parseFloat(String(+a || parseFloat(String(a)) || 0)), parseFloat(String(+b || parseFloat(String(b)) || 0))] : [a, b];
  if (sign === "=") return x === y;
  if (sign === "!=" || sign === "<>") return x !== y;
  if (sign === "<") return x < y;
  if (sign === ">") return x > y;
  return sign === "<=" ? x <= y : x >= y;
}

const like = (text: string, pattern: string) =>
  new RegExp(`^${pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".")}$`, "i").test(text);

/** Reads the line once, then checks every row. Throws SqlError where it stops making sense. */
export function query(line: string, rows: Row[], params: string[] = []): { hit: boolean; why: string }[] {
  const tokens = tokenize(line).filter((t) => t.type !== "comment");
  let i = 0, param = 0;
  const peek = () => tokens[i];
  const is = (word: string) => peek()?.text.toUpperCase() === word && peek().type !== "text";
  const fail = (message: string): never => {
    throw new SqlError(message, peek()?.at ?? line.length);
  };
  const take = (word: string) => (is(word) ? !!++i : false);
  const need = (word: string) => take(word) || fail(`expected ${word}`);

  const value = (): Check => {
    const t = peek();
    if (!t) return fail("the line stops too early");
    if (t.type === "bad") return fail(t.text[0] === "'" ? "a quote mark is never closed" : `"${t.text}" means nothing here`);
    if (take("(")) {
      const inner = either();
      need(")");
      return inner;
    }
    i++;
    if (t.type === "text") {
      const text = t.text.slice(1, -1).replace(/''/g, "'");
      return () => text;
    }
    if (t.type === "number") return () => parseFloat(t.text);
    if (t.text === "?") {
      const given = params[param++];
      return () => given;
    }
    const word = t.text.toLowerCase();
    if (word === "true" || word === "false") return () => word === "true";
    if (word === "null") return () => null;
    if (t.type === "word" && rows[0] && word in rows[0]) return (row) => row[word];
    i--;
    return fail(t.type === "word" ? `it doesn't know the word ${t.text}` : `"${t.text}" doesn't belong here`);
  };

  const condition = (): Check => {
    if (take("NOT")) {
      const inner = condition();
      return (row, seen) => !truthy(inner(row, seen));
    }
    const from = peek()?.at ?? 0, left = value(), sign = peek()?.text;
    const label = () => line.slice(from, (tokens[i - 1]?.at ?? 0) + (tokens[i - 1]?.text.length ?? 0)).replace(/password = '[^']*'/, "password matches");
    if (sign && /^(=|!=|<>|<|>|<=|>=)$/.test(sign)) {
      i++;
      const right = value(), text = label();
      return (row, seen) => {
        const answer = compare(left(row, []), sign, right(row, []));
        seen.push(`${text}: ${answer ? "yes" : "no"}`);
        return answer;
      };
    }
    if (take("LIKE")) {
      const right = value(), text = label();
      return (row, seen) => {
        const answer = like(String(left(row, [])), String(right(row, [])));
        seen.push(`${text}: ${answer ? "yes" : "no"}`);
        return answer;
      };
    }
    return left;
  };
  // AND is worked out before OR, as in every real database
  const both = (): Check => {
    const list = [condition()];
    while (take("AND")) list.push(condition());
    return list.length === 1 ? list[0] : (row, seen) => list.map((c) => truthy(c(row, seen))).every(Boolean);
  };
  const either = (): Check => {
    const list = [both()];
    while (take("OR")) list.push(both());
    return list.length === 1 ? list[0] : (row, seen) => list.map((c) => truthy(c(row, seen))).some(Boolean);
  };

  ["SELECT", "*", "FROM", "USERS", "WHERE"].forEach(need);
  const check = either();
  let limit = Infinity;
  if (take("LIMIT")) {
    const t = peek();
    if (t?.type !== "number") return fail("LIMIT needs a number");
    limit = parseInt(t.text);
    i++;
  }
  take(";");
  if (peek()) {
    if (is("UNION")) return fail("UNION is real SQL, but this small cat never learned it");
    fail(peek().type === "bad" ? "a quote mark is never closed" : `"${peek().text}" doesn't belong here`);
  }
  return rows.map((row) => {
    const seen: string[] = [];
    const hit = truthy(check(row, seen)) && limit-- > 0;
    return { hit, why: seen.join(", ") };
  });
}
