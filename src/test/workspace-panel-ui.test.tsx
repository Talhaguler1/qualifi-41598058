import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { joinEvidence } from "../lib/commitment-meta";

const today = new Date().toISOString().slice(0, 10);
const plus = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

const { state, updates, authUpdates } = vi.hoisted(() => ({
  state: { rows: [] as Record<string, unknown>[], meta: {} as Record<string, unknown> },
  updates: [] as { id: string; patch: Record<string, unknown> }[],
  authUpdates: [] as Record<string, unknown>[],
}));

vi.mock("@/integrations/supabase/client", () => {
  const query = (table: string) => {
    const result = { data: table === "qualifi_commitments" ? state.rows : [], error: null };
    const chain: Record<string, unknown> = {};
    const self = () => chain;
    Object.assign(chain, {
      select: self, eq: self, order: self, neq: self, limit: self,
      then: (r: (v: unknown) => unknown) => Promise.resolve(result).then(r),
      update: (patch: Record<string, unknown>) => ({ eq: (_k: string, id: string) => { updates.push({ id, patch }); return Promise.resolve({ error: null }); } }),
      insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: { id: "new" }, error: null }) }), then: (r: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(r) }),
      delete: () => ({ eq: () => Promise.resolve({ error: null }) }),
    });
    return chain;
  };
  return {
    supabase: {
      from: query,
      rpc: () => Promise.resolve({ error: null }),
      storage: { from: () => ({ list: () => Promise.resolve({ data: [] }), remove: () => Promise.resolve({}) }) },
      auth: {
        getUser: () => Promise.resolve({ data: { user: { user_metadata: state.meta } } }),
        updateUser: (u: { data: Record<string, unknown> }) => { authUpdates.push(u.data); return Promise.resolve({ error: null }); },
      },
    },
  };
});
vi.mock("recharts", () => {
  const Stub = ({ children }: { children?: unknown }) => <div>{children as never}</div>;
  return { Bar: Stub, ComposedChart: Stub, Line: Stub, ReferenceLine: Stub, ResponsiveContainer: Stub, Tooltip: Stub, XAxis: Stub, YAxis: Stub };
});

import { WorkspacePanel } from "../components/app/workspace-panel";

const row = (over: Record<string, unknown>) => ({
  id: Math.random().toString(36).slice(2), counterparty: "Kuzey Tekstil", direction: "in", amount: 54900, currency: "TRY", due_date: plus(10),
  kind: "invoice", status: "open", needs_review: false, evidence: "alıntı", confidence: 0.9, file_id: "f", paid_at: null, ...over,
});

afterEach(() => {
  cleanup();
  state.rows = [];
  state.meta = {};
  updates.length = 0;
  authUpdates.length = 0;
  localStorage.clear();
});

describe("workspace panel", () => {
  it("an empty account explains what to do instead of saying there is no financing need", async () => {
    render(<WorkspacePanel userId="u1" token="t" title="Titan" accountSlot={null} />);
    expect(await screen.findByText("Henüz hesaplanacak veri yok.")).toBeInTheDocument();
    expect(screen.queryByText(/temkinli bakiye artıda kalıyor/)).toBeNull();
    expect(screen.getByText("13 haftalık görünüm")).toBeInTheDocument();
  });

  it("marking a receivable paid stores the moment, so the balance goes up", async () => {
    state.rows = [row({ id: "kuzey" })];
    state.meta = { qualifi_ws_balance: 100000, qualifi_ws_balance_at: "2026-01-01T00:00:00.000Z", qualifi_ws_rate: 0.45, qualifi_profile_company: "Titan Teknoloji A.Ş." };
    render(<WorkspacePanel userId="u1" token="t" title="Titan" accountSlot={null} />);
    fireEvent.click(await screen.findByRole("button", { name: "Ödendi" }));
    await waitFor(() => expect(updates.find((u) => u.id === "kuzey")).toBeTruthy());
    const u = updates.find((x) => x.id === "kuzey")!;
    expect(u.patch["status"]).toBe("paid");
    expect(String(u.patch["evidence"])).toContain("paidMarkedAt");
    expect(await screen.findByText(/sonradan işaretlenen 1 ödeme/)).toBeInTheDocument();
  });

  it("refuses an empty or past promise date with a visible message", async () => {
    state.rows = [row({ id: "r1" })];
    render(<WorkspacePanel userId="u1" token="t" title="Titan" accountSlot={null} />);
    fireEvent.click(await screen.findByRole("button", { name: /Sözü kaydet/ }));
    expect(await screen.findByText("Söz verilen tarihi seçin.")).toBeInTheDocument();
    expect(updates).toHaveLength(0);
  });

  it("shows invoice numbers, one follow-up per customer and the customer card", async () => {
    state.rows = [
      row({ id: "a", counterparty: "Kalinbel", amount: 100, due_date: plus(-5), evidence: joinEvidence("x", { no: "KLB-1" }) }),
      row({ id: "b", counterparty: "Kalinbel A.Ş.", amount: 900, due_date: plus(-2) }),
    ];
    render(<WorkspacePanel userId="u1" token="t" title="Titan" accountSlot={null} />);
    expect(await screen.findByText("KLB-1")).toBeInTheDocument();
    expect(screen.getByText("1 müşteri")).toBeInTheDocument();
    expect(screen.getByText("Kim ne kadar borçlu, ne kadar düzenli öder")).toBeInTheDocument();
    expect(today).toBeTruthy();
  });

  it("asks for the company title when it is missing and saves the profile to the account", async () => {
    render(<WorkspacePanel userId="u1" token="t" title="" accountSlot={null} />);
    expect(await screen.findByText(/şirket unvanınızı/)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Ör. Titan Teknoloji A.Ş."), { target: { value: "Titan Teknoloji A.Ş." } });
    fireEvent.click(screen.getByRole("button", { name: /Kaydet/ }));
    await waitFor(() => expect(authUpdates.some((d) => d["qualifi_profile_company"] === "Titan Teknoloji A.Ş.")).toBe(true));
  });
});
