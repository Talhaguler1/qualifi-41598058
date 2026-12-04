import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";

/**
 * Section comments: anonymous or named, published at once.
 * Desktop: a bubble at each section's lower right opens a side panel.
 * Mobile: a bar at the bottom follows the section on screen and opens a bottom sheet.
 */

type Comment = { id: string; section_id: string; author_name: string | null; body: string; created_at: string };
type Status = "loading" | "ready" | "off";

const INK = "#1B1F3B";
const MUTED = "#5B6078";
const LINE = "#E3E0D6";
const ACCENT = "#FF5A36";
const AVATAR = ["#FF5A36", "#0F9D8A", "#6C5CE7", "#E1A21B", "#2D7FF9", "#C0392B"];
const NAME_MAX = 40;
const BODY_MAX = 600;
const SESSION_KEY = "qf_comment_session";
const ADJ = ["Meraklı", "Uykucu", "Neşeli", "Sakin", "Telaşlı", "Gizemli", "Cesur", "Dalgın", "Hevesli", "Utangaç", "Kurnaz", "Tombul"];
const ANIMAL = ["Porsuk", "Kirpi", "Baykuş", "Sincap", "Penguen", "Tilki", "Kaplumbağa", "Ahtapot", "Panda", "Lama", "Kedi", "Martı"];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)] as T;
const randomName = () => `${pick(ADJ)} ${pick(ANIMAL)}`;

const ERRORS: Record<string, string> = {
  personal_data_not_allowed: "E-posta ya da telefon numarası paylaşma; yorumlar yöneticiye özel.",
  links_not_allowed: "Yorumlara bağlantı eklenemiyor.",
  invalid_name: "İsimde harf, rakam, emoji ve boşluk kullanabilirsin.",
  rate_limited: "Kısa sürede çok yorum gönderildi. Birkaç dakika sonra tekrar dene.",
  invalid_fields: "Yorum en az 2 karakter olmalı.",
};

type Ctx = {
  pageId: string;
  sections: [string, string][];
  status: Status;
  bySection: Map<string, Comment[]>;
  openId: string | null;
  open: (id: string) => void;
  close: () => void;
  add: (c: Comment) => void;
};
const CommentsCtx = createContext<Ctx | null>(null);
const useComments = () => useContext(CommentsCtx);

export function CommentsProvider({ pageId, sections, children }: { pageId: string; sections: [string, string][]; children: ReactNode }) {
  const [list, setList] = useState<Comment[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/comments?page=${encodeURIComponent(pageId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { comments: Comment[] }) => { if (alive) { setList(d.comments); setStatus("ready"); } })
      .catch(() => { if (alive) setStatus("off"); });
    return () => { alive = false; };
  }, [pageId]);

  const bySection = useMemo(() => {
    const m = new Map<string, Comment[]>();
    for (const c of list) m.set(c.section_id, [...(m.get(c.section_id) ?? []), c]);
    return m;
  }, [list]);

  const value = useMemo<Ctx>(() => ({
    pageId, sections, status, bySection, openId,
    open: setOpenId,
    close: () => setOpenId(null),
    add: (c) => setList((l) => [...l, c]),
  }), [pageId, sections, status, bySection, openId]);

  return (
    <CommentsCtx.Provider value={value}>
      <style>{CSS}</style>
      {children}
      <MobileBar />
      <Panel />
    </CommentsCtx.Provider>
  );
}

const CSS = `
@keyframes cm-side{from{transform:translateX(100%)}to{transform:none}}
@keyframes cm-up{from{transform:translateY(100%)}to{transform:none}}
@keyframes cm-fade{from{opacity:0}to{opacity:1}}
.cm-sheet{animation:cm-up .32s cubic-bezier(.2,.8,.2,1) both}
@media (min-width:768px){.cm-sheet{animation-name:cm-side}}
.cm-dim{animation:cm-fade .25s ease both}
@media (prefers-reduced-motion:reduce){.cm-sheet,.cm-dim{animation:none}}
`;

function hue(name: string | null) {
  if (!name) return "#9AA0B8";
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR[h % AVATAR.length] ?? ACCENT;
}
function initials(name: string | null) {
  if (!name) return "?";
  const words = name.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const first = (w?: string) => (w ? Array.from(w).find((ch) => /[\p{L}\p{N}]/u.test(ch)) ?? "" : "");
  const out = (first(words[0]) + (words.length > 1 ? first(words[words.length - 1]) : "")).toLocaleUpperCase("tr");
  return out || Array.from(name.trim())[0] || "?";
}
function Avatar({ name, size = 28, ring }: { name: string | null; size?: number; ring?: string }) {
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.38, background: hue(name), boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }}
    >
      {initials(name)}
    </span>
  );
}
function ago(iso: string) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "az önce";
  if (s < 3600) return `${Math.floor(s / 60)} dk önce`;
  if (s < 86400) return `${Math.floor(s / 3600)} sa önce`;
  return new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}
function sessionId() {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(SESSION_KEY, id); }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** Desktop bubble, placed inside a section (the section must be `relative`). */
export function SectionBubble({ id, dark }: { id: string; dark?: boolean }) {
  const ctx = useComments();
  if (!ctx || ctx.status === "off" || !ctx.sections.some(([s]) => s === id)) return null;
  const items = ctx.bySection.get(id) ?? [];
  const faces = items.slice(-3);
  const bg = dark ? "#262B4F" : "#FFFFFF";
  return (
    <button
      type="button"
      onClick={() => ctx.open(id)}
      aria-label={items.length ? `Bu bölümdeki ${items.length} yorumu aç` : "Bu bölüme yorum bırak"}
      className="absolute bottom-6 right-6 hidden items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-semibold shadow-lg transition-transform hover:-translate-y-0.5 md:inline-flex xl:right-20"
      style={{ background: bg, color: dark ? "#F6F4EE" : INK, border: `1px solid ${dark ? "rgba(255,255,255,.12)" : LINE}` }}
    >
      {faces.length ? (
        <span className="flex -space-x-2">
          {faces.map((c) => <Avatar key={c.id} name={c.author_name} size={26} ring={bg} />)}
        </span>
      ) : (
        <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full text-base text-white" style={{ background: ACCENT }} aria-hidden>+</span>
      )}
      {items.length ? `${items.length} yorum` : "Yorum bırak"}
    </button>
  );
}

/** Mobile: one bar that follows the section on screen. */
function MobileBar() {
  const ctx = useComments();
  const [active, setActive] = useState<string | null>(null);
  const sections = ctx?.sections;
  useEffect(() => {
    if (!sections) return;
    const els = sections.map(([id]) => document.getElementById(id)).filter((x): x is HTMLElement => !!x);
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
        setActive(sections.map(([id]) => id).find((id) => seen.has(id)) ?? null);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);
  if (!ctx || ctx.status === "off" || !active || ctx.openId) return null;
  const n = ctx.bySection.get(active)?.length ?? 0;
  const label = ctx.sections.find(([id]) => id === active)?.[1] ?? "";
  return (
    <button
      type="button"
      onClick={() => ctx.open(active)}
      className="cm-dim fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full py-2.5 pl-3 pr-4 text-sm font-semibold text-white shadow-xl md:hidden"
      style={{ background: INK }}
    >
      <span aria-hidden className="inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs" style={{ background: ACCENT }}>{n || "+"}</span>
      {label} · {n ? "yorumlar" : "yorum bırak"}
    </button>
  );
}

function Panel() {
  const ctx = useComments();
  const listRef = useRef<HTMLOListElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openId = ctx?.openId ?? null;
  const close = ctx?.close;

  useEffect(() => {
    if (!openId || !close) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [openId, close]);

  if (!ctx || !openId) return null;
  const items = ctx.bySection.get(openId) ?? [];
  const label = ctx.sections.find(([id]) => id === openId)?.[1] ?? "";
  const i = ctx.sections.findIndex(([id]) => id === openId);
  const go = (d: number) => {
    const next = ctx.sections[i + d];
    if (!next) return;
    ctx.open(next[0]);
    document.getElementById(next[0])?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div data-comments className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="cm-title">
      <div className="cm-dim absolute inset-0" style={{ background: "rgba(27,31,59,.45)" }} onClick={ctx.close} />
      <div
        className="cm-sheet absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-3xl md:inset-x-auto md:right-0 md:top-0 md:h-full md:max-h-none md:w-[420px] md:rounded-none"
        style={{ background: "#F6F4EE", color: INK }}
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full md:hidden" style={{ background: LINE }} aria-hidden />
        <header className="flex items-start justify-between gap-3 border-b px-5 pb-3 pt-3 md:pt-6" style={{ borderColor: LINE }}>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: ACCENT }}>Yorumlar · {i + 1}/{ctx.sections.length}</p>
            <h2 id="cm-title" className="mt-0.5 text-xl font-extrabold">{label}</h2>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => go(-1)} disabled={i <= 0} className="rounded-full p-2 text-lg leading-none disabled:opacity-30" aria-label="Önceki bölüm">‹</button>
            <button type="button" onClick={() => go(1)} disabled={i >= ctx.sections.length - 1} className="rounded-full p-2 text-lg leading-none disabled:opacity-30" aria-label="Sonraki bölüm">›</button>
            <button ref={closeRef} type="button" onClick={ctx.close} className="rounded-full p-2 text-xl leading-none" aria-label="Kapat">×</button>
          </div>
        </header>

        <ol ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <li className="rounded-2xl border border-dashed p-5 text-center text-sm" style={{ borderColor: LINE, color: MUTED }}>
              Bu bölüme henüz yorum yok. İlk yorumu sen bırak.
            </li>
          ) : (
            items.map((c) => (
              <li key={c.id} className="flex gap-3">
                <Avatar name={c.author_name} size={32} />
                <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5" style={{ border: `1px solid ${LINE}` }}>
                  <p className="text-xs">
                    <span className="font-bold">{c.author_name ?? "Anonim"}</span>
                    <span style={{ color: MUTED }}> · {ago(c.created_at)}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed">{c.body}</p>
                </div>
              </li>
            ))
          )}
        </ol>

        <Composer key={openId} sectionId={openId} onSent={() => requestAnimationFrame(() => listRef.current?.scrollTo({ top: 1e6, behavior: "smooth" }))} />
      </div>
    </div>
  );
}

function Composer({ sectionId, onSent }: { sectionId: string; onSent: () => void }) {
  const ctx = useComments()!;
  const [name, setName] = useState(() => { try { return localStorage.getItem("qf_comment_name") ?? ""; } catch { return ""; } });
  const [body, setBody] = useState("");
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    if (busy || body.trim().length < 2) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ page_id: ctx.pageId, section_id: sectionId, session_id: sessionId(), author_name: name.trim() || null, body, ...(hp ? { website: hp } : {}) }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(ERRORS[d.error] ?? "Yorum şu an gönderilemedi. Biraz sonra tekrar dene."); return; }
      try { localStorage.setItem("qf_comment_name", name.trim()); } catch { /* private mode */ }
      if (d.comment) ctx.add(d.comment);
      setBody("");
      onSent();
    } catch {
      setError("Bağlantı kurulamadı. Biraz sonra tekrar dene.");
    } finally {
      setBusy(false);
    }
  }, [busy, body, name, hp, ctx, sectionId, onSent]);

  if (ctx.status === "off") {
    return <p className="border-t px-5 py-4 text-sm" style={{ borderColor: LINE, color: MUTED }}>Yorumlar şu an kapalı.</p>;
  }
  const anon = !name.trim();
  return (
    <form onSubmit={submit} className="border-t bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3" style={{ borderColor: LINE }}>
      <div className="flex items-center gap-2">
        <Avatar name={name.trim() || null} size={28} />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={NAME_MAX}
          placeholder="Bir isim uydur ya da boş bırak"
          aria-label="Görünecek isim, isteğe bağlı"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border px-3 py-1.5 text-sm outline-none focus:border-[#FF5A36]"
          style={{ borderColor: LINE }}
        />
        <button
          type="button"
          onClick={() => setName(randomName())}
          title="Rastgele isim"
          aria-label="Rastgele isim üret"
          className="shrink-0 rounded-lg border px-2.5 py-1.5 text-sm transition-transform active:scale-90"
          style={{ borderColor: LINE }}
        >
          🎲
        </button>
      </div>
      <label className="sr-only" aria-hidden>
        Web sitesi
        <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
      </label>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={BODY_MAX}
        rows={3}
        placeholder="Bu bölüm hakkında ne düşünüyorsun?"
        aria-label="Yorum"
        className="mt-2 w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#FF5A36]"
        style={{ borderColor: LINE }}
      />
      {error ? <p role="alert" className="mt-1 text-xs font-semibold" style={{ color: "#C0392B" }}>{error}</p> : null}
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[11px] leading-snug" style={{ color: MUTED }}>Gerçek adın gerekmiyor. Yorumun yalnız yöneticiye görünür.</p>
        <button
          type="submit"
          disabled={busy || body.trim().length < 2}
          className="shrink-0 rounded-full px-4 py-2 text-sm font-bold text-white transition-opacity disabled:opacity-40"
          style={{ background: ACCENT }}
        >
          {busy ? "Gönderiliyor…" : anon ? "Anonim gönder" : "Gönder"}
        </button>
      </div>
    </form>
  );
}
