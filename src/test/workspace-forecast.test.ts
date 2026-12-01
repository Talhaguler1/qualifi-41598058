import { describe, expect, it } from "vitest";
import { coverage, customerCards, delayCost, effectiveBalance, financingNeed, followUps, OUTLOOK_WEEKS, possibleDuplicates, workspaceOutlook, type WorkspaceCommitment } from "@/lib/workspace-forecast";
import { joinEvidence, withMeta, withPromise } from "@/lib/commitment-meta";

const c = (over: Partial<WorkspaceCommitment>): WorkspaceCommitment => ({
  id: Math.random().toString(36),
  counterparty: "X",
  direction: "in",
  amount: 100,
  due_date: "2026-11-27",
  kind: "invoice",
  status: "open",
  needs_review: false,
  ...over,
});

describe("empty-account outlook", () => {
  it("places items by due date and keeps unsure money out of the cautious line", () => {
    const o = workspaceOutlook(
      [
        c({ amount: 1000, due_date: "2026-11-27" }),
        c({ amount: 500, due_date: "2026-11-28", needs_review: true }),
        c({ direction: "out", amount: 300, due_date: "2026-12-05" }),
        c({ amount: 999, status: "paid" }),
        c({ amount: 50, due_date: null }),
      ],
      2000,
      "2026-11-24",
    );
    expect(o.weeks[0]).toMatchObject({ inflow: 1500, inflowSure: 1000, outflow: 0, balance: 3500, balanceCautious: 3000 });
    expect(o.weeks[1]).toMatchObject({ outflow: 300, balance: 3200, balanceCautious: 2700 });
    expect(o.undated).toHaveLength(1);
    expect(o.openIn).toBe(1550);
    expect(o.openOut).toBe(300);
  });

  it("expects overdue receivables a week from today, and only in the base line", () => {
    const o = workspaceOutlook([c({ amount: 400, due_date: "2026-11-01" })], 0, "2026-11-24");
    expect(o.overdue).toHaveLength(1);
    const week = o.weeks.find((w) => w.inflow > 0);
    expect((week?.weekStart ?? "9999") <= "2026-12-01").toBe(true);
    expect(o.weeks.at(-1)).toMatchObject({ balance: 400, balanceCautious: 0 });
  });

  it("keeps dollar amounts out of TL totals and lists them separately", () => {
    const o = workspaceOutlook([c({ amount: 12000, currency: "USD" }), c({ amount: 500, currency: "TRY" }), c({ amount: 300, currency: null })], 0, "2026-11-24");
    expect(o.openIn).toBe(800);
    expect(o.foreign).toHaveLength(1);
    expect(o.weeks[0]?.inflow).toBe(800);
  });

  it("flags the same money seen in two documents and counts it once", () => {
    const a = c({ id: "a", direction: "out", amount: 90000, due_date: "2026-12-01" });
    const b = c({ id: "b", direction: "out", amount: 90000, due_date: "2026-12-01" });
    const other = c({ id: "x", direction: "out", amount: 90000, due_date: "2026-12-02" });
    expect([...possibleDuplicates([a, b, other])]).toEqual(["b"]);
    expect(workspaceOutlook([a, b, other], 0, "2026-11-24").openOut).toBe(180000);
  });
  it("prices late money at the owner's rate, including days pushed by a promise", () => {
    const overdue = c({ id: "o", amount: 36500, due_date: "2026-11-14" });
    const pushed = c({ id: "p", amount: 73000, due_date: "2026-12-04", evidence: withPromise("söz", { ch: "phone", old: "2026-11-27", new: "2026-12-04", at: "2026-11-22" }) });
    const cost = delayCost([overdue, pushed, c({ amount: 999, due_date: "2026-12-30" })], "2026-11-24", 0.365);
    // 36.500 × 10 days × 0,1% + 73.000 × 7 days × 0,1%
    expect(cost.total).toBeCloseTo(365 + 511, 6);
    expect(cost.perDay).toBeCloseTo(36.5, 6);
    expect(cost.items).toBe(2);
  });

  it("covers payments with collections and finds the deepest cautious gap", () => {
    const o = workspaceOutlook([c({ amount: 800, due_date: "2026-11-27" }), c({ direction: "out", amount: 1000, due_date: "2026-11-28" }), c({ amount: 500, due_date: "2026-11-28", needs_review: true })], 0, "2026-11-24");
    const cov = coverage(o);
    expect(cov.ratio).toBeCloseTo(1.3, 6);
    expect(cov.ratioSure).toBeCloseTo(0.8, 6);
    expect(financingNeed(o)).toMatchObject({ amount: 200 });
    expect(financingNeed(workspaceOutlook([c({ amount: 10 })], 0, "2026-11-24"))).toBeNull();
  });
});

describe("feedback fixes", () => {
  it("looks 13 weeks ahead by default", () => {
    expect(OUTLOOK_WEEKS).toBe(13);
    expect(workspaceOutlook([], 0, "2026-12-01").weeks).toHaveLength(13);
  });
  it("adds money marked paid after the balance was typed, not imported history", () => {
    const paidNow = c({ status: "paid", amount: 54900, paid_at: "2026-12-01", evidence: withMeta("x", { paidMarkedAt: "2026-12-01T10:00:00.000Z" }) });
    const history = c({ status: "paid", amount: 1000, paid_at: "2026-10-01" });
    const outPaid = c({ status: "paid", direction: "out", amount: 900, evidence: withMeta(null, { paidMarkedAt: "2026-12-01T11:00:00.000Z" }) });
    const r = effectiveBalance(100000, "2026-12-01T09:00:00.000Z", [paidNow, history, outPaid]);
    expect(r.balance).toBe(100000 + 54900 - 900);
    expect(r.count).toBe(2);
    expect(effectiveBalance(5, null, [paidNow]).balance).toBe(5);
  });
  it("grades a customer only with enough paid history", () => {
    const rows = [
      c({ counterparty: "Kuzey Tekstil A.Ş.", status: "paid", due_date: "2026-10-01", paid_at: "2026-10-01" }),
      c({ counterparty: "Kuzey Tekstil", status: "paid", due_date: "2026-10-10", paid_at: "2026-10-12" }),
      c({ counterparty: "KUZEY TEKSTİL AŞ", status: "paid", due_date: "2026-10-20", paid_at: "2026-10-20" }),
      c({ counterparty: "Kuzey Tekstil", amount: 500, due_date: "2026-11-20" }),
      c({ counterparty: "Yeni Firma", amount: 700, due_date: "2026-12-20" }),
    ];
    const cards = customerCards(rows, "2026-12-01");
    const kuzey = cards.find((x) => x.key === "kuzey tekstil")!;
    expect(kuzey.paidCount).toBe(3);
    expect(kuzey.onTimeCount).toBe(2);
    expect(kuzey.overdueAmount).toBe(500);
    expect(kuzey.grade).toBe("B");
    expect(cards.find((x) => x.key === "yeni firma")!.grade).toBeNull();
  });
  it("suggests one follow-up per customer, broken promises first", () => {
    const rows = [
      c({ id: "k1", counterparty: "Kalinbel", amount: 100, due_date: "2026-11-25" }),
      c({ id: "k2", counterparty: "Kalinbel A.Ş.", amount: 900, due_date: "2026-11-28" }),
      c({ id: "b", counterparty: "Bora", amount: 50, due_date: "2026-11-29", evidence: withPromise(joinEvidence("x", { no: "F-9" }), { ch: "phone", old: "2026-11-20", new: "2026-11-29", at: "2026-11-21" }) }),
    ];
    const f = followUps(rows, "2026-12-01");
    expect(f.map((x) => x.customer)).toEqual(["Bora", "Kalinbel A.Ş."]);
    expect(f[0]!.draft).toContain("F-9 numaralı");
  });
});
