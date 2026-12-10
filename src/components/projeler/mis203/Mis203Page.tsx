import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  BONUS, CHECKLIST, COMMENT_SECTIONS, D1_DETAIL, DAYS, DEADLINES, DECISIONS, LECTURE12, MERGE_RULES, MILESTONES, MIS203_PAGE_ID,
  QA, QUERIES, REQUIREMENTS, RISKS, ROLES, TALK, TEAM_NAME_MAX, WORKSPACE, type Day, type TaskStatus, type Who,
} from "@/lib/mis203-content";

/**
 * MIS203 team board. Open to anyone with the link: task statuses, checklist ticks, team names and
 * section comments are shared through /api/mis203-state and /api/comments.
 */

const SESSION_KEY = "qf_comment_session";
const ME_KEY = "mis203_me";
const POLL_MS = 20_000;

type Entry = { value: string; by: string | null; at: string };
type Comment = { id: string; section_id: string; author_name: string | null; body: string; created_at: string };
type Store = "loading" | "ready" | "off";

const ERRORS: Record<string, string> = {
  personal_data_not_allowed: "E-posta ya da telefon numarası yazma; sayfa herkese açık.",
  links_not_allowed: "Yorumlara bağlantı eklenemiyor.",
  invalid_name: "İsimde yalnız harf ve boşluk kullan (2–24 karakter).",
  rate_limited: "Kısa sürede çok değişiklik yapıldı. Birkaç dakika sonra tekrar dene.",
  invalid_fields: "Yorum en az 2 karakter olmalı.",
  storage_unavailable: "Kayıt şu an çalışmıyor, değişiklik kaydedilmedi.",
};

function sessionId(): string {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) { id = crypto.randomUUID(); localStorage.setItem(SESSION_KEY, id); }
    return id;
  } catch { return crypto.randomUUID(); }
}

function ago(iso: string, now: number) {
  const s = (now - Date.parse(iso)) / 1000;
  if (s < 60) return "az önce";
  if (s < 3600) return `${Math.floor(s / 60)} dk önce`;
  if (s < 86400) return `${Math.floor(s / 3600)} sa önce`;
  return new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

/* ---------- shared board state ---------- */

type BoardCtx = {
  store: Store;
  entries: Record<string, Entry>;
  me: string;
  setMe: (n: string) => void;
  now: number;
  set: (key: string, value: string) => Promise<string | null>;
  name: (who: Who) => string;
  comments: Comment[];
  commentStore: Store;
  addComment: (c: Comment) => void;
  reloadComments: () => void;
  openSection: string | null;
  setOpenSection: (id: string | null) => void;
  toast: (msg: string) => void;
};
const Ctx = createContext<BoardCtx | null>(null);
const useBoard = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("Board context missing");
  return c;
};

function BoardProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>("loading");
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const [me, setMeState] = useState("");
  const [now, setNow] = useState(0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentStore, setCommentStore] = useState<Store>("loading");
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const loadState = useCallback(async () => {
    try {
      const r = await fetch("/api/mis203-state", { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as { state: Record<string, Entry> };
      setEntries(d.state);
      setStore("ready");
    } catch { setStore((s) => (s === "ready" ? s : "off")); }
  }, []);

  const reloadComments = useCallback(async () => {
    try {
      const r = await fetch(`/api/comments?page=${MIS203_PAGE_ID}`, { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as { comments: Comment[] };
      setComments(d.comments);
      setCommentStore("ready");
    } catch { setCommentStore((s) => (s === "ready" ? s : "off")); }
  }, []);

  useEffect(() => {
    try { setMeState(localStorage.getItem(ME_KEY) ?? ""); } catch { /* private mode */ }
    setNow(Date.now());
    void loadState();
    void reloadComments();
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    const poll = window.setInterval(() => { if (document.visibilityState === "visible") { void loadState(); void reloadComments(); } }, POLL_MS);
    const onVis = () => { if (document.visibilityState === "visible") { void loadState(); void reloadComments(); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { window.clearInterval(tick); window.clearInterval(poll); document.removeEventListener("visibilitychange", onVis); };
  }, [loadState, reloadComments]);

  const setMe = useCallback((n: string) => {
    const v = n.trim().slice(0, 40);
    setMeState(v);
    try { localStorage.setItem(ME_KEY, v); } catch { /* ignore */ }
  }, []);

  const set = useCallback(async (key: string, value: string): Promise<string | null> => {
    const before = entries[key];
    const optimistic: Entry = { value, by: me || null, at: new Date().toISOString() };
    setEntries((e) => ({ ...e, [key]: optimistic }));
    try {
      const r = await fetch("/api/mis203-state", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key, value, session_id: sessionId(), author_name: me || null }),
      });
      const d = (await r.json().catch(() => ({}))) as { entry?: Entry; error?: string };
      if (!r.ok || !d.entry) throw new Error(d.error ?? "storage_unavailable");
      setEntries((e) => ({ ...e, [key]: d.entry as Entry }));
      return null;
    } catch (err) {
      setEntries((e) => { const n = { ...e }; if (before) n[key] = before; else delete n[key]; return n; });
      const msg = ERRORS[(err as Error).message] ?? ERRORS["storage_unavailable"]!;
      toast(msg);
      return msg;
    }
  }, [entries, me, toast]);

  const name = useCallback((who: Who) => {
    if (who === "all") return "Herkes";
    const role = ROLES.find((r) => r.id === who);
    return entries[`n:${who}`]?.value || role?.code || who;
  }, [entries]);

  const value = useMemo<BoardCtx>(() => ({
    store, entries, me, setMe, now, set, name, comments, commentStore,
    addComment: (c) => setComments((l) => [...l, c]),
    reloadComments: () => void reloadComments(),
    openSection, setOpenSection, toast,
  }), [store, entries, me, setMe, now, set, name, comments, commentStore, reloadComments, openSection, toast]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <CommentDrawer />
      {toastMsg ? <div role="status" className="m2-toast">{toastMsg}</div> : null}
    </Ctx.Provider>
  );
}

/* ---------- page ---------- */

export function Mis203Page() {
  return (
    // .m2 wraps the provider so the drawer and toast it renders get the same CSS variables.
    <div className="m2">
      <style>{CSS}</style>
      <BoardProvider>
        <div className="m2-bg" aria-hidden><span /><span /><span /></div>
        <TopBar />
        <main>
          <Hero />
          <Milestones />
          <Team />
          <Plan />
          <Decisions />
          <Requirements />
          <Queries />
          <Bonus />
          <Workspace />
          <Talk />
          <Checklist />
          <Footer />
        </main>
      </BoardProvider>
    </div>
  );
}

function TopBar() {
  const { me, setMe, store } = useBoard();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  return (
    <header className="m2-top">
      <a href="/projeler" className="m2-brand" aria-label="QualiFi Lab projeleri">
        <span className="m2-logo" aria-hidden>⚽</span>
        <span>MIS203 <b>· Anadolu Ligi</b></span>
      </a>
      <nav className="m2-nav" aria-label="Bölümler">
        <a href="#takvim">Takvim</a><a href="#ekip">Ekip</a><a href="#plan">Plan</a><a href="#sorgular">Sorgular</a><a href="#sunum">Sunum</a>
      </nav>
      {editing ? (
        <form
          className="m2-me-form"
          onSubmit={(e) => { e.preventDefault(); setMe(draft); setEditing(false); }}
        >
          <input autoFocus value={draft} maxLength={40} placeholder="Adın" onChange={(e) => setDraft(e.target.value)} aria-label="Adın" />
          <button type="submit">Kaydet</button>
        </form>
      ) : (
        <button type="button" className="m2-me" onClick={() => { setDraft(me); setEditing(true); }} title="Değişikliklerin ve yorumların bu adla görünür">
          <span className={`m2-live ${store}`} aria-hidden />
          {me ? me : "Adını yaz"}
        </button>
      )}
    </header>
  );
}

function useProgress(filter?: Who) {
  const { entries } = useBoard();
  const tasks = DAYS.flatMap((d) => d.tasks).filter((t) => !filter || t.who === filter);
  const done = tasks.filter((t) => entries[`t:${t.id}`]?.value === "done").length;
  const doing = tasks.filter((t) => entries[`t:${t.id}`]?.value === "doing").length;
  return { total: tasks.length, done, doing, pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
}

function Hero() {
  const { now } = useBoard();
  const p = useProgress();
  const next = DEADLINES.find((d) => Date.parse(d.at) > now) ?? DEADLINES[DEADLINES.length - 1]!;
  const left = Math.max(0, Date.parse(next.at) - now);
  const parts = [
    ["gün", Math.floor(left / 86_400_000)],
    ["saat", Math.floor(left / 3_600_000) % 24],
    ["dk", Math.floor(left / 60_000) % 60],
    ["sn", Math.floor(left / 1000) % 60],
  ] as const;
  const today = todayDay(now);
  return (
    <section className="m2-hero m2-wrap">
      <p className="m2-eyebrow">MIS203 Database Management · Dönem projesi · Konu 09</p>
      <h1 className="m2-h1">Anadolu<br />Futbol Ligi</h1>
      <div className="m2-stamp">5 kişi · 4 gün · 17 Aralık</div>
      <p className="m2-lead">
        Kulüpler, oyuncular, transferler, maçlar ve hakemler için ilişkisel veritabanı. Bu sayfa ekibin çalışma panosu:
        görevlerin durumunu işaretle, rolündeki K yerine adını yaz, her bölüme yorum bırak. Değişiklikler herkese anında görünür.
      </p>

      <div className="m2-count" aria-live="off">
        <div className="m2-count-label">
          <b>{next.label}</b>
          <span>{new Date(next.at).toLocaleString("tr-TR", { weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" })} · {next.note}</span>
        </div>
        <div className="m2-digits" role="timer" aria-label={`${next.label} için kalan süre`}>
          {parts.map(([label, v], i) => (
            <div key={label} className="m2-digit">
              <b>{now ? String(v).padStart(2, "0") : "--"}</b><span>{label}</span>
              {i < parts.length - 1 ? <i aria-hidden>:</i> : null}
            </div>
          ))}
        </div>
      </div>

      <div className="m2-cta">
        <a className="m2-btn m2-btn-fill" href={`#${today?.id ?? "plan"}`}>＋ {today ? `Bugün: ${today.label}` : "Plana git"}</a>
        <a className="m2-btn m2-btn-line" href="#ekip">Adını ekibe yaz</a>
      </div>

      <div className="m2-progress" aria-label={`Genel ilerleme yüzde ${p.pct}`}>
        <div className="m2-progress-bar"><span style={{ width: `${p.pct}%` }} /><span className="m2-doing" style={{ width: `${p.total ? (p.doing / p.total) * 100 : 0}%` }} /></div>
        <div className="m2-progress-meta"><b>%{p.pct}</b> tamam · {p.done}/{p.total} görev bitti · {p.doing} görev sürüyor</div>
      </div>
    </section>
  );
}

function todayDay(now: number): Day | undefined {
  if (!now) return undefined;
  const iso = new Date(now).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
  return DAYS.find((d) => d.iso === iso) ?? (iso > "2026-12-14" && iso <= "2026-12-17" ? DAYS[4] : undefined);
}

function Milestones() {
  const { now } = useBoard();
  const iso = now ? new Date(now).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" }) : "";
  return (
    <section id="takvim" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <div className="m2-track" role="list">
        {MILESTONES.map((m) => {
          const state = !iso ? "future" : m.iso < iso ? "past" : m.iso === iso ? "today" : "future";
          return (
            <div key={m.iso} role="listitem" className={`m2-ms ${state} ${"alert" in m && m.alert ? "alert" : ""}`}>
              <span className="m2-ms-dot" aria-hidden />
              <b>{m.date}</b>
              <span>{m.day}</span>
              <em>{m.title}</em>
              {state === "today" ? <small>bugün</small> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function SectionHead({ id, kicker, title, children }: { id: string; kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="m2-head">
      <div>
        <p className="m2-kicker">{kicker}</p>
        <h2 className="m2-h2">{title}</h2>
        {children}
      </div>
      <CommentButton section={id} />
    </div>
  );
}

function Team() {
  return (
    <section id="ekip" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <SectionHead id="ekip" kicker="5 rol · her rolün bir yedek kontrol alanı var" title="Ekip.">
        <p className="m2-sub">Rolünü seç, K yerine adını yaz. Ad herkese görünür; soyad şart değil.</p>
      </SectionHead>
      <div className="m2-team">
        {ROLES.map((r) => <RoleCard key={r.id} role={r} />)}
      </div>
    </section>
  );
}

function RoleCard({ role }: { role: (typeof ROLES)[number] }) {
  const { entries, set, store } = useBoard();
  const saved = entries[`n:${role.id}`]?.value ?? "";
  const [draft, setDraft] = useState(saved);
  const focused = useRef(false);
  useEffect(() => { if (!focused.current) setDraft(saved); }, [saved]);
  const p = useProgress(role.id);
  const commit = async () => {
    focused.current = false;
    const v = draft.trim();
    if (v === saved) return;
    const err = await set(`n:${role.id}`, v);
    if (err) setDraft(saved);
  };
  return (
    <article className="m2-card m2-role">
      <div className="m2-role-top">
        <span className="m2-code">{role.code}</span>
        <span className="m2-role-title">{role.title}</span>
      </div>
      <label className="m2-name">
        <span className="sr-only">{role.code} adı</span>
        <input
          value={draft}
          maxLength={TEAM_NAME_MAX}
          placeholder="Adını yaz"
          disabled={store === "off"}
          onFocus={() => { focused.current = true; }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
        />
      </label>
      <p className="m2-role-owns">{role.owns}</p>
      <p className="m2-role-rev">Kontrol eder: {role.reviews}</p>
      <div className="m2-mini"><span style={{ width: `${p.pct}%` }} /></div>
      <p className="m2-mini-meta">{p.done}/{p.total} görev bitti</p>
    </article>
  );
}

const STATUS_LABEL: Record<TaskStatus, string> = { todo: "Yapılacak", doing: "Sürüyor", done: "Bitti" };
const NEXT: Record<TaskStatus, TaskStatus> = { todo: "doing", doing: "done", done: "todo" };

function StatusButton({ k, cycle = true }: { k: string; cycle?: boolean }) {
  const { entries, set, store } = useBoard();
  const status = ((entries[k]?.value as TaskStatus | undefined) ?? "todo");
  const next = cycle ? NEXT[status] : status === "done" ? "todo" : "done";
  return (
    <button
      type="button"
      className={`m2-status ${status}`}
      disabled={store === "off"}
      onClick={() => void set(k, next)}
      aria-label={`Durum: ${STATUS_LABEL[status]}. Değiştirmek için tıkla (${STATUS_LABEL[next]}).`}
    >
      <span className="m2-status-dot" aria-hidden>{status === "done" ? "✓" : status === "doing" ? "●" : ""}</span>
      {STATUS_LABEL[status]}
    </button>
  );
}

function Plan() {
  const { name, now } = useBoard();
  const [filter, setFilter] = useState<Who | "any">("any");
  const today = todayDay(now);
  return (
    <section id="plan" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <p className="m2-kicker">11–17 Aralık · durumu değiştirmek için düğmeye tıkla: Yapılacak → Sürüyor → Bitti</p>
      <h2 className="m2-h2 m2-h2-xl">Dört gün.<br />Bir teslim.</h2>
      <div className="m2-chips" role="group" aria-label="Kişiye göre süz">
        {(["any", "all", ...ROLES.map((r) => r.id)] as (Who | "any")[]).map((w) => (
          <button key={w} type="button" aria-pressed={filter === w} className={filter === w ? "on" : ""} onClick={() => setFilter(w)}>
            {w === "any" ? "Hepsi" : w === "all" ? "Ortak" : name(w)}
          </button>
        ))}
      </div>
      <div className="m2-days">
        {DAYS.map((d) => <DayCard key={d.id} day={d} filter={filter} isToday={today?.id === d.id} />)}
      </div>
    </section>
  );
}

function DayCard({ day, filter, isToday }: { day: Day; filter: Who | "any"; isToday: boolean }) {
  const { entries, name, now } = useBoard();
  const tasks = day.tasks.filter((t) => filter === "any" || t.who === filter);
  const done = day.tasks.filter((t) => entries[`t:${t.id}`]?.value === "done").length;
  return (
    <article id={day.id} className={`m2-card m2-day ${isToday ? "today" : ""}`}>
      <div className="m2-day-head">
        <div>
          <p className="m2-day-date">{day.label} · {day.date}{isToday ? <span className="m2-today">Bugün</span> : null}</p>
          <h3 className="m2-h3">{day.title}</h3>
          <p className="m2-out">Gün sonu: {day.output}</p>
        </div>
        <div className="m2-day-side">
          <span className="m2-day-count">{done}/{day.tasks.length}</span>
          <CommentButton section={day.id} />
        </div>
      </div>
      {tasks.length === 0 ? <p className="m2-empty">Bu kişinin bu gün görevi yok.</p> : (
        <ul className="m2-tasks">
          {tasks.map((t) => {
            const e = entries[`t:${t.id}`];
            return (
              <li key={t.id} className={`m2-task ${e?.value ?? "todo"} ${t.flag ? "flag" : ""}`}>
                <span className={`m2-who ${t.who}`}>{name(t.who)}</span>
                <span className="m2-task-text">{t.text}{t.flag ? <span className="m2-flag">kritik</span> : null}</span>
                <span className="m2-task-side">
                  <StatusButton k={`t:${t.id}`} />
                  {/* Always present so the row does not jump under the cursor after the first click. */}
                  <small>{e ? `${e.by ?? "anonim"} · ${ago(e.at, now || Date.now())}` : " "}</small>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {day.id === "d1" ? <Day1Detail filter={filter} /> : null}
    </article>
  );
}

function Day1Detail({ filter }: { filter: Who | "any" }) {
  const { name } = useBoard();
  const people = D1_DETAIL.deliverables.filter((d) => filter === "any" || filter === "all" || d.who === filter);
  return (
    <details className="m2-detail" open>
      <summary>Ayrıntılı plan: gündem, 17 tablo, kim ne teslim eder</summary>

      <h4>Sabah toplantısı (2 saat)</h4>
      <ol className="m2-agenda">
        {D1_DETAIL.agenda.map(([t, what, who]) => <li key={t}><span>{t}</span><p>{what}</p><em>{who}</em></li>)}
      </ol>

      <h4>Kilitlenecek 17 tablo</h4>
      <div className="m2-table-wrap">
        <table className="m2-table small">
          <thead><tr><th>Tablo</th><th>Anahtar</th><th>Not</th></tr></thead>
          <tbody>{D1_DETAIL.tables.map(([t, k, n]) => <tr key={t}><td><b>{t}</b></td><td>{k}</td><td>{n}</td></tr>)}</tbody>
        </table>
      </div>

      <h4>Kişi başı teslim</h4>
      <div className="m2-deliver">
        {people.map((d) => (
          <div key={d.who} className="m2-deliver-card">
            <span className={`m2-who ${d.who}`}>{name(d.who)}</span>
            <ul>{d.items.map((i) => <li key={i}>{i}</li>)}</ul>
            <p><b>Bitti sayılır:</b> {d.done}</p>
          </div>
        ))}
      </div>

      <h4>Akşam kontrolü (1 saat)</h4>
      <ol className="m2-ol">{D1_DETAIL.evening.map((e) => <li key={e}>{e}</li>)}</ol>
    </details>
  );
}

function Decisions() {
  return (
    <section id="kararlar" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <SectionHead id="kararlar" kicker="1. gün sabah toplantısında kilitlendi" title="14 ortak karar." />
      <div className="m2-grid2">
        {DECISIONS.map((d, i) => (
          <div key={d.topic} className="m2-dec">
            <span className="m2-dec-no">{String(i + 1).padStart(2, "0")}</span>
            <div><b>{d.topic}</b><p>{d.choice}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Requirements() {
  return (
    <section id="gereksinimler" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <SectionHead id="gereksinimler" kicker="Yönergedeki zorunlu öğeler, bizdeki karşılıkları" title="Ne kuruyoruz." />
      <div className="m2-grid3">
        {REQUIREMENTS.map((g) => (
          <article key={g.group} className="m2-card m2-req">
            <h3 className="m2-h3">{g.group}</h3>
            <dl>{g.items.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}</dl>
          </article>
        ))}
      </div>
    </section>
  );
}

function Queries() {
  const { name } = useBoard();
  return (
    <section id="sorgular" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <SectionHead id="sorgular" kicker="Numaralar script ve raporda aynı · her sorgu 4 parça" title="23 sorgu." />
      <div className="m2-card m2-table-wrap">
        <table className="m2-table">
          <thead><tr><th>No</th><th>Kategori</th><th>İş sorusu</th><th>Sahip</th></tr></thead>
          <tbody>
            {QUERIES.map((q) => (
              <tr key={q.no}><td><b>{q.no}</b></td><td>{q.cat}</td><td>{q.q}</td><td><span className={`m2-who ${q.who}`}>{name(q.who)}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m2-note">Canlı demoda: Q13 (lig tablosu), Q07 (self join), Q19 (gol krallığı).</p>
    </section>
  );
}

function Bonus() {
  return (
    <section id="bonus" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <SectionHead id="bonus" kicker="Vakit kalırsa değil: planın parçası" title="Bonus." />
      <div className="m2-grid2">
        <article className="m2-card m2-dark">
          <h3 className="m2-h3">Ekstra işler</h3>
          <ul className="m2-list">{BONUS.map((b) => <li key={b.text}><span>{b.text}</span><b>{b.who}</b></li>)}</ul>
          <p className="m2-note">05_bonus.sql en son çalışır; hata verse bile 01–04'ü etkilemez. DDL trigger'ın DROP TRIGGER satırı yorum olarak dosyanın sonunda.</p>
        </article>
        <article className="m2-card">
          <h3 className="m2-h3">Ders 12 slaytları</h3>
          <table className="m2-table small">
            <thead><tr><th>Konu</th><th>Slayt</th><th>Sahip</th></tr></thead>
            <tbody>{LECTURE12.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
          <p className="m2-note">Slaytlarda yok, eski derslerde aranacak: WITH CHECK OPTION ve indeks (K3), UNION/CASE/COALESCE (K4), MERGE (K5).</p>
        </article>
      </div>
    </section>
  );
}

function Workspace() {
  return (
    <section id="ortam" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <SectionHead id="ortam" kicker="Ortak veritabanı sunucusu yok: herkes kendi DBeaver'ında 01 → 05 çalıştırır" title="Nasıl birleşiyoruz." />
      <div className="m2-grid2">
        <article className="m2-card">
          <h3 className="m2-h3">Ortam</h3>
          <dl className="m2-dl">{WORKSPACE.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </article>
        <article className="m2-card">
          <h3 className="m2-h3">Kurallar</h3>
          <ol className="m2-ol">{MERGE_RULES.map((r) => <li key={r}>{r}</li>)}</ol>
        </article>
      </div>
    </section>
  );
}

function Talk() {
  return (
    <section id="sunum" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <SectionHead id="sunum" kicker="17 Aralık Perşembe · 5 dk sunum + 10 dk soru · 12. dakikada durduruluyor" title="Sunum." />
      <div className="m2-grid2">
        <article className="m2-card">
          <ol className="m2-talk">
            {TALK.map((t) => <li key={t.time}><span>{t.time}</span><b>{t.part}</b><em>{t.who}</em></li>)}
          </ol>
          <p className="m2-note">Telefondan veya kâğıttan okuyan sıfır alır. Laptop, HDMI/USB-C adaptörü ve şarj hazır.</p>
        </article>
        <article className="m2-card m2-blue">
          <h3 className="m2-h3">Herkes cevaplayabilmeli</h3>
          <ul className="m2-qa">{QA.map((q) => <li key={q}>{q}</li>)}</ul>
        </article>
      </div>
      <div className="m2-risks">
        {RISKS.map(([r, m]) => <div key={r} className="m2-risk"><b>{r}</b><p>{m}</p></div>)}
      </div>
    </section>
  );
}

function Checklist() {
  const { entries } = useBoard();
  const done = CHECKLIST.filter((c) => entries[`c:${c.id}`]?.value === "done").length;
  return (
    <section id="kontrol" className="m2-wrap m2-section">
      <div className="m2-rule" />
      <SectionHead id="kontrol" kicker={`Yüklemeden önce · ${done}/${CHECKLIST.length} işaretli`} title="Son kontrol." />
      <div className="m2-card">
        <ul className="m2-check">
          {CHECKLIST.map((c) => (
            <li key={c.id} className={entries[`c:${c.id}`]?.value === "done" ? "done" : ""}>
              <StatusButton k={`c:${c.id}`} cycle={false} />
              <b>{c.area}</b>
              <span>{c.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Footer() {
  const { store } = useBoard();
  return (
    <footer className="m2-wrap m2-foot">
      <div className="m2-rule" />
      <p>
        Bu pano herkese açık: linki olan herkes görev durumlarını, isimleri ve yorumları değiştirebilir. Her değişiklik
        geçmişiyle saklanır ve gerekirse geri alınır. E-posta, telefon ve bağlantı yazılamaz.
        {store === "off" ? " Kayıt şu an çalışmıyor; sayfa salt okunur." : ""}
      </p>
      <a href="/projeler">← QualiFi Lab projeleri</a>
    </footer>
  );
}

/* ---------- comments ---------- */

function CommentButton({ section }: { section: string }) {
  const { comments, commentStore, setOpenSection } = useBoard();
  if (commentStore === "off") return null;
  const n = comments.filter((c) => c.section_id === section).length;
  const label = COMMENT_SECTIONS.find(([id]) => id === section)?.[1] ?? section;
  return (
    <button type="button" className={`m2-cbtn ${n ? "has" : ""}`} onClick={() => setOpenSection(section)} aria-label={`${label}: ${n} yorum. Yorumları aç`}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /></svg>
      {n ? n : "Yorum"}
    </button>
  );
}

function CommentDrawer() {
  const { openSection, setOpenSection, comments, addComment, me, setMe, now, reloadComments } = useBoard();
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openSection) return;
    setName(me);
    setError(null);
    reloadComments();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenSection(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSection]);

  const list = comments.filter((c) => c.section_id === openSection);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [list.length, openSection]);
  if (!openSection) return null;
  const label = COMMENT_SECTIONS.find(([id]) => id === openSection)?.[1] ?? openSection;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const author = name.trim();
      if (author !== me) setMe(author);
      const r = await fetch("/api/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ page_id: MIS203_PAGE_ID, section_id: openSection, session_id: sessionId(), author_name: author || null, body, website: hp || undefined }),
      });
      const d = (await r.json().catch(() => ({}))) as { comment?: Comment; error?: string };
      if (!r.ok) throw new Error(d.error ?? "storage_unavailable");
      if (d.comment) addComment(d.comment);
      setBody("");
    } catch (err) {
      setError(ERRORS[(err as Error).message] ?? ERRORS["storage_unavailable"]!);
    } finally { setBusy(false); }
  };

  return (
    <div className="m2-drawer-wrap" role="dialog" aria-modal="true" aria-label={`${label} yorumları`}>
      <button type="button" className="m2-dim" aria-label="Kapat" onClick={() => setOpenSection(null)} />
      <div className="m2-drawer">
        <div className="m2-drawer-head">
          <div><p className="m2-kicker">Yorumlar</p><h3 className="m2-h3">{label}</h3></div>
          <button type="button" className="m2-x" onClick={() => setOpenSection(null)} aria-label="Kapat">×</button>
        </div>
        <div className="m2-clist" ref={listRef}>
          {list.length === 0 ? <p className="m2-empty">Henüz yorum yok. İlk yorumu sen yaz.</p> : list.map((c) => (
            <div key={c.id} className="m2-comment">
              <div className="m2-comment-meta"><b>{c.author_name ?? "Anonim"}</b><span>{ago(c.created_at, now || Date.now())}</span></div>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
        <form className="m2-cform" onSubmit={submit}>
          <input value={name} maxLength={40} placeholder="Adın (isteğe bağlı)" onChange={(e) => setName(e.target.value)} aria-label="Adın" />
          <textarea value={body} maxLength={600} rows={3} placeholder="Yorumun, sorun ya da önerin" onChange={(e) => setBody(e.target.value)} aria-label="Yorum" required />
          <input className="m2-hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-hidden />
          {error ? <p className="m2-err" role="alert">{error}</p> : null}
          <div className="m2-cform-foot">
            <span>{body.length}/600 · herkese açık</span>
            <button type="submit" className="m2-btn m2-btn-fill small" disabled={busy || body.trim().length < 2}>{busy ? "Gönderiliyor" : "Gönder"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- styles ---------- */

const CSS = `
.m2{--bg:#E8EBEF;--ink:#0B0B0F;--muted:#4A5160;--blue:#1900F7;--blue-soft:#DCE3FF;--card:#fff;--line:#C9CED6;--ok:#0E9F6E;--warn:#E8A317;--red:#E5341D;
  position:relative;min-height:100vh;background:var(--bg);color:var(--ink);font-family:'Onest Variable',system-ui,sans-serif;overflow-x:clip}
.m2 *{box-sizing:border-box}
.m2-bg{position:fixed;inset:0;pointer-events:none;z-index:0}
.m2-bg span{position:absolute;border-radius:50%;filter:blur(80px);opacity:.55;background:radial-gradient(circle,#8FA8FF 0,#B9C8FF 45%,transparent 70%)}
.m2-bg span:nth-child(1){width:46vw;height:46vw;left:-10vw;top:10vh;animation:m2-float 18s ease-in-out infinite}
.m2-bg span:nth-child(2){width:40vw;height:40vw;right:-8vw;top:-6vh;animation:m2-float 22s ease-in-out infinite reverse}
.m2-bg span:nth-child(3){width:34vw;height:34vw;right:12vw;bottom:-10vh;opacity:.35;animation:m2-float 26s ease-in-out infinite}
@keyframes m2-float{50%{transform:translate(4vw,6vh) scale(1.08)}}
.m2 main,.m2-top{position:relative;z-index:1}
.m2-wrap{max-width:1180px;margin:0 auto;padding:0 20px}
@media(min-width:768px){.m2-wrap{padding:0 40px}}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

.m2-top{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:16px;padding:12px 20px;background:rgba(232,235,239,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
@media(min-width:768px){.m2-top{padding:14px 40px}}
.m2-brand{display:flex;align-items:center;gap:10px;font-weight:700;color:var(--ink);text-decoration:none;white-space:nowrap}
.m2-brand b{font-weight:500;color:var(--muted)}
.m2-logo{display:grid;place-items:center;width:34px;height:34px;border-radius:12px;background:linear-gradient(135deg,#1900F7,#7B6CFF);font-size:18px}
.m2-nav{display:none;gap:22px;margin-left:auto;font-weight:600;font-size:14px}
.m2-nav a{color:var(--ink);text-decoration:none;opacity:.7}.m2-nav a:hover{opacity:1}
@media(min-width:900px){.m2-nav{display:flex}}
.m2-me{margin-left:auto;display:flex;align-items:center;gap:8px;border:1.5px solid var(--ink);border-radius:999px;padding:8px 16px;background:transparent;font:600 14px/1 inherit;color:var(--ink);cursor:pointer}
@media(min-width:900px){.m2-me,.m2-me-form{margin-left:12px}}
.m2-me-form{margin-left:auto;display:flex;gap:6px}
.m2-me-form input{width:140px;border:1.5px solid var(--ink);border-radius:999px;padding:8px 14px;font:inherit;background:#fff}
.m2-me-form button{border-radius:999px;border:0;background:var(--blue);color:#fff;padding:8px 14px;font-weight:700;cursor:pointer}
.m2-live{width:8px;height:8px;border-radius:50%;background:#9AA0AE}
.m2-live.ready{background:var(--ok);box-shadow:0 0 0 4px rgba(14,159,110,.18)}
.m2-live.off{background:var(--red)}

.m2-hero{padding-top:56px;padding-bottom:40px}
.m2-eyebrow{font-weight:600;font-size:14px;color:var(--muted);margin:0 0 18px}
.m2-h1,.m2-h2,.m2-h3{font-family:'Schibsted Grotesk Variable',system-ui,sans-serif;margin:0}
.m2-h1{font-weight:900;text-transform:uppercase;letter-spacing:-.045em;line-height:.86;font-size:clamp(56px,11.5vw,156px)}
.m2-stamp{display:inline-block;margin-top:18px;background:var(--blue);color:#fff;font-family:'Schibsted Grotesk Variable',sans-serif;font-weight:900;text-transform:uppercase;letter-spacing:-.03em;font-size:clamp(26px,5vw,60px);line-height:1;padding:10px 18px 12px}
.m2-lead{max-width:680px;font-size:clamp(17px,1.6vw,20px);line-height:1.55;color:#262B36;margin:28px 0 0}
.m2-count{margin-top:34px;display:flex;flex-wrap:wrap;align-items:flex-end;gap:14px 40px}
.m2-count-label b{display:block;font-size:17px}.m2-count-label span{font-size:14px;color:var(--muted)}
.m2-digits{display:flex;gap:6px}
.m2-digit{position:relative;display:flex;flex-direction:column;align-items:flex-start;padding-right:18px}
.m2-digit b{font-family:'Schibsted Grotesk Variable',sans-serif;font-weight:900;font-size:clamp(40px,6vw,64px);line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.m2-digit span{font-size:12px;color:var(--muted);margin-top:4px}
.m2-digit i{position:absolute;right:2px;top:6px;font-style:normal;font-weight:800;font-size:28px;color:#A3AAB8}
.m2-cta{margin-top:32px;display:flex;flex-wrap:wrap;gap:12px}
.m2-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;padding:16px 28px;font-weight:700;font-size:16px;text-decoration:none;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease}
.m2-btn:hover{transform:translateY(-2px)}
.m2-btn-fill{background:var(--blue);color:#fff;border:0;box-shadow:0 10px 30px -10px rgba(25,0,247,.6)}
.m2-btn-fill:disabled{opacity:.45;cursor:not-allowed;transform:none}
.m2-btn-line{border:1.5px solid var(--ink);color:var(--ink);background:transparent}
.m2-btn.small{padding:10px 18px;font-size:14px}
.m2-progress{margin-top:36px;max-width:620px}
.m2-progress-bar{position:relative;display:flex;height:12px;border-radius:999px;background:#fff;overflow:hidden;box-shadow:inset 0 0 0 1px var(--line)}
.m2-progress-bar span{display:block;height:100%;background:var(--blue);transition:width .5s ease}
.m2-progress-bar .m2-doing{background:#9C92FF}
.m2-progress-meta{margin-top:8px;font-size:14px;color:var(--muted)}.m2-progress-meta b{color:var(--ink);font-size:16px}

.m2-section{padding-top:28px;padding-bottom:40px;scroll-margin-top:70px}
.m2-rule{height:1.5px;background:var(--ink);opacity:.75;margin-bottom:36px}
.m2-track{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(110px,1fr);overflow-x:auto;position:relative;padding-bottom:6px}
.m2-track::before{content:"";position:absolute;left:30px;right:30px;top:11px;height:2px;background:#AEB5C2}
.m2-ms{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:0 6px}
.m2-ms-dot{width:24px;height:24px;border-radius:50%;background:var(--bg);border:3px solid #8C94A3;position:relative;z-index:1;margin-bottom:8px}
.m2-ms.past .m2-ms-dot{background:var(--ink);border-color:var(--ink)}
.m2-ms.today .m2-ms-dot{background:var(--blue);border-color:var(--blue);box-shadow:0 0 0 6px rgba(25,0,247,.18);animation:m2-pulse 1.8s ease-in-out infinite}
.m2-ms.alert .m2-ms-dot{border-color:var(--red)}
@keyframes m2-pulse{50%{box-shadow:0 0 0 12px rgba(25,0,247,.05)}}
.m2-ms b{font-family:'Schibsted Grotesk Variable',sans-serif;font-size:20px;letter-spacing:-.02em}
.m2-ms span{font-size:13px;color:var(--muted)}
.m2-ms em{font-style:normal;font-weight:700;font-size:13px;color:var(--blue)}
.m2-ms.alert em{color:var(--red)}
.m2-ms small{margin-top:4px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;background:var(--blue);color:#fff;border-radius:999px;padding:3px 8px}

.m2-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:24px}
.m2-kicker{margin:0 0 10px;font-weight:600;font-size:14px;color:var(--muted)}
.m2-h2{font-weight:900;text-transform:uppercase;letter-spacing:-.04em;line-height:.9;font-size:clamp(44px,7vw,92px)}
.m2-h2-xl{font-size:clamp(52px,9vw,124px);margin-bottom:26px}
.m2-sub{margin:14px 0 0;color:var(--muted);max-width:560px}
.m2-h3{font-weight:800;font-size:22px;letter-spacing:-.02em;line-height:1.15}
.m2-card{background:var(--card);border-radius:28px;padding:24px;box-shadow:0 1px 0 rgba(11,11,15,.04),0 20px 40px -30px rgba(20,30,80,.35)}
@media(min-width:768px){.m2-card{padding:30px}}
.m2-dark{background:var(--ink);color:#fff}.m2-dark .m2-note{color:#B7BDCB}
.m2-blue{background:var(--blue);color:#fff}
.m2-note{font-size:14px;color:var(--muted);margin:16px 0 0;line-height:1.5}

.m2-team{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.m2-role{display:flex;flex-direction:column;gap:10px}
.m2-role-top{display:flex;align-items:center;gap:10px}
.m2-code{font-family:'Schibsted Grotesk Variable',sans-serif;font-weight:900;font-size:28px;letter-spacing:-.03em;color:var(--blue)}
.m2-role-title{font-size:13px;font-weight:700;color:var(--muted)}
.m2-name input{width:100%;border:0;border-bottom:2px solid var(--line);padding:6px 0;font:800 22px/1.2 'Schibsted Grotesk Variable',sans-serif;letter-spacing:-.02em;background:transparent;color:var(--ink)}
.m2-name input:focus{outline:none;border-color:var(--blue)}
.m2-name input::placeholder{color:#B4BAC6}
.m2-role-owns{font-size:14px;line-height:1.45;margin:0;flex:1}
.m2-role-rev{font-size:12px;color:var(--muted);margin:0}
.m2-mini{height:6px;border-radius:999px;background:#EEF0F4;overflow:hidden}
.m2-mini span{display:block;height:100%;background:var(--blue);transition:width .5s}
.m2-mini-meta{font-size:12px;color:var(--muted);margin:0}

.m2-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px}
.m2-chips button{border:1.5px solid var(--ink);background:transparent;border-radius:999px;padding:8px 16px;font:600 14px/1 inherit;color:var(--ink);cursor:pointer}
.m2-chips button.on{background:var(--ink);color:#fff}
.m2-days{display:grid;gap:18px}
.m2-day{scroll-margin-top:80px}
.m2-day.today{box-shadow:0 0 0 3px var(--blue),0 30px 60px -30px rgba(25,0,247,.45)}
.m2-day-head{display:flex;justify-content:space-between;gap:16px;margin-bottom:16px}
.m2-day-date{margin:0 0 6px;font-weight:700;font-size:14px;color:var(--blue);display:flex;align-items:center;gap:8px}
.m2-today{background:var(--blue);color:#fff;border-radius:999px;padding:2px 10px;font-size:12px}
.m2-day .m2-h3{font-size:clamp(24px,3vw,34px);text-transform:uppercase;font-weight:900;letter-spacing:-.03em}
.m2-out{margin:8px 0 0;font-size:14px;color:var(--muted)}
.m2-day-side{display:flex;flex-direction:column;align-items:flex-end;gap:10px}
.m2-day-count{font-family:'Schibsted Grotesk Variable',sans-serif;font-weight:900;font-size:30px;letter-spacing:-.03em}
.m2-tasks{list-style:none;margin:0;padding:0;display:grid}
.m2-task{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center;padding:14px 0;border-top:1px solid #ECEEF2}
@media(min-width:720px){.m2-task{grid-template-columns:96px 1fr auto}}
.m2-task-text{font-size:15px;line-height:1.45}
.m2-task.done .m2-task-text{color:#8B92A0;text-decoration:line-through;text-decoration-color:rgba(11,11,15,.25)}
.m2-task-side{grid-column:1/-1;display:flex;align-items:center;gap:10px}
@media(min-width:720px){.m2-task-side{grid-column:auto;flex-direction:column;align-items:flex-end;gap:4px}}
.m2-task-side small{font-size:11px;color:var(--muted)}
.m2-flag{margin-left:8px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--red)}
.m2-who{display:inline-block;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:800;border-radius:999px;padding:4px 10px;background:#EEF0F4;color:var(--ink)}
.m2-who.all{background:var(--ink);color:#fff}
.m2-who.k1{background:#DCE3FF;color:#1900F7}.m2-who.k2{background:#DDF4EA;color:#08704D}.m2-who.k3{background:#FFE9D6;color:#A24C00}.m2-who.k4{background:#F3E1FF;color:#7A1FB0}.m2-who.k5{background:#FFE0E5;color:#B0122F}
.m2-status{display:inline-flex;align-items:center;gap:8px;min-width:118px;border-radius:999px;padding:8px 14px;font:700 13px/1 inherit;cursor:pointer;border:1.5px solid #B7BDC9;background:#fff;color:var(--ink);transition:background .15s,border-color .15s}
.m2-status:disabled{cursor:not-allowed;opacity:.55}
.m2-status-dot{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;border:1.5px solid currentColor;font-size:10px}
.m2-status.doing{border-color:var(--warn);background:#FFF6E2;color:#8A5A00}
.m2-status.done{border-color:var(--ok);background:var(--ok);color:#fff}
.m2-empty{color:var(--muted);font-size:14px;margin:6px 0}

.m2-grid2{display:grid;gap:16px}@media(min-width:860px){.m2-grid2{grid-template-columns:1fr 1fr}}
.m2-grid3{display:grid;gap:16px}@media(min-width:900px){.m2-grid3{grid-template-columns:repeat(3,1fr)}}
.m2-dec{display:flex;gap:16px;background:rgba(255,255,255,.72);border-radius:22px;padding:18px 20px}
.m2-dec-no{font-family:'Schibsted Grotesk Variable',sans-serif;font-weight:900;font-size:26px;color:var(--blue);letter-spacing:-.03em}
.m2-dec b{font-size:15px}.m2-dec p{margin:4px 0 0;font-size:14px;line-height:1.45;color:#323846}
.m2-req dl,.m2-dl{margin:14px 0 0;display:grid;gap:12px}
.m2-req dt,.m2-dl dt{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--blue)}
.m2-req dd,.m2-dl dd{margin:2px 0 0;font-size:14px;line-height:1.45}
.m2-table-wrap{padding:8px 8px 8px;overflow-x:auto}
.m2-table{width:100%;border-collapse:collapse;font-size:14px}
.m2-table th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);padding:12px 14px;border-bottom:1.5px solid var(--ink)}
.m2-table td{padding:11px 14px;border-bottom:1px solid #ECEEF2;vertical-align:top}
.m2-table.small th,.m2-table.small td{padding:9px 8px}
.m2-list{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:12px}
.m2-list li{display:flex;justify-content:space-between;gap:12px;font-size:15px;line-height:1.4;border-bottom:1px solid rgba(255,255,255,.14);padding-bottom:12px}
.m2-list b{white-space:nowrap;color:#9C92FF;font-size:13px}
.m2-ol{margin:14px 0 0;padding-left:22px;display:grid;gap:10px;font-size:14px;line-height:1.45}
.m2-talk{list-style:none;margin:0;padding:0;display:grid}
.m2-talk li{display:grid;grid-template-columns:92px 1fr auto;gap:12px;align-items:baseline;padding:14px 0;border-bottom:1px solid #ECEEF2}
.m2-talk span{font-variant-numeric:tabular-nums;color:var(--muted);font-size:14px}
.m2-talk em{font-style:normal;font-weight:800;color:var(--blue)}
.m2-qa{margin:16px 0 0;padding-left:20px;display:grid;gap:10px;line-height:1.45}
.m2-risks{margin-top:16px;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.m2-risk{border:1.5px solid var(--ink);border-radius:22px;padding:16px 18px}
.m2-risk b{font-size:15px}.m2-risk p{margin:6px 0 0;font-size:13px;line-height:1.45;color:#323846}
.m2-check{list-style:none;margin:0;padding:0}
.m2-check li{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;align-items:center;padding:14px 0;border-top:1px solid #ECEEF2}
.m2-check li:first-child{border-top:0}
.m2-check li > :first-child{grid-row:span 2}
.m2-check b{font-size:15px}.m2-check span{font-size:14px;color:var(--muted);line-height:1.45}
.m2-check li.done span{text-decoration:line-through}
.m2-foot{padding-bottom:60px}.m2-foot p{max-width:720px;color:var(--muted);font-size:14px;line-height:1.55}
.m2-foot a{font-weight:700;color:var(--ink)}

.m2-detail{margin-top:18px;border-top:1.5px solid var(--ink);padding-top:16px}
.m2-detail summary{cursor:pointer;font-weight:800;font-size:15px;color:var(--blue)}
.m2-detail h4{margin:22px 0 10px;font:800 13px/1 'Schibsted Grotesk Variable',sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.m2-agenda{list-style:none;margin:0;padding:0;display:grid}
.m2-agenda li{display:grid;grid-template-columns:88px 1fr;gap:4px 14px;padding:10px 0;border-top:1px solid #ECEEF2}
.m2-agenda span{font-variant-numeric:tabular-nums;font-weight:700;font-size:14px}
.m2-agenda p{margin:0;font-size:14px;line-height:1.45}
.m2-agenda em{grid-column:2;font-style:normal;font-size:12px;font-weight:800;color:var(--blue)}
.m2-deliver{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.m2-deliver-card{background:#F3F5F8;border-radius:18px;padding:14px 16px}
.m2-deliver-card ul{margin:10px 0 0;padding-left:18px;display:grid;gap:6px;font-size:14px;line-height:1.45}
.m2-deliver-card p{margin:10px 0 0;font-size:13px;color:var(--muted)}
.m2-cbtn{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;border-radius:999px;border:1.5px solid var(--ink);background:#fff;padding:8px 14px;font:700 13px/1 inherit;color:var(--ink);cursor:pointer}
.m2-cbtn.has{background:var(--blue);border-color:var(--blue);color:#fff}
.m2-drawer-wrap{position:fixed;inset:0;z-index:50}
.m2-dim{position:absolute;inset:0;border:0;background:rgba(11,11,15,.35);animation:m2-fade .2s ease both;cursor:default}
.m2-drawer{position:absolute;left:0;right:0;bottom:0;max-height:86vh;display:flex;flex-direction:column;background:#fff;border-radius:28px 28px 0 0;animation:m2-up .3s cubic-bezier(.2,.8,.2,1) both}
@media(min-width:768px){.m2-drawer{left:auto;top:0;width:440px;max-height:none;border-radius:28px 0 0 28px;animation-name:m2-side}}
@keyframes m2-up{from{transform:translateY(100%)}}@keyframes m2-side{from{transform:translateX(100%)}}@keyframes m2-fade{from{opacity:0}}
.m2-drawer-head{display:flex;justify-content:space-between;align-items:flex-start;padding:24px 24px 12px}
.m2-x{border:0;background:#EEF0F4;width:36px;height:36px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer}
.m2-clist{flex:1;overflow-y:auto;padding:8px 24px;display:grid;gap:12px;align-content:start}
.m2-comment{background:#F3F5F8;border-radius:18px;padding:12px 14px}
.m2-comment-meta{display:flex;justify-content:space-between;gap:8px;font-size:13px}.m2-comment-meta span{color:var(--muted)}
.m2-comment p{margin:6px 0 0;font-size:14px;line-height:1.5;white-space:pre-wrap}
.m2-cform{display:grid;gap:8px;padding:14px 24px 24px;border-top:1px solid #ECEEF2}
.m2-cform input,.m2-cform textarea{width:100%;border:1.5px solid #D3D8E0;border-radius:14px;padding:10px 12px;font:inherit;font-size:14px;resize:vertical}
.m2-cform input:focus,.m2-cform textarea:focus{outline:none;border-color:var(--blue)}
.m2-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.m2-cform-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:var(--muted)}
.m2-err{margin:0;color:var(--red);font-size:13px}
.m2-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;background:var(--ink);color:#fff;border-radius:999px;padding:12px 20px;font-size:14px;font-weight:600;box-shadow:0 20px 40px -20px rgba(0,0,0,.5)}
.m2 a:focus-visible,.m2 button:focus-visible,.m2 input:focus-visible,.m2 textarea:focus-visible{outline:3px solid #7B6CFF;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.m2-bg span,.m2-ms.today .m2-ms-dot,.m2-drawer,.m2-dim{animation:none}.m2-btn:hover{transform:none}}
`;
