import { describe, expect, it } from "vitest";
import { agentActions, askAgent, DEMO_DATES, generateBusiness, snapshot } from "@/lib/demo";
import { DEMO_DATE_LABELS } from "@/lib/demo/dates";

describe("demo consistency (tester feedback)", () => {
  it("lists every customer once in today's follow-ups", () => {
    for (const t of ["001", "017", "042", "099"]) {
      for (const d of DEMO_DATES) {
        const ids = agentActions(snapshot(generateBusiness(t), d), 8).map((a) => a.customer.id);
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
  });
  it("the agent's 'who should I call' answer matches the follow-up card count", () => {
    const s = snapshot(generateBusiness("017"), "2026-11-24");
    const answer = askAgent(s, "Bugün kimi aramalıyım?");
    expect(answer.bullets?.length ?? 0).toBe(agentActions(s, 8).length);
  });
  it("never calls a promissory note 'karşılıksız' and has no internal date note", () => {
    for (const d of DEMO_DATES) {
      for (const a of agentActions(snapshot(generateBusiness("017"), d), 50)) {
        if (a.receivable.kind === "note") expect(a.reason).not.toMatch(/karşılıksız/i);
      }
    }
    expect(Object.values(DEMO_DATE_LABELS).join(" ")).not.toContain("sunum");
  });
});
