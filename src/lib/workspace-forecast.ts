// Small, honest cash outlook for an empty account built only from what the user uploaded.
// No payment history yet, so it uses due dates; items needing review or already overdue
// are left out of the cautious line.

import { addDays, diffDays } from "./demo/dates";
import { firstDue, normalizeName, splitEvidence, type PromiseChannel } from "./commitment-meta";

/** Default look-ahead: about three months, long enough to arrange bank financing before the gap. */
export const OUTLOOK_WEEKS = 13;

export interface WorkspaceCommitment {
  id: string;
  counterparty: string;
  direction: string; // "in" | "out"
  amount: number;
  due_date: string | null;
  kind: string;
  status: string; // "open" | "paid"
  needs_review: boolean;
  /** ISO code from extraction; missing means TRY. */
  currency?: string | null;
  /** Quote from the document plus structured notes (see commitment-meta). */
  evidence?: string | null;
  paid_at?: string | null;
}

/** Only Turkish lira amounts are added up; other currencies are listed separately, never converted silently. */
export function isLira(c: Pick<WorkspaceCommitment, "currency">): boolean {
  const cur = (c.currency ?? "TRY").trim().toUpperCase();
  return cur === "TRY" || cur === "TL" || cur === "";
}

/**
 * Items that look like the same money seen in two documents (same direction, amount, currency
 * and due date). The first one stays; the rest are flagged for the user to remove.
 */
export function possibleDuplicates(items: WorkspaceCommitment[]): Set<string> {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const c of items) {
    if (c.status === "paid" || !c.due_date) continue;
    const key = `${c.direction}|${Math.round(c.amount)}|${(c.currency ?? "TRY").toUpperCase()}|${c.due_date}`;
    if (seen.has(key)) dup.add(c.id);
    else seen.add(key);
  }
  return dup;
}

export interface WorkspaceWeek {
  weekStart: string;
  inflow: number;
  inflowSure: number;
  outflow: number;
  balance: number;
  balanceCautious: number;
}

export interface WorkspaceOutlook {
  weeks: WorkspaceWeek[];
  undated: WorkspaceCommitment[];
  overdue: WorkspaceCommitment[];
  /** Open items in other currencies, left out of every total. */
  foreign: WorkspaceCommitment[];
  /** Possible repeats, left out of every total until the user decides. */
  duplicates: Set<string>;
  openIn: number;
  openOut: number;
}

export function workspaceOutlook(items: WorkspaceCommitment[], startBalance: number, asOf: string, weeks = OUTLOOK_WEEKS): WorkspaceOutlook {
  const duplicates = possibleDuplicates(items);
  const openAll = items.filter((c) => c.status !== "paid");
  const foreign = openAll.filter((c) => !isLira(c));
  const open = openAll.filter((c) => isLira(c) && !duplicates.has(c.id));
  const undated = open.filter((c) => !c.due_date);
  const dated = open.filter((c) => c.due_date);
  const overdue = dated.filter((c) => c.direction === "in" && (c.due_date as string) < asOf);
  // An overdue receivable is assumed to arrive a week from today in the base line.
  const when = (c: WorkspaceCommitment) => (c.direction === "in" && (c.due_date as string) < asOf ? addDays(asOf, 7) : (c.due_date as string));
  const start = addDays(asOf, 1);
  const result: WorkspaceWeek[] = [];
  let balance = startBalance;
  let cautious = startBalance;
  for (let w = 0; w < weeks; w++) {
    const from = addDays(start, w * 7);
    const to = addDays(from, 7);
    const inWeek = dated.filter((c) => {
      const d = when(c);
      return d >= from && d < to;
    });
    const inflowItems = inWeek.filter((c) => c.direction === "in");
    const inflow = inflowItems.reduce((s, c) => s + c.amount, 0);
    const inflowSure = inflowItems.filter((c) => !c.needs_review && !overdue.includes(c)).reduce((s, c) => s + c.amount, 0);
    const outflow = inWeek.filter((c) => c.direction === "out").reduce((s, c) => s + c.amount, 0);
    balance += inflow - outflow;
    cautious += inflowSure - outflow;
    result.push({ weekStart: from, inflow, inflowSure, outflow, balance, balanceCautious: cautious });
  }
  return {
    weeks: result,
    undated,
    overdue,
    foreign,
    duplicates,
    openIn: open.filter((c) => c.direction === "in").reduce((s, c) => s + c.amount, 0),
    openOut: open.filter((c) => c.direction === "out").reduce((s, c) => s + c.amount, 0),
  };
}

export type { PromiseChannel };
export const CHANNEL_LABEL: Record<PromiseChannel, string> = {
  phone: "Telefonda",
  in_person: "Yüz yüze",
  whatsapp: "WhatsApp'ta",
  email: "E-postada",
  other: "Belgede",
};

/**
 * Today's balance: what the owner typed, plus money marked paid after they typed it.
 * `paidMarkedAt` is the moment each item was marked paid (from its notes); history imported as
 * already paid has none and is not added, because the typed balance already contains it.
 */
export function effectiveBalance(entered: number, enteredAt: string | null, items: WorkspaceCommitment[]): { balance: number; added: number; count: number } {
  if (!enteredAt) return { balance: entered, added: 0, count: 0 };
  let added = 0;
  let count = 0;
  for (const c of items) {
    if (c.status !== "paid" || !isLira(c)) continue;
    const marked = splitEvidence(c.evidence).meta.paidMarkedAt;
    if (!marked || marked <= enteredAt) continue;
    added += c.direction === "in" ? c.amount : -c.amount;
    count += 1;
  }
  return { balance: entered + added, added, count };
}

export interface DelayCost {
  /** Interest-equivalent cost of every day the money is later than first agreed. */
  total: number;
  /** What one more day of the current overdue amount costs. */
  perDay: number;
  items: number;
}

/**
 * Cost of late money at the owner's own borrowing rate: amount × days later than first agreed
 * × annual rate / 365. Counts overdue days and days pushed by recorded promises.
 */
export function delayCost(items: WorkspaceCommitment[], asOf: string, annualRate: number): DelayCost {
  const daily = Math.max(0, annualRate) / 365;
  const duplicates = possibleDuplicates(items);
  let total = 0;
  let perDay = 0;
  let count = 0;
  for (const c of items) {
    if (c.direction !== "in" || c.status === "paid" || !c.due_date || !isLira(c) || duplicates.has(c.id)) continue;
    const first = firstDue(c.evidence, c.due_date) ?? c.due_date;
    const end = c.due_date < asOf ? asOf : c.due_date;
    const days = diffDays(end, first);
    if (days <= 0) continue;
    total += c.amount * days * daily;
    if (c.due_date < asOf) perDay += c.amount * daily;
    count += 1;
  }
  return { total, perDay, items: count };
}

export interface Coverage {
  inflow: number;
  inflowSure: number;
  outflow: number;
  /** Expected collections ÷ payments due; null when nothing is due. */
  ratio: number | null;
  ratioSure: number | null;
}

/** How much of the payments due in the first N weeks the expected collections cover. */
export function coverage(outlook: WorkspaceOutlook, weeks = 4): Coverage {
  const slice = outlook.weeks.slice(0, weeks);
  const inflow = slice.reduce((s, w) => s + w.inflow, 0);
  const inflowSure = slice.reduce((s, w) => s + w.inflowSure, 0);
  const outflow = slice.reduce((s, w) => s + w.outflow, 0);
  return { inflow, inflowSure, outflow, ratio: outflow > 0 ? inflow / outflow : null, ratioSure: outflow > 0 ? inflowSure / outflow : null };
}

/** Deepest cautious shortfall in the outlook; null when the cautious line never goes below zero. */
export function financingNeed(outlook: WorkspaceOutlook): { amount: number; weekStart: string } | null {
  let worst: WorkspaceWeek | null = null;
  for (const w of outlook.weeks) if (w.balanceCautious < 0 && (!worst || w.balanceCautious < worst.balanceCautious)) worst = w;
  return worst ? { amount: -worst.balanceCautious, weekStart: worst.weekStart } : null;
}

export function daysLate(dueDate: string, asOf: string): number {
  return diffDays(asOf, dueDate);
}

export const KIND_BY_EXTENSION: Record<string, "contract" | "invoice_image" | "spreadsheet" | "whatsapp"> = {
  pdf: "contract",
  png: "invoice_image",
  jpg: "invoice_image",
  jpeg: "invoice_image",
  xlsx: "spreadsheet",
  csv: "spreadsheet",
  txt: "whatsapp",
};

export const FILE_KIND_LABEL = { contract: "Sözleşme", invoice_image: "Fatura görseli", spreadsheet: "Excel / CSV", whatsapp: "WhatsApp sohbeti" } as const;

export type PayerGrade = "A" | "B" | "C" | "D";

export interface CustomerCard {
  key: string;
  name: string;
  openAmount: number;
  openCount: number;
  overdueAmount: number;
  overdueCount: number;
  paidCount: number;
  /** Paid on or before the first agreed due date. */
  onTimeCount: number;
  /** Average days paid after the first agreed due date (paid items only). */
  avgDelayDays: number | null;
  /** Only with at least three paid items; otherwise there is not enough history. */
  grade: PayerGrade | null;
  /** Promises recorded for this customer and how many of them were kept. */
  promises: number;
  promisesKept: number;
  nextDue: string | null;
}

export const MIN_HISTORY_FOR_GRADE = 3;

/**
 * Grades from the owner's own history: A = at least 80% on time and under 5 days late on average,
 * B = at least 60% on time, C = at least 40%, D = below that.
 */
export function gradeFor(onTimeShare: number, avgDelay: number): PayerGrade {
  if (onTimeShare >= 0.8 && avgDelay <= 5) return "A";
  if (onTimeShare >= 0.6) return "B";
  if (onTimeShare >= 0.4) return "C";
  return "D";
}

/** One card per customer, built only from receivables the owner uploaded or entered. */
export function customerCards(items: WorkspaceCommitment[], asOf: string): CustomerCard[] {
  const byKey = new Map<string, CustomerCard & { delaySum: number }>();
  for (const c of items) {
    if (c.direction !== "in" || !isLira(c)) continue;
    const key = normalizeName(c.counterparty) || c.counterparty;
    const card = byKey.get(key) ?? { key, name: c.counterparty, openAmount: 0, openCount: 0, overdueAmount: 0, overdueCount: 0, paidCount: 0, onTimeCount: 0, avgDelayDays: null, grade: null, promises: 0, promisesKept: 0, nextDue: null, delaySum: 0 };
    if (c.counterparty.length > card.name.length) card.name = c.counterparty;
    const { meta } = splitEvidence(c.evidence);
    const first = firstDue(c.evidence, c.due_date);
    if (c.status === "paid") {
      card.paidCount += 1;
      if (c.paid_at && first) {
        const late = diffDays(c.paid_at.slice(0, 10), first);
        if (late <= 0) card.onTimeCount += 1;
        card.delaySum += Math.max(0, late);
      }
    } else {
      card.openAmount += c.amount;
      card.openCount += 1;
      if (c.due_date && c.due_date < asOf) {
        card.overdueAmount += c.amount;
        card.overdueCount += 1;
      }
      if (c.due_date && (!card.nextDue || c.due_date < card.nextDue)) card.nextDue = c.due_date;
    }
    for (const p of meta.promises ?? []) {
      if (p.new > asOf) continue;
      card.promises += 1;
      if (c.status === "paid" && c.paid_at && c.paid_at.slice(0, 10) <= p.new) card.promisesKept += 1;
    }
    byKey.set(key, card);
  }
  return [...byKey.values()]
    .map(({ delaySum, ...card }) => ({
      ...card,
      avgDelayDays: card.paidCount ? Math.round(delaySum / card.paidCount) : null,
      grade: card.paidCount >= MIN_HISTORY_FOR_GRADE ? gradeFor(card.onTimeCount / card.paidCount, delaySum / card.paidCount) : null,
    }))
    .sort((a, b) => b.overdueAmount - a.overdueAmount || b.openAmount - a.openAmount);
}

export interface FollowUp {
  id: string;
  customer: string;
  amount: number;
  dueDate: string;
  reason: string;
  draft: string;
}

const tl = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} TL`;
const trDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });

/**
 * Who to contact today, at most one line per customer: a broken promise first, then overdue money,
 * then money due within three days. Drafts are plain templates; nothing is sent from here.
 */
export function followUps(items: WorkspaceCommitment[], asOf: string, limit = 8): FollowUp[] {
  const soon = addDays(asOf, 3);
  const seen = new Set<string>();
  const ranked = items
    .filter((c) => c.direction === "in" && c.status !== "paid" && c.due_date && isLira(c) && c.due_date <= soon)
    .map((c) => {
      const { meta } = splitEvidence(c.evidence);
      const broken = (meta.promises ?? []).some((p) => p.new < asOf && p.new === c.due_date);
      const rank = broken ? 0 : (c.due_date as string) < asOf ? 1 : 2;
      return { c, meta, broken, rank };
    })
    .sort((a, b) => a.rank - b.rank || b.c.amount - a.c.amount);
  const out: FollowUp[] = [];
  for (const { c, meta, broken, rank } of ranked) {
    const key = normalizeName(c.counterparty) || c.counterparty;
    if (seen.has(key)) continue;
    seen.add(key);
    const due = c.due_date as string;
    const ref = meta.no ? `${meta.no} numaralı ` : "";
    const late = diffDays(asOf, due);
    out.push({
      id: c.id,
      customer: c.counterparty,
      amount: c.amount,
      dueDate: due,
      reason: broken ? `${trDate(due)} için söz vermişti; ödeme gelmedi.` : rank === 1 ? `${late} gündür gecikmede.` : `Vadesi ${trDate(due)}.`,
      draft: broken
        ? `Merhaba, ${ref}${tl(c.amount)} tutarındaki ödeme için ${trDate(due)} tarihini konuşmuştuk ama henüz ulaşmadı. Bugün gönderebilecek misiniz?`
        : rank === 1
          ? `Merhaba, ${ref}${tl(c.amount)} tutarındaki ödemenin vadesi ${trDate(due)} idi. Ne zaman gönderebileceğinizi yazabilir misiniz?`
          : `Merhaba, ${ref}${tl(c.amount)} tutarındaki ödemenin vadesi ${trDate(due)}. Planınızda bir değişiklik var mı?`,
    });
    if (out.length >= limit) break;
  }
  return out;
}
