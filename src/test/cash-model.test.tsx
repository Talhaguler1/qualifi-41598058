import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { COPY } from "@/lib/site/copy";
import { CASH_MAX, CASH_SAMPLE, CASH_THRESHOLD } from "@/lib/site/cash-sample";
import { easeInOut, mul, supportsHtmlInCanvas } from "@/components/site/cash-model-gl";
import { CashModel } from "@/components/site/cash-model";

describe("cash model sample data", () => {
  it("has exactly one week below the safe level, and it is the week the hero warns about", () => {
    const below = CASH_SAMPLE.map((v, i) => (v < CASH_THRESHOLD ? i : -1)).filter((i) => i >= 0);
    expect(below).toEqual([5]);
    for (const lang of ["tr", "en"] as const) {
      const m = COPY[lang].model;
      expect(m.weeks).toHaveLength(CASH_SAMPLE.length);
      expect(COPY[lang].visual.warnTitle).toContain(m.weeks[5]!.split(" ")[0]!);
      expect(m.pins.map((p) => p.week)).toEqual([5, 7]);
    }
    expect(Math.max(...CASH_SAMPLE)).toBeLessThanOrEqual(CASH_MAX);
  });
});

describe("HTML-in-Canvas detection", () => {
  const fakeDoc = (canvas: object) => ({ createElement: () => canvas }) as unknown as Document;
  const base = { setAttribute() {}, getContext: () => ({ texElementSubImage2D() {} }) };

  it("is off when the canvas does not understand content=drawable (Safari, Firefox, Chrome < 147)", () => {
    expect(supportsHtmlInCanvas(fakeDoc({ ...base }))).toBeNull();
  });
  it("needs the attribute, not just the method", () => {
    expect(supportsHtmlInCanvas(fakeDoc({ ...base, content: "fallback" }))).toBeNull();
  });
  it("uses the current names when they exist", () => {
    expect(supportsHtmlInCanvas(fakeDoc({ ...base, content: "drawable" }))).toEqual({
      mode: "content",
      upload: "sub",
    });
  });
  it("accepts the older flag-era names", () => {
    const old = {
      setAttribute() {},
      layoutSubtree: false,
      getContext: () => ({ texElementImage2D() {} }),
    };
    expect(supportsHtmlInCanvas(fakeDoc(old))).toEqual({ mode: "layoutsubtree", upload: "legacy" });
  });
  it("is off without WebGL", () => {
    expect(
      supportsHtmlInCanvas(fakeDoc({ ...base, content: "drawable", getContext: () => null })),
    ).toBeNull();
  });
});

describe("scene math", () => {
  it("eases from flat to 3D", () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5);
  });
  it("multiplies column-major matrices", () => {
    const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const T = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 5, 6, 7, 1];
    expect(mul(I, T)).toEqual(T);
    expect(mul(T, T).slice(12)).toEqual([10, 12, 14, 1]);
  });
});

describe("CashModel fallback", () => {
  it("server-renders a normal, readable section with every figure in the DOM", () => {
    render(<CashModel lang="tr" />);
    const m = COPY.tr.model;
    expect(screen.getByRole("heading", { name: m.title })).toBeTruthy();
    expect(screen.getByText(m.threshold)).toBeTruthy();
    expect(screen.getByText(m.pins[0]!.title)).toBeTruthy();
    expect(screen.getByText(COPY.tr.visual.warnTitle)).toBeTruthy();
    expect(document.querySelector("canvas")).toBeNull();
  });
});
