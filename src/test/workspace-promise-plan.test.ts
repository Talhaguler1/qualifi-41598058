import { describe, expect, it } from "vitest";
import { contextText, normalizeItems, planPromises, type ExtractContext, type ExtractedItem, type OpenReceivable } from "../lib/workspace-extract.server";
import { firstDue, joinEvidence, normalizeName, sameCompany, splitEvidence, withEdit, withPromise } from "../lib/commitment-meta";

const FID = "11111111-2222-4333-8444-555555555555";
const item = (over: Partial<ExtractedItem> = {}): ExtractedItem => ({
  counterparty: "Pera Perakende", direction: "in", amount: 120000, currency: "TRY", due_date: "2026-12-15", kind: "contract_installment",
  confidence: 0.9, evidence: "1. taksit 15.12.2026", needs_review: false, reference: null, link_ref: null, instrument: null, paid_date: null, ...over,
});
const receivable = (over: Partial<OpenReceivable> = {}): OpenReceivable => ({
  id: "r-anadolu", counterparty: "Anadolu Lojistik A.Ş.", amount: 148500, due_date: "2026-11-30", evidence: joinEvidence("ANL-2026-114,Anadolu Lojistik A.Ş.,148500", { no: "ANL-2026-114" }), file_id: "csv", ...over,
});
const ctx = (over: Partial<ExtractContext> = {}): ExtractContext => ({
  owner: { company: "Titan Teknoloji A.Ş.", taxId: "1234567890", person: "Deniz Kaya", phone: null }, side: null, today: "2026-12-01",
  open: [{ ref: "R1", row: receivable() }, { ref: "R2", row: receivable({ id: "r-ege", counterparty: "Ege Gıda Ltd. Şti.", amount: 96000, due_date: "2026-11-20", evidence: "EGE-77" }) }], ...over,
});

describe("company names", () => {
  it("drops legal suffixes, case and punctuation", () => {
    expect(normalizeName("Anadolu Lojistik A.Ş.")).toBe("anadolu lojistik");
    expect(normalizeName("ANADOLU LOJİSTİK AŞ")).toBe("anadolu lojistik");
    expect(normalizeName("Ege Gıda Ltd. Şti.")).toBe("ege gıda");
    expect(sameCompany("Anadolu Lojistik", "Anadolu Lojistik A.Ş.")).toBe(true);
    expect(sameCompany("Anadolu Lojistik", "Anadolu Gıda")).toBe(false);
  });
});

describe("which side the owner is on", () => {
  it("contract instalments follow the side the user picked, whatever the model said", () => {
    const rows = normalizeItems([item({ direction: "out", counterparty: "Pera Perakende" })], "u1", FID, { owner: null, side: "seller" });
    expect(rows[0]!.direction).toBe("in");
  });
  it("flags a row where the owner's own company appears as the other party", () => {
    const rows = normalizeItems([item({ counterparty: "Titan Teknoloji", direction: "out" })], "u1", FID, ctx());
    expect(rows[0]!.needs_review).toBe(true);
  });
  it("tells the model who the owner is, which side, today and the open receivables", () => {
    const t = contextText(ctx({ side: "seller" }));
    expect(t).toContain("Titan Teknoloji A.Ş.");
    expect(t).toContain("ASLA counterparty");
    expect(t).toContain("hizmeti veren");
    expect(t).toContain("R1 · Anadolu Lojistik A.Ş. · 148500 TRY · 2026-11-30 · ANL-2026-114");
  });
});

describe("chat promises about listed invoices", () => {
  it("a split promise updates the invoice instead of adding the money twice", () => {
    const plan = planPromises([
      item({ kind: "promise", counterparty: "Anadolu Lojistik", amount: null, due_date: "2026-12-05", evidence: "yarısını cuma, kalanını ay sonu", reference: "ANL-2026-114" }),
      item({ kind: "promise", counterparty: "Anadolu Lojistik", amount: null, due_date: "2026-12-31", evidence: "yarısını cuma, kalanını ay sonu" }),
    ], "u1", FID, ctx());
    expect(plan.linked).toBe(1);
    expect(plan.updates).toHaveLength(1);
    expect(plan.updates[0]!.id).toBe("r-anadolu");
    expect(plan.updates[0]!.patch.amount).toBe(74250);
    expect(plan.updates[0]!.patch.due_date).toBe("2026-12-05");
    expect(plan.rows).toHaveLength(1);
    expect(plan.rows[0]!.amount).toBe(74250);
    expect(plan.rows[0]!.due_date).toBe("2026-12-31");
    // Total expected stays 148.500, not 297.000.
    expect(plan.updates[0]!.patch.amount! + plan.rows[0]!.amount).toBe(148500);
    expect(splitEvidence(plan.updates[0]!.patch.evidence).meta.orig).toBe(148500);
  });
  it("a promise with no amount moves the matching invoice instead of being dropped", () => {
    const plan = planPromises([item({ kind: "promise", counterparty: "Ege Gıda", amount: null, due_date: "2026-12-15", evidence: "2 hafta sonra öderiz" })], "u1", FID, ctx());
    expect(plan.updates).toEqual([expect.objectContaining({ id: "r-ege", patch: expect.objectContaining({ due_date: "2026-12-15" }) })]);
    expect(plan.rows).toHaveLength(0);
    expect(plan.unmatched).toHaveLength(0);
  });
  it("uses the model's ref code first", () => {
    const plan = planPromises([item({ kind: "promise", counterparty: "Başka Ad", amount: null, due_date: "2026-12-10", link_ref: "R2" })], "u1", FID, ctx());
    expect(plan.updates[0]!.id).toBe("r-ege");
  });
  it("a cheque promise keeps the cash date and records the instrument", () => {
    const plan = planPromises([item({ kind: "promise", counterparty: "Marmara İnşaat", amount: 312000, due_date: "2027-02-03", instrument: "cheque", evidence: "5 Aralık'ta 60 gün vadeli çek veririz" })], "u1", FID, ctx({ open: [] }));
    expect(plan.rows[0]!.due_date).toBe("2027-02-03");
    expect(splitEvidence(plan.rows[0]!.evidence).meta.promises?.[0]?.instrument).toBe("cheque");
  });
  it("reports an unlisted promise with no amount instead of storing zero", () => {
    const plan = planPromises([item({ kind: "promise", counterparty: "Yeni Müşteri", amount: null, due_date: "2026-12-10" })], "u1", FID, ctx());
    expect(plan.rows).toHaveLength(0);
    expect(plan.unmatched).toEqual([expect.objectContaining({ counterparty: "Yeni Müşteri", due_date: "2026-12-10" })]);
  });
  it("a partial promise moves only that part and keeps the rest open", () => {
    const plan = planPromises([item({ kind: "promise", counterparty: "Anadolu Lojistik", amount: 50000, due_date: "2026-12-12" })], "u1", FID, ctx());
    expect(plan.updates[0]!.patch.amount).toBe(50000);
    expect(plan.rows[0]!.amount).toBe(98500);
    expect(plan.rows[0]!.due_date).toBe("2026-11-30");
  });
});

describe("payment history", () => {
  it("a list row with a paid date is stored as paid, not as an open item", () => {
    const [r] = normalizeItems([item({ kind: "invoice", paid_date: "2026-10-12", due_date: "2026-10-05", needs_review: true })], "u1", FID);
    expect(r!.status).toBe("paid");
    expect(r!.paid_at).toBe("2026-10-12");
    expect(r!.needs_review).toBe(false);
  });
});

describe("evidence notes", () => {
  it("keeps the quote, adds promises and edits, and remembers the first due date", () => {
    let ev = joinEvidence("cuma gönderiyoruz", { no: "F-1" });
    ev = withPromise(ev, { ch: "phone", old: "2026-11-30", new: "2026-12-10", at: "2026-12-01" });
    ev = withEdit(ev, { field: "due_date", old: "2026-12-10", new: "2026-12-20", at: "2026-12-02", by: "a@b.c" });
    const { text, meta } = splitEvidence(ev);
    expect(text).toBe("cuma gönderiyoruz");
    expect(meta.no).toBe("F-1");
    expect(meta.promises).toHaveLength(1);
    expect(meta.edits).toHaveLength(1);
    expect(firstDue(ev, "2026-12-20")).toBe("2026-11-30");
  });
  it("reads old evidence without a tail", () => {
    expect(splitEvidence("sadece alıntı")).toEqual({ text: "sadece alıntı", meta: {} });
  });
});
