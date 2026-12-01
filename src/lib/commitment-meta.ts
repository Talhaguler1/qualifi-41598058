// Structured notes kept with a commitment without a schema change: the quote from the document
// stays first, and a small JSON tail after a marker holds the invoice number, recorded payment
// promises, due-date edits and the original amount of a receivable that a promise split.
// Both the server (document reading) and the panel read and write it; the panel never shows the tail.

export const META_MARK = "\n§";

export type PromiseChannel = "phone" | "in_person" | "whatsapp" | "email" | "other";

export interface PromiseEntry {
  /** How the promise was given. */
  ch: PromiseChannel;
  /** Due date before this promise; null when the promise created the item. */
  old: string | null;
  /** Promised date. */
  new: string;
  /** Day it was recorded. */
  at: string;
  note?: string;
  /** Cheque or promissory note handed over: the money arrives on `new`, not on the promise day. */
  instrument?: "cheque" | "note";
}

export interface EditEntry {
  field: "due_date" | "amount";
  old: string | number | null;
  new: string | number | null;
  at: string;
  /** Who made the change (account e-mail), when known. */
  by?: string;
}

export interface CommitmentMeta {
  /** Invoice, contract or cheque number read from the document. */
  no?: string;
  promises?: PromiseEntry[];
  edits?: EditEntry[];
  /** Amount before a promise split the receivable into parts. */
  orig?: number;
  /** The item is one part of a split promise. */
  part?: string;
  /** Moment (ISO) the owner marked it paid in the panel; adds the money to the typed balance. */
  paidMarkedAt?: string;
}

export function splitEvidence(evidence: string | null | undefined): { text: string | null; meta: CommitmentMeta } {
  if (!evidence) return { text: null, meta: {} };
  const at = evidence.indexOf(META_MARK);
  if (at < 0) return { text: evidence, meta: {} };
  const text = evidence.slice(0, at).trim() || null;
  try {
    const parsed = JSON.parse(evidence.slice(at + META_MARK.length)) as unknown;
    return { text, meta: parsed && typeof parsed === "object" ? (parsed as CommitmentMeta) : {} };
  } catch {
    return { text, meta: {} };
  }
}

export function joinEvidence(text: string | null | undefined, meta: CommitmentMeta): string | null {
  const clean: CommitmentMeta = {};
  if (meta.no) clean.no = meta.no.slice(0, 60);
  if (meta.promises?.length) clean.promises = meta.promises.slice(-20);
  if (meta.edits?.length) clean.edits = meta.edits.slice(-20);
  if (typeof meta.orig === "number") clean.orig = meta.orig;
  if (meta.part) clean.part = meta.part.slice(0, 40);
  if (meta.paidMarkedAt) clean.paidMarkedAt = meta.paidMarkedAt;
  const body = (text ?? "").trim();
  if (!Object.keys(clean).length) return body || null;
  return `${body}${META_MARK}${JSON.stringify(clean)}`;
}

export function withPromise(evidence: string | null | undefined, p: PromiseEntry): string | null {
  const { text, meta } = splitEvidence(evidence);
  return joinEvidence(text, { ...meta, promises: [...(meta.promises ?? []), p] });
}

export function withEdit(evidence: string | null | undefined, e: EditEntry): string | null {
  const { text, meta } = splitEvidence(evidence);
  return joinEvidence(text, { ...meta, edits: [...(meta.edits ?? []), e] });
}

/** The first due date the customer agreed to, before any promise or edit moved it. */
export function firstDue(evidence: string | null | undefined, current: string | null): string | null {
  const { meta } = splitEvidence(evidence);
  const olds = [
    ...(meta.promises ?? []).map((p) => p.old),
    ...(meta.edits ?? []).filter((e) => e.field === "due_date").map((e) => (typeof e.old === "string" ? e.old : null)),
  ].filter((d): d is string => Boolean(d));
  return [current, ...olds].filter((d): d is string => Boolean(d)).reduce<string | null>((min, d) => (!min || d < min ? d : min), null);
}

// Legal-form words dropped before comparing names. Matched as whole tokens (JS \b does not see Turkish letters).
const SUFFIXES = new Set(["aş", "ltd", "şti", "şirketi", "sirketi", "limited", "anonim", "sanayi", "san", "ticaret", "tic", "ve", "ith", "ihr", "inc", "llc", "gmbh"]);

/** Company names compared without legal suffixes, case and punctuation ("Anadolu Lojistik A.Ş." = "Anadolu Lojistik"). */
export function normalizeName(name: string | null | undefined): string {
  return (name ?? "")
    .toLocaleLowerCase("tr-TR")
    .replace(/(^|\s)a\s*\.?\s*ş\s*\.?(?=\s|$|[,;])/g, " aş ")
    .replace(/[.,;:'"()\-–/&]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !SUFFIXES.has(t))
    .join(" ");
}

export function sameCompany(a: string | null | undefined, b: string | null | undefined): boolean {
  const x = normalizeName(a);
  const y = normalizeName(b);
  if (!x || !y) return false;
  if (x === y) return true;
  // "Anadolu Lojistik" vs "Anadolu Lojistik Taşımacılık": one name contains the other as whole words.
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  return short.split(" ").length >= 2 && ` ${long} `.includes(` ${short} `);
}

export function withMeta(evidence: string | null | undefined, patch: { [K in keyof CommitmentMeta]?: CommitmentMeta[K] | undefined }): string | null {
  const { text, meta } = splitEvidence(evidence);
  const next = { ...meta, ...patch } as CommitmentMeta;
  for (const k of Object.keys(patch) as (keyof CommitmentMeta)[]) if (patch[k] === undefined) delete next[k];
  return joinEvidence(text, next);
}
