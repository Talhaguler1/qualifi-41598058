import { useEffect, useRef, useState } from "react";
import { COPY, type SiteLang } from "@/lib/site/copy";
import { CASH_MAX, CASH_SAMPLE, CASH_THRESHOLD } from "@/lib/site/cash-sample";
import type { HtmlCanvasSupport, Scene } from "./cash-model-gl";

/**
 * "Which week does your cash run low?" A normal HTML section everywhere. Where the browser
 * supports HTML-in-Canvas (Chrome/Edge 157+), the same cards are drawn into WebGL and lift into a
 * 3D model of the forecast. Never on narrow screens or with reduced motion. Content stays in the
 * DOM in both modes, so it is selectable, readable by screen readers and indexed.
 */
export function CashModel({ lang }: { lang: SiteLang }) {
  const c = COPY[lang];
  const m = c.model;
  const v = c.visual;
  const [live, setLive] = useState(false);
  const [deep, setDeep] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const supportRef = useRef<HtmlCanvasSupport | null>(null);

  // Decide after hydration, so server HTML and first client render match.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 960px)");
    let cancelled = false;
    void import("./cash-model-gl").then(({ supportsHtmlInCanvas }) => {
      if (cancelled) return;
      const s = supportsHtmlInCanvas();
      supportRef.current = s;
      if (s && !reduce.matches && wide.matches) setLive(true);
    });
    const off = () => {
      if (reduce.matches || !wide.matches) setLive(false);
    };
    reduce.addEventListener("change", off);
    wide.addEventListener("change", off);
    return () => {
      cancelled = true;
      reduce.removeEventListener("change", off);
      wide.removeEventListener("change", off);
    };
  }, []);

  useEffect(() => {
    if (!live || !stage.current || !canvas.current || !supportRef.current) return;
    const root = canvas.current;
    const q = <T extends HTMLElement>(sel: string) => [...root.querySelectorAll<T>(sel)];
    let s: Scene | null = null;
    let startTimer = 0;
    let io: IntersectionObserver | null = null;
    void import("./cash-model-gl").then(({ createScene }) => {
      if (!stage.current || !canvas.current) return;
      try {
        s = createScene({
          canvas: root,
          stage: stage.current,
          support: supportRef.current!,
          chart: root.querySelector<HTMLElement>(".cm-chart")!,
          area: root.querySelector<HTMLElement>(".cm-area")!,
          bars: q<HTMLElement>(".cm-col b"),
          cards: q<HTMLElement>(":scope > .cm-side"),
          pins: q<HTMLElement>(":scope > .cm-pin").map((el) => ({
            el,
            week: Number(el.dataset["week"]),
          })),
          thr: root.querySelector<HTMLElement>(":scope > .cm-thr")!,
          cash: CASH_SAMPLE,
          threshold: CASH_THRESHOLD,
          max: CASH_MAX,
          onFail: () => setLive(false),
        });
      } catch (e) {
        console.warn("cash model: falling back to HTML", e);
        setLive(false);
        return;
      }
      scene.current = s;
      // Rise into 3D once, the first time most of the section is on screen.
      io = new IntersectionObserver(
        ([e]) => {
          if (!e?.isIntersecting) return;
          io?.disconnect();
          startTimer = window.setTimeout(() => {
            s?.setDepth(true);
            setDeep(true);
          }, 600);
        },
        { threshold: 0.45 },
      );
      io.observe(stage.current);
    });
    return () => {
      window.clearTimeout(startTimer);
      io?.disconnect();
      s?.destroy();
      scene.current = null;
      setDeep(false);
    };
  }, [live]);

  const toggle = () => {
    const next = !deep;
    scene.current?.setDepth(next);
    setDeep(next);
  };

  const pins = m.pins.map((p) => (
    <div
      key={p.week}
      className={`cm-pin${CASH_SAMPLE[p.week]! < CASH_THRESHOLD ? " cm-pin--risk" : ""}`}
      data-week={p.week}
      {...(live ? { drawable: "" } : {})}
      style={
        live
          ? undefined
          : {
              left: `${((p.week + 0.5) / 8) * 100}%`,
              bottom: `calc(${((CASH_SAMPLE[p.week]! / CASH_MAX) * 100).toFixed(1)}% + 12px)`,
            }
      }
    >
      {p.title}
      <small>{p.text}</small>
    </div>
  ));
  const thr = (
    <div
      className="cm-thr"
      {...(live ? { drawable: "" } : {})}
      style={live ? undefined : { bottom: `${((CASH_THRESHOLD / CASH_MAX) * 100).toFixed(1)}%` }}
    >
      <em>{m.threshold}</em>
    </div>
  );
  const chart = (
    <div className="cm-card cm-chart" {...(live ? { drawable: "" } : {})}>
      <p className="cm-eyebrow">{m.eyebrow}</p>
      <div className="cm-area">
        {live ? null : thr}
        {CASH_SAMPLE.map((k, i) => (
          <div key={m.weeks[i]} className={`cm-col${k < CASH_THRESHOLD ? " cm-col--risk" : ""}`}>
            <span>{m.pins.some((p) => p.week === i) ? "" : m.amount(k)}</span>
            <b style={{ height: `${((k / CASH_MAX) * 100).toFixed(1)}%` }} />
          </div>
        ))}
        {live ? null : pins}
      </div>
      <div className="cm-axis" aria-hidden="true">
        {m.weeks.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <p className="cm-legend">
        <span>
          <i className="cm-swatch" />
          {m.legendCash}
        </span>
        <span>
          <i className="cm-swatch cm-swatch--risk" />
          {m.legendRisk}
        </span>
      </p>
    </div>
  );
  const side = [
    <div key="msg" className="cm-card cm-side" {...(live ? { drawable: "" } : {})}>
      <p className="cm-eyebrow">
        {m.sample} · {v.whatsapp}
      </p>
      <p className="cm-msg">{v.message}</p>
      <span className="cm-tag">
        {v.read} · {v.moved}
      </span>
    </div>,
    <div key="warn" className="cm-card cm-side cm-warn" {...(live ? { drawable: "" } : {})}>
      <p className="cm-eyebrow">{m.sample}</p>
      <h3>{v.warnTitle}</h3>
      <p>{v.warnAdvice}</p>
    </div>,
  ];

  return (
    <section className="section cm" aria-labelledby="cm-title">
      <div className="wrap">
        <div className="section__head">
          <h2 id="cm-title">{m.title}</h2>
          <p>{m.sub}</p>
        </div>
        {live ? (
          <div ref={stage} className="cm__stage" data-deep={deep}>
            {/* HTML-in-Canvas opt-in (content="drawable"; older builds: layoutsubtree). Children stay in the DOM and the accessibility tree. */}
            <canvas
              ref={canvas}
              className="cm__canvas"
              {...(supportRef.current?.mode === "layoutsubtree"
                ? { layoutsubtree: "" }
                : { content: "drawable" })}
            >
              {chart}
              {side}
              {pins}
              {thr}
            </canvas>
            <button
              type="button"
              className="btn btn--sm cm__toggle"
              onClick={toggle}
              aria-pressed={deep}
            >
              {deep ? m.toFlat : m.to3d}
            </button>
            <p className="cm__hint" aria-hidden="true">
              {m.hint}
            </p>
          </div>
        ) : (
          <div className="cm__grid">
            {chart}
            <div className="cm__side">{side}</div>
          </div>
        )}
      </div>
    </section>
  );
}
