// Relational algebra engine: tokenizer, parser and set-semantics evaluator.
export type Cell = string;
export interface Relation {
  name: string;
  columns: string[];
  rows: Cell[][];
}

type TokType = "id" | "num" | "str" | "kw" | "cmp" | "sym";
interface Tok {
  t: TokType;
  v: string;
}

export type BinOp = "UNION" | "INTER" | "MINUS" | "JOIN" | "SEMI" | "ANTI" | "DIV" | "CROSS";
type Operand = { k: "col"; name: string } | { k: "lit"; v: string };
type Cond =
  | { k: "cmp"; op: string; a: Operand; b: Operand }
  | { k: "and" | "or"; a: Cond; b: Cond }
  | { k: "not"; a: Cond };
type Expr =
  | { k: "rel"; name: string }
  | { k: "proj"; cols: string[]; e: Expr }
  | { k: "sel"; cond: Cond; e: Expr }
  | { k: "bin"; op: BinOp; l: Expr; r: Expr };

export class RAError extends Error {}

const SYMBOLS: Record<string, [TokType, string]> = {
  "π": ["kw", "PI"], "σ": ["kw", "SIGMA"], "∪": ["kw", "UNION"], "∩": ["kw", "INTER"],
  "−": ["kw", "MINUS"], "-": ["kw", "MINUS"], "⋈": ["kw", "JOIN"], "⋉": ["kw", "SEMI"],
  "▷": ["kw", "ANTI"], "÷": ["kw", "DIV"], "×": ["kw", "CROSS"], "∧": ["kw", "AND"],
  "∨": ["kw", "OR"], "¬": ["kw", "NOT"], "≠": ["cmp", "!="], "≤": ["cmp", "<="], "≥": ["cmp", ">="],
  "(": ["sym", "("], ")": ["sym", ")"], ",": ["sym", ","],
};
const WORDS: Record<string, string> = {
  pi: "PI", sigma: "SIGMA", union: "UNION", intersect: "INTER", minus: "MINUS", join: "JOIN",
  semijoin: "SEMI", antijoin: "ANTI", divide: "DIV", cross: "CROSS", and: "AND", et: "AND",
  or: "OR", ou: "OR", not: "NOT", non: "NOT",
};

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) { i++; continue; }
    const two = src.slice(i, i + 2);
    if ([">=", "<=", "!=", "<>"].includes(two)) { out.push({ t: "cmp", v: two === "<>" ? "!=" : two }); i += 2; continue; }
    if ("<>=".includes(c)) { out.push({ t: "cmp", v: c }); i++; continue; }
    if (c === "'" || c === '"') {
      const end = src.indexOf(c, i + 1);
      if (end < 0) throw new RAError("Chaîne de caractères non fermée");
      out.push({ t: "str", v: src.slice(i + 1, end) }); i = end + 1; continue;
    }
    if (c === "π" || c === "σ") { out.push({ t: "kw", v: c === "π" ? "PI" : "SIGMA" }); i++; continue; }
    const num = /^\d+(\.\d+)?/.exec(src.slice(i));
    if (num) { out.push({ t: "num", v: num[0] }); i += num[0].length; continue; }
    const id = /^[\p{L}_][\p{L}\p{N}_.]*/u.exec(src.slice(i));
    if (id) {
      const kw = WORDS[id[0].toLowerCase()];
      out.push(kw ? { t: "kw", v: kw } : { t: "id", v: id[0] });
      i += id[0].length; continue;
    }
    const s = SYMBOLS[c];
    if (s) { out.push({ t: s[0], v: s[1] }); i++; continue; }
    throw new RAError(`Caractère inattendu « ${c} »`);
  }
  return out;
}

const BIN_OPS = new Set(["UNION", "INTER", "MINUS", "JOIN", "SEMI", "ANTI", "DIV", "CROSS"]);

function parse(src: string): Expr {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const next = () => {
    const t = toks[p++];
    if (!t) throw new RAError("Expression incomplète");
    return t;
  };
  const expect = (v: string) => {
    const t = next();
    if (t.v !== v) throw new RAError(`« ${v} » attendu, « ${t.v} » trouvé`);
  };

  const expr = (): Expr => {
    let l = unary();
    for (let t = peek(); t && t.t === "kw" && BIN_OPS.has(t.v); t = peek()) {
      p++;
      l = { k: "bin", op: t.v as BinOp, l, r: unary() };
    }
    return l;
  };
  const unary = (): Expr => {
    const t = next();
    if (t.t === "kw" && t.v === "PI") {
      const cols: string[] = [];
      do {
        const c = next();
        if (c.t !== "id") throw new RAError("Nom d'attribut attendu après π");
        cols.push(c.v);
      } while (peek()?.v === "," && ++p);
      return { k: "proj", cols, e: unary() };
    }
    if (t.t === "kw" && t.v === "SIGMA") {
      const cond = orCond();
      return { k: "sel", cond, e: unary() };
    }
    if (t.t === "sym" && t.v === "(") {
      const e = expr();
      expect(")");
      return e;
    }
    if (t.t === "id") return { k: "rel", name: t.v };
    throw new RAError(`Élément inattendu « ${t.v} »`);
  };
  const orCond = (): Cond => {
    let a = andCond();

    while (peek()?.v === "OR" || peek()?.v === "UNION") {
      p++;
      a = { k: "or", a, b: andCond() };
    }

    return a;
  };

  const andCond = (): Cond => {
    let a = notCond();

    while (peek()?.v === "AND" || peek()?.v === "INTER") {
      p++;
      a = { k: "and", a, b: notCond() };
    }

    return a;
  };
  const notCond = (): Cond => {
    if (peek()?.v === "NOT") { p++; return { k: "not", a: notCond() }; }
    if (peek()?.v === "(") { p++; const c = orCond(); expect(")"); return c; }
    const a = operand();
    const op = next();
    if (op.t !== "cmp") throw new RAError("Opérateur de comparaison attendu (=, ≠, <, >, ≤, ≥)");
    return { k: "cmp", op: op.v, a, b: operand() };
  };
  const operand = (): Operand => {
    const t = next();
    if (t.t === "id") return { k: "col", name: t.v };
    if (t.t === "num" || t.t === "str") return { k: "lit", v: t.v };
    throw new RAError(`Valeur attendue, « ${t.v} » trouvé`);
  };

  if (toks.length === 0) throw new RAError("Saisissez une expression");
  const e = expr();
  if (p < toks.length) throw new RAError(`Élément inattendu « ${toks[p]!.v} »`);
  return e;
}

const key = (r: Cell[]) => JSON.stringify(r);
function dedupe(rows: Cell[][]): Cell[][] {
  const seen = new Set<string>();
  return rows.filter((r) => (seen.has(key(r)) ? false : (seen.add(key(r)), true)));
}
function colIndex(rel: Relation, name: string): number {
  const i = rel.columns.findIndex((c) => c.toLowerCase() === name.toLowerCase());
  if (i < 0) throw new RAError(`Attribut « ${name} » inconnu (${rel.columns.join(", ")})`);
  return i;
}
function compare(a: string, b: string, op: string): boolean {
  const na = Number(a), nb = Number(b);
  const numeric = a.trim() !== "" && b.trim() !== "" && Number.isFinite(na) && Number.isFinite(nb);
  const d = numeric ? na - nb : a.localeCompare(b);
  switch (op) {
    case "=": return d === 0;
    case "!=": return d !== 0;
    case "<": return d < 0;
    case ">": return d > 0;
    case "<=": return d <= 0;
    default: return d >= 0;
  }
}
function testCond(c: Cond, rel: Relation, row: Cell[]): boolean {
  if (c.k === "and") return testCond(c.a, rel, row) && testCond(c.b, rel, row);
  if (c.k === "or") return testCond(c.a, rel, row) || testCond(c.b, rel, row);
  if (c.k === "not") return !testCond(c.a, rel, row);
  if (c.k !== "cmp") return false;
  const val = (o: Operand) => (o.k === "lit" ? o.v : (row[colIndex(rel, o.name)] ?? ""));
  return compare(val(c.a), val(c.b), c.op);
}
function common(l: Relation, r: Relation) {
  const lower = r.columns.map((c) => c.toLowerCase());
  return l.columns
    .map((c, i) => ({ li: i, ri: lower.indexOf(c.toLowerCase()) }))
    .filter((x) => x.ri >= 0);
}
const matches = (lr: Cell[], rr: Cell[], pairs: { li: number; ri: number }[]) =>
  pairs.every(({ li, ri }) => lr[li] === rr[ri]);

function evalExpr(e: Expr, db: Map<string, Relation>): Relation {
  if (e.k === "rel") {
    const r = db.get(e.name.toLowerCase());
    if (!r) throw new RAError(`Table « ${e.name} » introuvable`);
    return { name: r.name, columns: [...r.columns], rows: dedupe(r.rows) };
  }
  if (e.k === "proj") {
    const r = evalExpr(e.e, db);
    const idx = e.cols.map((c) => colIndex(r, c));
    return { name: "π", columns: idx.map((i) => r.columns[i]!), rows: dedupe(r.rows.map((row) => idx.map((i) => row[i] ?? ""))) };
  }
  if (e.k === "sel") {
    const r = evalExpr(e.e, db);
    return { name: "σ", columns: r.columns, rows: r.rows.filter((row) => testCond(e.cond, r, row)) };
  }
  const l = evalExpr(e.l, db);
  const r = evalExpr(e.r, db);
  switch (e.op) {
    case "UNION":
    case "INTER":
    case "MINUS": {
      if (l.columns.length !== r.columns.length)
        throw new RAError("Relations incompatibles : nombre d'attributs différent");
      const rk = new Set(r.rows.map(key));
      const rows =
        e.op === "UNION" ? dedupe([...l.rows, ...r.rows])
        : e.op === "INTER" ? l.rows.filter((x) => rk.has(key(x)))
        : l.rows.filter((x) => !rk.has(key(x)));
      return { name: e.op, columns: l.columns, rows };
    }
    case "JOIN":
    case "CROSS": {
      const pairs = e.op === "JOIN" ? common(l, r) : [];
      const extra = r.columns.map((_, i) => i).filter((i) => !pairs.some((pp) => pp.ri === i));
      const rows: Cell[][] = [];
      for (const lr of l.rows)
        for (const rr of r.rows)
          if (matches(lr, rr, pairs)) rows.push([...lr, ...extra.map((i) => rr[i] ?? "")]);
      return { name: e.op, columns: [...l.columns, ...extra.map((i) => r.columns[i]!)], rows: dedupe(rows) };
    }
    case "SEMI":
    case "ANTI": {
      const pairs = common(l, r);
      const keep = e.op === "SEMI";
      return { name: e.op, columns: l.columns, rows: l.rows.filter((lr) => r.rows.some((rr) => matches(lr, rr, pairs)) === keep) };
    }
    case "DIV": {
      const pairs = common(l, r);
      if (pairs.length !== r.columns.length)
        throw new RAError("Division : tous les attributs du diviseur doivent exister dans le dividende");
      const aIdx = l.columns.map((_, i) => i).filter((i) => !pairs.some((pp) => pp.li === i));
      const candidates = dedupe(l.rows.map((row) => aIdx.map((i) => row[i] ?? "")));
      const have = new Set(l.rows.map(key));
      const rows = candidates.filter((a) =>
        r.rows.every((s) => {
          const full: Cell[] = [];
          aIdx.forEach((li, j) => (full[li] = a[j] ?? ""));
          pairs.forEach(({ li, ri }) => (full[li] = s[ri] ?? ""));
          return have.has(key(full));
        }),
      );
      return { name: "÷", columns: aIdx.map((i) => l.columns[i]!), rows };
    }
  }
}

export function execute(query: string, tables: Relation[]): Relation {
  const db = new Map(tables.map((t) => [t.name.toLowerCase(), t]));
  return evalExpr(parse(query), db);
}
