import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Bar, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BellRing, Building2, Calculator, Check, Copy, FileText, FileUp, Landmark, Loader2, MessageCircle, Phone, Plus, ShieldAlert, Sparkles, Trash2, Undo2, UserCheck } from "lucide-react";
import { trackDemo } from "@/lib/demo/track";
import { supabase } from "@/integrations/supabase/client";
import { formatDateTr, money } from "@/lib/demo";
import {
  CHANNEL_LABEL, coverage, customerCards, delayCost, effectiveBalance, FILE_KIND_LABEL, financingNeed, followUps, isLira, KIND_BY_EXTENSION,
  MIN_HISTORY_FOR_GRADE, OUTLOOK_WEEKS, workspaceOutlook, type PromiseChannel, type WorkspaceCommitment,
} from "@/lib/workspace-forecast";
import { joinEvidence, splitEvidence, withEdit, withMeta, withPromise } from "@/lib/commitment-meta";
import { Kpi, Toast, TopBar, useLocalState, useMounted } from "@/components/demo/shared";
import { WhatsAppInbox } from "@/components/app/whatsapp-inbox";

interface FileRow {
  id: string;
  kind: keyof typeof FILE_KIND_LABEL;
  original_name: string;
  status: string;
  error: string | null;
  created_at: string;
}
interface CommitmentRow extends WorkspaceCommitment {
  evidence: string | null;
  confidence: number | null;
  file_id: string | null;
  paid_at: string | null;
}

/** Company and user details kept with the account (auth user metadata); used by the document reader. */
interface Profile {
  company: string;
  taxId: string;
  person: string;
  phone: string;
}
/** Balance and borrowing rate kept with the account so phone and computer show the same numbers. */
interface Settings {
  balance: number;
  balanceAt: string | null;
  rate: number;
}

const COMMITMENT_KIND = { invoice: "Fatura", contract_installment: "Sözleşme taksiti", promise: "Ödeme sözü", expense: "Gider" } as const;
const today = () => new Date().toISOString().slice(0, 10);
const nowIso = () => new Date().toISOString();
const addDaysIso = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);

type Step = { name: string; state: "uploading" | "reading" | "done" | "failed"; message?: string; notes?: string[] };
type Side = "" | "seller" | "buyer";

export function WorkspacePanel({ userId, title, token, readOnly, accountSlot, email, topSlot }: { userId: string; title: string; token: string; readOnly?: boolean; accountSlot: ReactNode; email?: string; topSlot?: ReactNode }) {
  const mounted = useMounted();
  const [files, setFiles] = useState<FileRow[]>([]);
  const [items, setItems] = useState<CommitmentRow[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [step, setStep] = useState<Step | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [side, setSide] = useState<Side>("");
  const [grouped, setGrouped] = useState(false);
  // Local copies only fill the first paint and the read-only admin view; the account copy wins.
  const [localSettings, setLocalSettings] = useLocalState<Settings>(`qd-ws-settings-${userId}`, { balance: 0, balanceAt: null, rate: 0.45 });
  const [settings, setSettingsState] = useState<Settings>(localSettings);
  const [profile, setProfile] = useState<Profile>({ company: "", taxId: "", person: "", phone: "" });
  const [profileLoaded, setProfileLoaded] = useState(false);
  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (readOnly) return;
    void supabase.auth.getUser().then(({ data }) => {
      const um = (data.user?.user_metadata ?? {}) as Record<string, unknown>;
      setProfile({ company: str(um["qualifi_profile_company"]) || title, taxId: str(um["qualifi_profile_tax_id"]), person: str(um["qualifi_profile_person"]), phone: str(um["qualifi_profile_phone"]) });
      if ("qualifi_ws_balance" in um || "qualifi_ws_rate" in um) {
        const s = { balance: num(um["qualifi_ws_balance"], 0), balanceAt: str(um["qualifi_ws_balance_at"]) || null, rate: num(um["qualifi_ws_rate"], 0.45) };
        setSettingsState(s);
        setLocalSettings(s);
      }
      setProfileLoaded(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly, title]);

  const saveSettings = useCallback(
    (next: Settings) => {
      setSettingsState(next);
      setLocalSettings(next);
      if (readOnly) return;
      void supabase.auth.updateUser({ data: { qualifi_ws_balance: next.balance, qualifi_ws_balance_at: next.balanceAt, qualifi_ws_rate: next.rate } }).then(({ error }) => {
        if (error) setToast("Ayar hesabınıza kaydedilemedi; şimdilik yalnız bu cihazda duruyor.");
      });
    },
    [readOnly, setLocalSettings],
  );

  const saveProfile = async (next: Profile) => {
    const { error } = await supabase.auth.updateUser({
      data: {
        qualifi_profile_company: next.company.trim().slice(0, 160),
        qualifi_profile_tax_id: next.taxId.replace(/\D/g, "").slice(0, 11),
        qualifi_profile_person: next.person.trim().slice(0, 120),
        qualifi_profile_phone: next.phone.replace(/[^\d+]/g, "").slice(0, 16),
      },
    });
    if (error) {
      setToast("Bilgiler kaydedilemedi.");
      return false;
    }
    setProfile(next);
    setToast("Şirket ve kullanıcı bilgileri kaydedildi. Bundan sonra yüklenen belgeler bu bilgilerle okunur.");
    return true;
  };

  const load = useCallback(async () => {
    const [f, c] = await Promise.all([
      supabase.from("qualifi_workspace_files").select("id,kind,original_name,status,error,created_at").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("qualifi_commitments").select("id,counterparty,direction,amount,currency,due_date,kind,status,needs_review,evidence,confidence,file_id,paid_at").eq("user_id", userId).order("due_date", { ascending: true }),
    ]);
    if (f.error || c.error) {
      setLoadError("Veriler okunamadı. Sayfayı yenileyin; sorun sürerse yöneticinize haber verin.");
      return;
    }
    setFiles((f.data ?? []) as FileRow[]);
    setItems((c.data ?? []) as CommitmentRow[]);
  }, [userId]);
  useEffect(() => {
    void load();
  }, [load]);

  const upload = async (file: File) => {
    const ext = (file.name.split(".").pop() ?? "").toLowerCase();
    const kind = KIND_BY_EXTENSION[ext];
    if (!kind) {
      setStep({ name: file.name, state: "failed", message: "Bu dosya türü desteklenmiyor. PDF, PNG/JPG, XLSX/CSV veya WhatsApp .txt yükleyin." });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setStep({ name: file.name, state: "failed", message: "Dosya 10 MB'tan büyük." });
      return;
    }
    setStep({ name: file.name, state: "uploading" });
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from("workspace-files").upload(path, file, { contentType: file.type || undefined, upsert: false });
    if (up.error) {
      setStep({ name: file.name, state: "failed", message: "Dosya yüklenemedi. Tekrar deneyin." });
      return;
    }
    const row = await supabase.from("qualifi_workspace_files").insert({ kind, storage_path: path, original_name: file.name.slice(0, 255) }).select("id").single();
    if (row.error || !row.data) {
      setStep({ name: file.name, state: "failed", message: "Dosya kaydı oluşturulamadı." });
      return;
    }
    setStep({ name: file.name, state: "reading" });
    await load();
    const res = await fetch("/api/workspace/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ file_id: row.data.id, ...(kind === "contract" && side ? { side } : {}) }),
    });
    const body = (await res.json().catch(() => ({}))) as { count?: number; linked?: number; unmatched?: { counterparty: string; due_date: string | null; evidence: string | null }[]; message?: string };
    if (!res.ok) setStep({ name: file.name, state: "failed", message: body.message ?? "Belge okunamadı." });
    else {
      const notes: string[] = [];
      if (body.linked) notes.push(`${body.linked} ödeme sözü listedeki faturaya bağlandı; vadeler güncellendi, yeni alacak eklenmedi.`);
      for (const u of body.unmatched ?? []) notes.push(`${u.counterparty}${u.due_date ? ` · ${formatDateTr(u.due_date)}` : ""}: söz bulundu ama tutar yok ve listede eşleşen fatura yok. Faturayı yükleyin ya da "Ödeme sözü kaydet" ile ekleyin.`);
      setStep({ name: file.name, state: "done", message: `${body.count ?? 0} yeni kalem eklendi. Aşağıda kontrol edin.`, notes });
    }
    await load();
  };

  const update = async (id: string, patch: Partial<Pick<CommitmentRow, "amount" | "due_date" | "counterparty" | "status" | "paid_at" | "needs_review" | "evidence">>) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    const { error } = await supabase.from("qualifi_commitments").update(patch).eq("id", id);
    if (error) {
      setToast("Değişiklik kaydedilemedi.");
      void load();
      return false;
    }
    return true;
  };

  const changeDue = async (c: CommitmentRow, next: string | null) => {
    if ((c.due_date ?? null) === next) return;
    const ok = window.confirm(`${c.counterparty} için vadeyi ${c.due_date ? formatDateTr(c.due_date) : "boş"} → ${next ? formatDateTr(next) : "boş"} olarak değiştirmek istiyor musunuz? Değişiklik kaydedilir.`);
    if (!ok) {
      void load();
      return;
    }
    await update(c.id, { due_date: next, evidence: withEdit(c.evidence, { field: "due_date", old: c.due_date, new: next, at: nowIso(), ...(email ? { by: email } : {}) }) });
    setToast("Vade değişti ve kaydı tutuldu.");
  };

  const changeAmount = async (c: CommitmentRow, next: number) => {
    if (next === c.amount) return;
    await update(c.id, { amount: next, evidence: withEdit(c.evidence, { field: "amount", old: c.amount, new: next, at: nowIso(), ...(email ? { by: email } : {}) }) });
  };

  const markPaid = (c: CommitmentRow) =>
    update(c.id, { status: "paid", paid_at: today(), needs_review: false, evidence: withMeta(c.evidence, { paidMarkedAt: nowIso() }) }).then((ok) => {
      if (ok && isLira(c)) setToast(c.direction === "in" ? `${money(c.amount)} tahsil edildi; bugünkü bakiyeye eklendi.` : `${money(c.amount)} ödendi; bugünkü bakiyeden düşüldü.`);
    });
  const unmarkPaid = (c: CommitmentRow) => update(c.id, { status: "open", paid_at: null, evidence: withMeta(c.evidence, { paidMarkedAt: undefined }) });

  const remove = async (id: string) => {
    if (!window.confirm("Bu satır kalıcı olarak silinecek. Devam edilsin mi?")) return;
    const { error } = await supabase.from("qualifi_commitments").delete().eq("id", id);
    if (error) setToast("Silinemedi.");
    void load();
  };

  const addManual = async (row: { counterparty: string; direction: "in" | "out"; amount: number; due_date: string; kind: keyof typeof COMMITMENT_KIND }) => {
    const { error } = await supabase.from("qualifi_commitments").insert({ ...row, status: "open", needs_review: false, evidence: "Elle eklendi" });
    if (error) setToast("Eklenemedi.");
    else setToast("Eklendi.");
    void load();
  };

  const recordPromise = async (p: { commitmentId: string | null; counterparty: string; amount: number; newDue: string; channel: PromiseChannel; note: string; instrument: "" | "cheque" | "note" }) => {
    const entry = { ch: p.channel, new: p.newDue, at: today(), ...(p.note ? { note: p.note.slice(0, 200) } : {}), ...(p.instrument ? { instrument: p.instrument } : {}) };
    if (p.commitmentId) {
      const target = items.find((x) => x.id === p.commitmentId);
      const ok = await update(p.commitmentId, { due_date: p.newDue, evidence: withPromise(target?.evidence, { ...entry, old: target?.due_date ?? null }) });
      if (ok) setToast(`Söz kaydedildi: ${target?.counterparty ?? "alacak"} ${formatDateTr(p.newDue)} tarihine taşındı.`);
      return;
    }
    const evidence = joinEvidence(`Sözlü söz · ${CHANNEL_LABEL[p.channel]}`, { promises: [{ ...entry, old: null }] });
    const { error } = await supabase.from("qualifi_commitments").insert({ counterparty: p.counterparty, direction: "in", amount: p.amount, due_date: p.newDue, kind: "promise", status: "open", needs_review: false, evidence });
    setToast(error ? "Söz kaydedilemedi." : "Söz kaydedildi.");
    void load();
  };

  const deleteAll = async () => {
    if (!window.confirm("Yüklediğiniz tüm dosyalar, çıkarılan taahhütler (sözler ve vade değişiklikleri dahil) ve WhatsApp kayıtları kalıcı olarak silinecek. Şirket bilgileriniz ve bakiye ayarınız silinmez. Bu geri alınamaz. Devam edilsin mi?")) return;
    const listed = await supabase.storage.from("workspace-files").list(userId, { limit: 1000 });
    const paths = (listed.data ?? []).map((o) => `${userId}/${o.name}`);
    if (paths.length) await supabase.storage.from("workspace-files").remove(paths);
    const { error } = await supabase.rpc("qualifi_delete_my_workspace");
    setToast(error ? "Silme tamamlanamadı; tekrar deneyin." : "Tüm verileriniz silindi.");
    void load();
  };

  const asOf = today();
  const bal = useMemo(() => effectiveBalance(settings.balance, settings.balanceAt, items), [settings.balance, settings.balanceAt, items]);
  const outlook = useMemo(() => workspaceOutlook(items, bal.balance, asOf), [items, bal.balance, asOf]);
  const review = items.filter((c) => c.needs_review && c.status !== "paid");
  const end = outlook.weeks.at(-1);
  const cost = useMemo(() => delayCost(items, asOf, settings.rate), [items, asOf, settings.rate]);
  const cover = useMemo(() => coverage(outlook), [outlook]);
  const need = useMemo(() => financingNeed(outlook), [outlook]);
  const cards = useMemo(() => customerCards(items, asOf), [items, asOf]);
  const todo = useMemo(() => followUps(items, asOf), [items, asOf]);
  const empty = !items.length;
  const lowest = outlook.weeks.reduce((m, w) => (w.balanceCautious < m.balanceCautious ? w : m), outlook.weeks[0] ?? ({ balanceCautious: 0, weekStart: asOf } as never));
  const needsProfile = !readOnly && profileLoaded && !profile.company.trim();

  return (
    <div className="qd">
      <TopBar title={profile.company.trim() || title} subtitle={readOnly ? "Yönetici görünümü · salt okunur" : "Kendi belgelerinizle nakit görünümü"} badge={null}>
        {accountSlot}
      </TopBar>
      <nav className="qd-sectionnav" aria-label="Bölümler">
        <a href="#qd-ozet">Özet</a>
        <a href="#qd-takip">Takip</a>
        <a href="#qd-musteriler">Müşteriler</a>
        <a href="#qd-takvim">Takvim</a>
        <a href="#qd-taahhutler">Taahhütler</a>
        <a href="#qd-upload">Belgeler</a>
        {!readOnly ? <a href="#qd-profil">Şirket bilgileri</a> : null}
      </nav>
      <main className="qd-main">
        <div className="qd-col">
          {loadError ? <div className="qd-alert" role="alert">{loadError}</div> : null}
          {topSlot}
          {needsProfile ? (
            <div className="qd-alert" role="status">
              Belgelerin doğru okunması için önce <a href="#qd-profil">şirket unvanınızı</a> girin. Ajan sözleşmelerde hangi tarafın siz olduğunu buna göre anlar.
            </div>
          ) : null}
          {!readOnly && !files.length && empty && !loadError ? <Onboarding onPick={(target) => document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "center" })} /> : null}
          <section className="qd-kpis" id="qd-ozet">
            <Kpi
              tone="accent"
              label="Bugünkü bakiye"
              value={money(bal.balance)}
              sub={bal.count ? `Girdiğiniz ${money(settings.balance)} + sonradan işaretlenen ${bal.count} ödeme` : readOnly ? "Kullanıcının girdiği" : "Takvimin üstünden değiştirebilirsiniz"}
            />
            <Kpi label="Beklenen tahsilat (TL)" value={money(outlook.openIn)} sub={`${items.filter((c) => c.direction === "in" && c.status !== "paid" && isLira(c) && !outlook.duplicates.has(c.id)).length} kalem${outlook.foreign.some((c) => c.direction === "in") ? " · döviz ayrı" : ""}`} />
            <Kpi label="Planlı ödeme (TL)" value={money(outlook.openOut)} sub={`${items.filter((c) => c.direction === "out" && c.status !== "paid" && isLira(c) && !outlook.duplicates.has(c.id)).length} kalem${outlook.foreign.some((c) => c.direction === "out") ? " · döviz ayrı" : ""}`} />
            <Kpi {...(!empty && lowest && lowest.balanceCautious < 0 ? { tone: "alert" as const } : {})} label="En dar hafta (temkinli)" value={empty ? "—" : money(lowest?.balanceCautious ?? 0)} sub={empty ? "Belge yükleyince hesaplanır" : lowest ? `${formatDateTr(lowest.weekStart)} haftası` : ""} />
          </section>

          <section className="qd-card qd-decide">
            <div className="qd-card__head">
              <div>
                <span className="qd-eyebrow">Karar özeti</span>
                <h2>Gecikmenin bedeli, önümüzdeki ay ve finansman</h2>
              </div>
              {!readOnly ? (
                <label className="qd-decide__rate">
                  Kendi kredi faiziniz (yıllık)
                  <span><i>%</i><input className="qd-input qd-num" type="number" min={0} max={300} step={1} value={Math.round(settings.rate * 100)} onChange={(e) => saveSettings({ ...settings, rate: Math.max(0, Number(e.target.value) || 0) / 100 })} /></span>
                </label>
              ) : null}
            </div>
            {empty ? (
              <div className="qd-empty">
                <b>Henüz hesaplanacak veri yok.</b>
                <p>Bir alacak listesi (Excel/CSV), fatura görseli veya sözleşme yükleyin; gecikme maliyeti, 30 günlük karşılama ve finansman ihtiyacı burada belirir. Bugünkü bakiyenizi de girerseniz {OUTLOOK_WEEKS} haftalık takvim gerçek rakamlarla çizilir.</p>
              </div>
            ) : (
              <div className="qd-decide__grid">
                <div className="qd-decide__item">
                  <span>Gecikmenin maliyeti</span>
                  <b className="qd-num">{money(cost.total)}</b>
                  <small>{cost.items ? `${cost.items} alacak ilk anlaşılan vadesinden geç geliyor · yıllık %${Math.round(settings.rate * 100)} faizle${cost.perDay > 0 ? ` · her gün +${money(cost.perDay)}` : ""}` : "Geciken ya da ertelenen alacak yok."}</small>
                </div>
                <div className="qd-decide__item">
                  <span>30 günde ödemeleri karşılama</span>
                  <b className="qd-num">{cover.ratio === null ? "—" : `%${Math.round(cover.ratio * 100)}`}</b>
                  <small>
                    {cover.ratio === null
                      ? "Önümüzdeki 4 haftada planlı ödeme yok."
                      : `4 haftada beklenen ${money(cover.inflow)} tahsilat ile ${money(cover.outflow)} ödemenin karşılanma oranı %${Math.round(cover.ratio * 100)}. Kontrol bekleyen ve vadesi geçmiş tahsilatlar sayılmazsa oran %${Math.round((cover.ratioSure ?? 0) * 100)}.`}
                  </small>
                </div>
                <div className={`qd-decide__item${need ? " qd-decide__item--alert" : ""}`}>
                  <span>Finansman ihtiyacı</span>
                  <b className="qd-num">{need ? money(need.amount) : "Yok"}</b>
                  <small>{need ? `${formatDateTr(need.weekStart)} haftasında, temkinli hesapla. Bankanızla şimdiden konuşun; kısa vadeli kredi, çek/senet iskontosu veya limit artışının ne kadar süreceğini bankanız söyleyebilir.` : `${OUTLOOK_WEEKS} hafta boyunca temkinli bakiye artıda kalıyor.`}</small>
                </div>
              </div>
            )}
          </section>

          <FollowUpCard items={todo} />

          <WhatsAppInbox userId={userId} token={token} readOnly={Boolean(readOnly)} onChange={() => void load()} />

          <CustomerCards cards={cards} />

          <section className="qd-card" id="qd-takvim">
            <div className="qd-card__head">
              <div>
                <span className="qd-eyebrow">{OUTLOOK_WEEKS} haftalık görünüm</span>
                <h2>Yüklediğiniz belgelerden nakit takvimi</h2>
              </div>
              {!readOnly ? (
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  Bankadaki bakiye (bugün)
                  <input className="qd-input qd-num" style={{ width: 140 }} type="number" step={1000} value={settings.balance} onChange={(e) => saveSettings({ ...settings, balance: Number(e.target.value) || 0, balanceAt: nowIso() })} />
                </label>
              ) : null}
            </div>
            {empty ? (
              <p style={{ color: "var(--qd-muted)" }}>Takvim, yüklediğiniz alacak ve ödemelerden çizilir. Henüz kalem yok.</p>
            ) : (
              <div className="qd-chart">
                {mounted ? (
                  <ResponsiveContainer>
                    <ComposedChart data={outlook.weeks.map((w) => ({ ...w, label: formatDateTr(w.weekStart).replace(/ \d{4}$/, ""), out: -w.outflow }))} margin={{ top: 16, right: 8, left: 8, bottom: 0 }}>
                      <XAxis dataKey="label" tick={{ fill: "#5d6c61", fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(v: number) => money(v)} tick={{ fill: "#5d6c61", fontSize: 12 }} axisLine={false} tickLine={false} width={78} />
                      <Tooltip formatter={(v: number) => money(v)} />
                      <ReferenceLine y={0} stroke="#c0503a" strokeDasharray="4 4" />
                      <Bar dataKey="inflow" name="Tahsilat" fill="#8fbf4d" radius={[6, 6, 0, 0]} barSize={12} />
                      <Bar dataKey="out" name="Ödeme" fill="#e7b2a5" radius={[0, 0, 6, 6]} barSize={12} />
                      <Line dataKey="balance" name="Bakiye" stroke="#16302a" strokeWidth={2.5} dot={{ r: 3 }} />
                      <Line dataKey="balanceCautious" name="Temkinli bakiye" stroke="#c0503a" strokeWidth={2} strokeDasharray="6 4" dot={false} />
                    </ComposedChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            )}
            <p style={{ color: "var(--qd-muted)", fontSize: 12.5 }}>
              Temkinli çizgi, kontrol bekleyen ve vadesi geçmiş tahsilatları saymaz. Tahminler şimdilik vade ve söz tarihlerine dayanıyor; ödenmiş faturaları (ödeme tarihiyle) yüklerseniz müşteri karnesi o geçmişten hesaplanır. Çekle verilen sözlerde para çekin vadesinde sayılır.
              {end && !empty ? ` ${OUTLOOK_WEEKS}. hafta sonunda: ${money(end.balance)}.` : ""}
              {outlook.undated.length ? ` ${outlook.undated.length} kalemin tarihi yok; tarih girince takvime eklenir.` : ""}
              {outlook.foreign.length ? ` ${outlook.foreign.length} döviz kalemi (${[...new Set(outlook.foreign.map((c) => (c.currency ?? "").toUpperCase()))].join(", ")}) TL toplamlarına katılmadı; TL olarak izlemek için bu kalemleri silip TL tutarıyla elle ekleyin.` : ""}
              {outlook.duplicates.size ? ` ${outlook.duplicates.size} kalem başka bir belgede de geçiyor gibi görünüyor; "Olası tekrar" satırlarını kontrol edip fazlasını silin.` : ""}
            </p>
          </section>

          <section className="qd-card" id="qd-taahhutler">
            <div className="qd-card__head">
              <div>
                <span className="qd-eyebrow">Taahhütler</span>
                <h2>Alacak ve ödemeleriniz</h2>
                <p>Belgelerden çıkarılanlar ve elle ekledikleriniz. Tutar ve tarihleri kontrol edin; yanlışsa üzerine yazın. Vade değişikliği onay ister ve kaydı tutulur. "Kontrol bekliyor" yazan (sarı) satırlar sizin onayınızı bekliyor.</p>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <label style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 13 }}>
                  <input type="checkbox" checked={grouped} onChange={(e) => setGrouped(e.target.checked)} /> Müşteriye göre grupla
                </label>
                <span className="qd-pill qd-pill--warn">{review.length} kontrol bekliyor</span>
              </div>
            </div>
            <CommitmentTable
              items={items}
              grouped={grouped}
              duplicates={outlook.duplicates}
              readOnly={Boolean(readOnly)}
              onConfirm={(c) => void update(c.id, { needs_review: false })}
              onPaid={(c) => void markPaid(c)}
              onUnpaid={(c) => void unmarkPaid(c)}
              onCounterparty={(c, v) => void update(c.id, { counterparty: v })}
              onAmount={(c, v) => void changeAmount(c, v)}
              onDue={(c, v) => void changeDue(c, v)}
              onRemove={(id) => void remove(id)}
            />
            {!readOnly ? <ManualAdd onAdd={addManual} /> : null}
          </section>
        </div>

        <aside className="qd-side">
          {!readOnly ? <PromiseForm receivables={items.filter((c) => c.direction === "in" && c.status !== "paid")} onSave={recordPromise} /> : null}
          {!readOnly ? (
            <section className="qd-card qd-agent" id="qd-upload">
              <div className="qd-card__head" style={{ marginBottom: 6 }}>
                <div className="qd-agent__title">
                  <span className="qd-agent__avatar"><FileUp size={18} /></span>
                  <span><b>Belge yükleyin</b><small>Ajan tutar, vade ve karşı tarafı çıkarır</small></span>
                </div>
              </div>
              <label className="qd-side-pick">
                <span>Sözleşmede siz hangi taraftasınız?</span>
                <select className="qd-select" value={side} onChange={(e) => setSide(e.target.value as Side)}>
                  <option value="">Ajan şirket bilgilerimden anlasın</option>
                  <option value="seller">Hizmeti veren / satan (para bana gelecek)</option>
                  <option value="buyer">Hizmeti alan / ödeyen (ben ödeyeceğim)</option>
                </select>
              </label>
              <label className="qd-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) void upload(f); }}>
                <input type="file" hidden accept=".pdf,.png,.jpg,.jpeg,.xlsx,.csv,.txt" onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} disabled={step?.state === "uploading" || step?.state === "reading"} />
                <b>Dosyayı buraya bırakın veya seçin</b>
                <span>Sözleşme (PDF) · Fatura görseli (PNG/JPG) · Excel/CSV alacak listesi (ödenmiş olanlara ödeme tarihini de ekleyin) · WhatsApp sohbeti (.txt dışa aktarım) · en fazla 10 MB</span>
              </label>
              {step ? (
                <div className="qd-brief" data-tone={step.state === "failed" ? "alert" : "calm"} role="status">
                  <p style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {step.state === "uploading" || step.state === "reading" ? <Loader2 size={14} className="qd-spin" /> : step.state === "done" ? <Check size={14} /> : <ShieldAlert size={14} />}
                    {step.state === "uploading" ? "Yükleniyor…" : step.state === "reading" ? "Ajan belgeyi okuyor…" : step.state === "done" ? "Tamamlandı" : "Olmadı"}
                  </p>
                  <ul><li>{step.name}</li>{step.message ? <li>{step.message}</li> : null}{(step.notes ?? []).map((n) => <li key={n}>{n}</li>)}</ul>
                </div>
              ) : null}
              <p style={{ color: "#b9ccb4", fontSize: 12, marginTop: 10 }}>
                Belgeleriniz hesabınıza bağlı saklanır; okunmak için bir yapay zekâ hizmetine gönderilir ve destek için QualiFi yöneticileri görebilir. Okuma sonuçları denemeden denemeye değişebilir; ajan emin olmadığı bilgiyi "kontrol bekliyor" olarak işaretlemeye çalışır, yine de her tutarı ve tarihi kendiniz kontrol edin.
              </p>
            </section>
          ) : null}
          {!readOnly ? <ProfileCard profile={profile} onSave={saveProfile} /> : null}
          {!readOnly ? <Integrations onRequest={(name) => setToast(`${name} için talebinizi aldık; bu bağlantı bugün çalışmıyor. Pilot kapsamında kurulabilirse sizinle iletişime geçeceğiz.`)} /> : null}
          <section className="qd-card">
            <div className="qd-card__head"><h2>Yüklenen dosyalar</h2></div>
            {files.length ? (
              <ul className="qd-files">
                {files.map((f) => (
                  <li key={f.id}>
                    <span>
                      <b>{f.original_name}</b>
                      <small>{FILE_KIND_LABEL[f.kind] ?? f.kind} · {new Date(f.created_at).toLocaleDateString("tr-TR")}</small>
                      {f.error ? <small style={{ color: "var(--qd-bad)" }}>{f.error}</small> : null}
                    </span>
                    <span className={`qd-pill ${f.status === "extracted" ? "qd-pill--good" : f.status === "failed" ? "qd-pill--bad" : "qd-pill--muted"}`}>
                      {f.status === "extracted" ? "Okundu" : f.status === "failed" ? "Okunamadı" : f.status === "processing" ? "Okunuyor" : "Yüklendi"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: "var(--qd-muted)" }}>Henüz dosya yok. Bir sözleşme, fatura görseli veya WhatsApp sohbeti ile başlayın.</p>
            )}
          </section>
          {!readOnly ? (
            <section className="qd-card">
              <div className="qd-card__head"><h2>Verileriniz</h2></div>
              <p style={{ color: "var(--qd-muted)", fontSize: 13 }}>Yüklediğiniz dosyaları, çıkarılan taahhütleri (sözler ve vade değişiklikleri dahil) ve WhatsApp kayıtlarını buradan silebilirsiniz. Şirket bilgileriniz, bakiye ve faiz ayarınız hesabınızda kalır; onların da silinmesi için <a href="/gizlilik#veri-silme">gizlilik sayfasındaki adrese</a> yazın.</p>
              <button type="button" className="qd-btn qd-btn--sm" style={{ marginTop: 10, color: "var(--qd-bad)" }} onClick={() => void deleteAll()}>
                <Trash2 size={13} /> Tüm verilerimi sil
              </button>
            </section>
          ) : null}
        </aside>
      </main>
      {toast ? <Toast text={toast} onDone={clearToast} /> : null}
    </div>
  );
}

function Onboarding({ onPick }: { onPick: (target: string) => void }) {
  return (
    <section className="qd-card qd-enter qd-onboard">
      <span className="qd-eyebrow">Hoş geldiniz · ilk adım</span>
      <h2>Nereden başlamak istersiniz?</h2>
      <p>Önce <a href="#qd-profil">şirket bilgilerinizi</a> girin, sonra üç yoldan biriyle başlayın.</p>
      <div className="qd-onboard__grid">
        <button type="button" className="qd-onboard__opt" onClick={() => onPick("qd-upload")}>
          <FileUp size={18} />
          <b>Belge yükle</b>
          <span>Alacak listesi (Excel/CSV), fatura görseli, sözleşme veya WhatsApp sohbeti (.txt). Ajan tutar ve vadeyi çıkarır.</span>
        </button>
        <button type="button" className="qd-onboard__opt" onClick={() => onPick("qd-integrations")}>
          <Building2 size={18} />
          <b>Bağlantı talep et</b>
          <span>ERP, ön muhasebe, e-fatura, banka hesabı veya WhatsApp Business. Bugün hesapta canlı bağlantı yok; talebinizi alıp pilot kapsamında kurulabilirse sizinle iletişime geçiyoruz.</span>
        </button>
        <a className="qd-onboard__opt" href="/demo/isletme">
          <Sparkles size={18} />
          <b>Örnek verilerle dene</b>
          <span>Hiçbir şey yüklemeden, 185 müşterili örnek bir şirketin panelini gezin.</span>
        </a>
      </div>
    </section>
  );
}

function ProfileCard({ profile, onSave }: { profile: Profile; onSave: (p: Profile) => Promise<boolean> }) {
  const [draft, setDraft] = useState(profile);
  const [busy, setBusy] = useState(false);
  useEffect(() => setDraft(profile), [profile]);
  const changed = JSON.stringify(draft) !== JSON.stringify(profile);
  const taxOk = !draft.taxId || /^\d{10,11}$/.test(draft.taxId.replace(/\D/g, ""));
  return (
    <section className="qd-card" id="qd-profil">
      <div className="qd-card__head">
        <div>
          <h2>Şirket ve kullanıcı bilgileri</h2>
          <p>Ajan belgelerde hangi tarafın siz olduğunu bu bilgilerle anlar.</p>
        </div>
      </div>
      <div className="qd-promise__form">
        <label><span>Şirket unvanı</span><input className="qd-input" value={draft.company} maxLength={160} onChange={(e) => setDraft({ ...draft, company: e.target.value })} placeholder="Ör. Titan Teknoloji A.Ş." /></label>
        <label><span>VKN / TCKN (isteğe bağlı)</span><input className="qd-input qd-num" inputMode="numeric" value={draft.taxId} maxLength={11} onChange={(e) => setDraft({ ...draft, taxId: e.target.value.replace(/\D/g, "") })} /></label>
        {!taxOk ? <small className="qd-promise__hint" style={{ color: "var(--qd-bad)" }}>VKN 10, TCKN 11 haneli olmalı.</small> : null}
        <label><span>Adınız</span><input className="qd-input" value={draft.person} maxLength={120} onChange={(e) => setDraft({ ...draft, person: e.target.value })} autoComplete="name" /></label>
        <label><span>WhatsApp numaranız (isteğe bağlı)</span><input className="qd-input qd-num" inputMode="tel" value={draft.phone} maxLength={16} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} placeholder="+90 5xx xxx xx xx" autoComplete="tel" /></label>
        <button
          type="button"
          className="qd-btn qd-btn--primary qd-btn--sm"
          disabled={!changed || busy || !draft.company.trim() || !taxOk}
          onClick={async () => {
            setBusy(true);
            await onSave(draft);
            setBusy(false);
          }}
        >
          {busy ? <Loader2 size={13} className="qd-spin" /> : <Check size={13} />} Kaydet
        </button>
        <small className="qd-promise__hint">Sohbetlerde sizin yazdıklarınızı ayırmak için adınız ve numaranız kullanılır. Bilgiler hesabınızda saklanır ve yalnızca belgelerinizi okurken kullanılır.</small>
      </div>
    </section>
  );
}

function FollowUpCard({ items }: { items: ReturnType<typeof followUps> }) {
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <section className="qd-card" id="qd-takip">
      <div className="qd-card__head">
        <div>
          <span className="qd-eyebrow"><BellRing size={12} /> Bugün takip</span>
          <h2>{items.length ? `${items.length} müşteri` : "Bugün takip gereken alacak yok"}</h2>
          <p>Gecikenler, tutulmayan sözler ve 3 gün içinde vadesi gelenler; her müşteri bir kez. Taslağı kopyalayıp kendiniz gönderirsiniz, buradan hiçbir mesaj gitmez.</p>
        </div>
      </div>
      {items.length ? (
        <ul className="qd-followups">
          {items.map((f) => (
            <li key={f.id}>
              <div>
                <b>{f.customer}</b> <span className="qd-num">{money(f.amount)}</span>
                <small>{f.reason}</small>
                <p className="qd-followups__draft">{f.draft}</p>
              </div>
              <button
                type="button"
                className="qd-btn qd-btn--ghost qd-btn--sm"
                onClick={() => {
                  void navigator.clipboard?.writeText(f.draft).then(() => setCopied(f.id));
                }}
              >
                {copied === f.id ? <Check size={12} /> : <Copy size={12} />} {copied === f.id ? "Kopyalandı" : "Taslağı kopyala"}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function CustomerCards({ cards }: { cards: ReturnType<typeof customerCards> }) {
  const [all, setAll] = useState(false);
  if (!cards.length) return null;
  const shown = all ? cards : cards.slice(0, 8);
  return (
    <section className="qd-card" id="qd-musteriler">
      <div className="qd-card__head">
        <div>
          <span className="qd-eyebrow"><UserCheck size={12} /> Müşteri ödeme karnesi</span>
          <h2>Kim ne kadar borçlu, ne kadar düzenli öder</h2>
          <p>Yalnız sizin yüklediğiniz kayıtlardan. Not, en az {MIN_HISTORY_FOR_GRADE} ödenmiş fatura olunca verilir: A = %80+ zamanında ve ortalama gecikme en fazla 5 gün, B = %60+ zamanında, C = %40+, D = daha az.</p>
        </div>
      </div>
      <div className="qd-table-wrap">
        <table className="qd-table">
          <thead><tr><th>Müşteri</th><th className="qd-right">Açık</th><th className="qd-right">Gecikmiş</th><th>Geçmiş</th><th>Not</th><th>Sıradaki vade</th></tr></thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.key}>
                <td className="qd-wrap">{c.name}</td>
                <td className="qd-right qd-num">{money(c.openAmount)}<small style={{ display: "block", color: "var(--qd-muted)" }}>{c.openCount} kalem</small></td>
                <td className="qd-right qd-num">{c.overdueAmount ? money(c.overdueAmount) : "—"}</td>
                <td style={{ fontSize: 12 }}>
                  {c.paidCount ? `${c.onTimeCount}/${c.paidCount} zamanında${c.avgDelayDays ? ` · ort. ${c.avgDelayDays} gün geç` : ""}` : "Ödeme geçmişi yok"}
                  {c.promises ? <div>{c.promisesKept}/{c.promises} söz tutuldu</div> : null}
                </td>
                <td>{c.grade ? <span className={`qd-pill ${c.grade === "A" ? "qd-pill--good" : c.grade === "B" ? "qd-pill--muted" : c.grade === "C" ? "qd-pill--warn" : "qd-pill--bad"}`}>{c.grade}</span> : <span className="qd-pill qd-pill--muted" title={`En az ${MIN_HISTORY_FOR_GRADE} ödenmiş fatura gerekir`}>Geçmiş yetersiz</span>}</td>
                <td className="qd-num">{c.nextDue ? formatDateTr(c.nextDue) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cards.length > 8 ? <button type="button" className="qd-btn qd-btn--ghost qd-btn--sm" style={{ marginTop: 8 }} onClick={() => setAll(!all)}>{all ? "Daha az göster" : `Tüm ${cards.length} müşteri`}</button> : null}
    </section>
  );
}

const INTEGRATIONS = [
  { key: "efatura", name: "E-fatura / e-arşiv", icon: <FileText size={15} />, note: "Kesilen faturalar ve vadeler" },
  { key: "onmuhasebe", name: "Ön muhasebe", icon: <Calculator size={15} />, note: "Cari hesaplar, tahsilatlar, çek/senet" },
  { key: "erp", name: "ERP", icon: <Building2 size={15} />, note: "Müşteriler, siparişler, sözleşmeler" },
  { key: "banka", name: "Banka hesabı (açık bankacılık)", icon: <Landmark size={15} />, note: "Gelen/giden ödemeler, bakiye · salt okunur" },
  { key: "whatsapp", name: "WhatsApp Business", icon: <MessageCircle size={15} />, note: "Ödeme sözleri; ham mesajlar sizde kalır" },
] as const;

function Integrations({ onRequest }: { onRequest: (name: string) => void }) {
  const [asked, setAsked] = useState<string[]>([]);
  return (
    <section className="qd-card" id="qd-integrations">
      <div className="qd-card__head">
        <div>
          <h2>Bağlantılar</h2>
          <p><b>Bugün hesabınızda canlı bağlantı yok.</b> Buradaki düğmeler talep bırakır; pilot kapsamında kurulabilirse sizin izninizle kurmak için iletişime geçeriz. O zamana kadar Excel/CSV dışa aktarımı ve WhatsApp sohbet dışa aktarımıyla (.txt) çalışabilirsiniz.</p>
        </div>
      </div>
      <ul className="qd-integrations">
        {INTEGRATIONS.map((i) => (
          <li key={i.key}>
            <span className="qd-agent__avatar" style={{ width: 30, height: 30 }}>{i.icon}</span>
            <span><b>{i.name}</b><small>{i.note}</small></span>
            {asked.includes(i.key) ? (
              <span className="qd-pill qd-pill--good">Talep alındı</span>
            ) : (
              <button
                type="button"
                className="qd-btn qd-btn--sm"
                onClick={() => {
                  setAsked([...asked, i.key]);
                  trackDemo({ panel: "business", tenant: "self", demo_date: new Date().toISOString().slice(0, 10), action: "tab_open", target: `integration-${i.key}` });
                  onRequest(i.name);
                }}
              >
                Talep bırak
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function CommitmentTable(props: {
  items: CommitmentRow[];
  grouped: boolean;
  duplicates: Set<string>;
  readOnly: boolean;
  onConfirm: (c: CommitmentRow) => void;
  onPaid: (c: CommitmentRow) => void;
  onUnpaid: (c: CommitmentRow) => void;
  onCounterparty: (c: CommitmentRow, v: string) => void;
  onAmount: (c: CommitmentRow, v: number) => void;
  onDue: (c: CommitmentRow, v: string | null) => void;
  onRemove: (id: string) => void;
}) {
  const { items, grouped, duplicates, readOnly } = props;
  if (!items.length) return <p style={{ color: "var(--qd-muted)" }}>Henüz taahhüt yok. Belge yükleyin veya aşağıdan elle ekleyin.</p>;
  const sorted = grouped ? [...items].sort((a, b) => a.counterparty.localeCompare(b.counterparty, "tr") || (a.due_date ?? "").localeCompare(b.due_date ?? "")) : items;
  const totals = new Map<string, number>();
  if (grouped) for (const c of items) if (c.status !== "paid" && isLira(c)) totals.set(c.counterparty, (totals.get(c.counterparty) ?? 0) + (c.direction === "in" ? c.amount : -c.amount));
  const rows: ReactNode[] = [];
  let last = "";
  for (const c of sorted) {
    if (grouped && c.counterparty !== last) {
      last = c.counterparty;
      rows.push(
        <tr key={`g-${c.counterparty}`} className="qd-row--group">
          <td colSpan={readOnly ? 8 : 9}><b>{c.counterparty}</b> · açık net {money(totals.get(c.counterparty) ?? 0)}</td>
        </tr>,
      );
    }
    rows.push(<CommitmentLine key={`${c.id}-${c.due_date ?? ""}-${c.amount}-${c.status}`} c={c} {...props} />);
  }
  return (
    <div className="qd-table-wrap" style={{ maxHeight: 560, overflowY: "auto" }}>
      <table className="qd-table qd-table--commit">
        <thead><tr><th>Karşı taraf</th><th>Belge no</th><th>Tür</th><th>Yön</th><th className="qd-right">Tutar</th><th>Vade</th><th>Dayanak</th><th>Durum</th>{readOnly ? null : <th />}</tr></thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}

function CommitmentLine({ c, duplicates, readOnly, onConfirm, onPaid, onUnpaid, onCounterparty, onAmount, onDue, onRemove }: Parameters<typeof CommitmentTable>[0] & { c: CommitmentRow }) {
  const { text, meta } = splitEvidence(c.evidence);
  const lastPromise = meta.promises?.at(-1);
  const lastEdit = meta.edits?.filter((e) => e.field === "due_date").at(-1);
  return (
    <tr className={c.needs_review && c.status !== "paid" ? "qd-row--review" : c.status === "paid" ? "qd-row--paid" : ""}>
      <td className="qd-wrap" style={{ minWidth: 170 }}>{readOnly ? c.counterparty : <textarea className="qd-cell qd-cell--wrap" rows={1} defaultValue={c.counterparty} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== c.counterparty && onCounterparty(c, e.target.value.trim())} aria-label="Karşı taraf" />}</td>
      <td className="qd-num" style={{ fontSize: 12 }}>{meta.no ?? "—"}{meta.part ? <div style={{ color: "var(--qd-muted)" }}>parça {meta.part}</div> : null}</td>
      <td>{COMMITMENT_KIND[c.kind as keyof typeof COMMITMENT_KIND] ?? c.kind}</td>
      <td>{c.direction === "in" ? <span className="qd-pill qd-pill--good">Gelecek</span> : <span className="qd-pill qd-pill--muted">Ödenecek</span>}</td>
      <td className="qd-right qd-num">
        {!isLira(c) ? (
          <><span>{c.amount.toLocaleString("tr-TR")} {(c.currency ?? "").toUpperCase()}</span><div><span className="qd-pill qd-pill--warn">Döviz · toplama katılmadı</span></div></>
        ) : readOnly ? money(c.amount) : (
          <input className="qd-cell qd-num" type="number" min={0} defaultValue={c.amount} onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v >= 0 && v !== c.amount) onAmount(c, v); }} aria-label="Tutar" style={{ textAlign: "right", width: 110 }} />
        )}
        {typeof meta.orig === "number" ? <div style={{ fontSize: 11, color: "var(--qd-muted)" }}>fatura toplamı {money(meta.orig)}</div> : null}
      </td>
      <td className="qd-num">
        {readOnly ? (c.due_date ? formatDateTr(c.due_date) : "—") : <input className="qd-cell qd-num" type="date" defaultValue={c.due_date ?? ""} onBlur={(e) => (e.target.value || null) !== (c.due_date ?? null) && onDue(c, e.target.value || null)} aria-label="Vade" />}
        {lastEdit ? <div style={{ fontSize: 11, color: "var(--qd-muted)" }} title={`${lastEdit.old ?? "boş"} → ${lastEdit.new ?? "boş"}`}>elle değişti · {formatDateTr(String(lastEdit.at).slice(0, 10))}{lastEdit.by ? ` · ${lastEdit.by}` : ""}</div> : null}
      </td>
      <td style={{ maxWidth: 260, color: "var(--qd-muted)", fontSize: 12 }}>{text ? `“${text}”` : "—"}{c.confidence !== null ? <div>güven %{Math.round(c.confidence * 100)}</div> : null}</td>
      <td>
        {lastPromise ? <span className="qd-pill qd-pill--idea" title={lastPromise.note || undefined}>{lastPromise.instrument === "cheque" ? "Çekle söz" : lastPromise.instrument === "note" ? "Senetle söz" : `${CHANNEL_LABEL[lastPromise.ch]} söz`}</span> : null}
        {duplicates.has(c.id) ? <span className="qd-pill qd-pill--bad" title="Aynı tutar, para birimi ve vadeyle başka bir satır daha var; toplamlara katılmadı.">Olası tekrar</span> : null}
        {c.status === "paid" ? <span className="qd-pill qd-pill--good">Ödendi</span> : c.needs_review ? <span className="qd-pill qd-pill--warn">Kontrol bekliyor</span> : <span className="qd-pill qd-pill--muted">Açık</span>}
      </td>
      {readOnly ? null : (
        <td style={{ whiteSpace: "nowrap" }}>
          {c.needs_review && c.status !== "paid" ? <button type="button" className="qd-btn qd-btn--ghost qd-btn--sm" onClick={() => onConfirm(c)}><Check size={12} /> Doğru</button> : null}
          {c.status === "paid" ? (
            <button type="button" className="qd-btn qd-btn--ghost qd-btn--sm" onClick={() => onUnpaid(c)}><Undo2 size={12} /> Geri al</button>
          ) : (
            <button type="button" className="qd-btn qd-btn--ghost qd-btn--sm" onClick={() => onPaid(c)}>Ödendi</button>
          )}
          <button type="button" className="qd-btn qd-btn--ghost qd-btn--sm" onClick={() => onRemove(c.id)} aria-label="Sil"><Trash2 size={12} /></button>
        </td>
      )}
    </tr>
  );
}

function ManualAdd({ onAdd }: { onAdd: (row: { counterparty: string; direction: "in" | "out"; amount: number; due_date: string; kind: keyof typeof COMMITMENT_KIND }) => void }) {
  const [open, setOpen] = useState(false);
  const [row, setRow] = useState({ counterparty: "", direction: "in" as "in" | "out", amount: "", due_date: "", kind: "invoice" as keyof typeof COMMITMENT_KIND });
  if (!open) return <button type="button" className="qd-btn qd-btn--sm" style={{ marginTop: 12 }} onClick={() => setOpen(true)}><Plus size={13} /> Elle ekle</button>;
  const ok = row.counterparty.trim() && Number(row.amount) > 0 && row.due_date;
  return (
    <div className="qd-project" style={{ marginTop: 12 }}>
      <label><span>Karşı taraf</span><input className="qd-input" value={row.counterparty} onChange={(e) => setRow({ ...row, counterparty: e.target.value })} /></label>
      <label><span>Yön</span><select className="qd-select" value={row.direction} onChange={(e) => setRow({ ...row, direction: e.target.value as "in" | "out" })}><option value="in">Gelecek para</option><option value="out">Ödenecek para</option></select></label>
      <label><span>Tür</span><select className="qd-select" value={row.kind} onChange={(e) => setRow({ ...row, kind: e.target.value as keyof typeof COMMITMENT_KIND })}>{Object.entries(COMMITMENT_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label><span>Tutar (TL)</span><input className="qd-input qd-num" type="number" min={0} value={row.amount} onChange={(e) => setRow({ ...row, amount: e.target.value })} /></label>
      <label><span>Vade</span><input className="qd-input qd-num" type="date" value={row.due_date} onChange={(e) => setRow({ ...row, due_date: e.target.value })} /></label>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
        <button type="button" className="qd-btn qd-btn--primary qd-btn--sm" disabled={!ok} onClick={() => { onAdd({ counterparty: row.counterparty.trim(), direction: row.direction, amount: Number(row.amount), due_date: row.due_date, kind: row.kind }); setRow({ ...row, counterparty: "", amount: "", due_date: "" }); }}>Ekle</button>
        <button type="button" className="qd-btn qd-btn--ghost qd-btn--sm" onClick={() => setOpen(false)}>Kapat</button>
      </div>
    </div>
  );
}

function PromiseForm({ receivables, onSave }: { receivables: CommitmentRow[]; onSave: (p: { commitmentId: string | null; counterparty: string; amount: number; newDue: string; channel: PromiseChannel; note: string; instrument: "" | "cheque" | "note" }) => Promise<void> }) {
  const empty = { target: "", counterparty: "", amount: "", newDue: "", channel: "phone" as PromiseChannel, note: "", instrument: "" as "" | "cheque" | "note" };
  const [row, setRow] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const linked = receivables.find((r) => r.id === row.target) ?? null;
  const min = today();
  const max = addDaysIso(min, 730);
  const problems: string[] = [];
  if (!row.newDue) problems.push("Söz verilen tarihi seçin.");
  else if (row.newDue < min) problems.push("Söz tarihi bugünden önce olamaz.");
  else if (row.newDue > max) problems.push("Söz tarihi en fazla 2 yıl sonrası olabilir.");
  if (!linked && !row.counterparty.trim()) problems.push("Müşteri adını yazın ya da listeden bir alacak seçin.");
  if (!linked && !(Number(row.amount) > 0)) problems.push("Tutar sıfırdan büyük olmalı.");
  const channels = (Object.keys(CHANNEL_LABEL) as PromiseChannel[]).filter((c) => c !== "other");
  return (
    <section className="qd-card qd-promise" id="qd-promise">
      <div className="qd-agent__title" style={{ marginBottom: 10 }}>
        <span className="qd-agent__avatar"><Phone size={17} /></span>
        <span><b>Ödeme sözü kaydet</b><small>Telefonda ya da yüz yüze alınan söz de sayılır</small></span>
      </div>
      <div className="qd-promise__form">
        <label><span>Hangi alacak?</span>
          <select className="qd-select" value={row.target} onChange={(e) => setRow({ ...row, target: e.target.value })}>
            <option value="">Yeni alacak (listede yok)</option>
            {receivables.map((r) => <option key={r.id} value={r.id}>{r.counterparty} · {money(r.amount)}{r.due_date ? ` · ${formatDateTr(r.due_date)}` : ""}</option>)}
          </select>
        </label>
        {!linked ? (
          <>
            <label><span>Kim</span><input className="qd-input" value={row.counterparty} onChange={(e) => setRow({ ...row, counterparty: e.target.value })} placeholder="Müşteri adı" /></label>
            <label><span>Tutar (TL)</span><input className="qd-input qd-num" type="number" min={0} value={row.amount} onChange={(e) => setRow({ ...row, amount: e.target.value })} /></label>
          </>
        ) : null}
        <label><span>{row.instrument ? "Çekin/senedin vadesi (paranın geleceği gün)" : "Söz verilen tarih"}</span><input className="qd-input qd-num" type="date" min={min} max={max} value={row.newDue} onChange={(e) => setRow({ ...row, newDue: e.target.value })} /></label>
        <label><span>Nasıl ödenecek?</span>
          <select className="qd-select" value={row.instrument} onChange={(e) => setRow({ ...row, instrument: e.target.value as "" | "cheque" | "note" })}>
            <option value="">Nakit / havale</option>
            <option value="cheque">Çek</option>
            <option value="note">Senet</option>
          </select>
        </label>
        <div className="qd-promise__channels" role="radiogroup" aria-label="Söz nasıl verildi">
          {channels.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={row.channel === c} className={`qd-promise__chip${row.channel === c ? " is-on" : ""}`} onClick={() => setRow({ ...row, channel: c })}>{CHANNEL_LABEL[c]}</button>
          ))}
        </div>
        <label><span>Not (isteğe bağlı)</span><input className="qd-input" value={row.note} maxLength={200} onChange={(e) => setRow({ ...row, note: e.target.value })} placeholder="Ör. yarısını cuma, kalanı ay sonu" /></label>
        {tried && problems.length ? (
          <ul className="qd-formerr" role="alert">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
        ) : null}
        <button
          type="button"
          className="qd-btn qd-btn--primary"
          disabled={busy}
          onClick={async () => {
            setTried(true);
            if (problems.length) return;
            setBusy(true);
            await onSave({ commitmentId: linked?.id ?? null, counterparty: row.counterparty.trim(), amount: Number(row.amount), newDue: row.newDue, channel: row.channel, note: row.note.trim(), instrument: row.instrument });
            setBusy(false);
            setTried(false);
            setRow(empty);
          }}
        >
          {busy ? <Loader2 size={14} className="qd-spin" /> : <Check size={14} />} Sözü kaydet
        </button>
        <small className="qd-promise__hint">Seçtiğiniz alacağın vadesi söz verilen tarihe taşınır; nakit takvimi ve gecikme maliyeti hemen güncellenir. Çekle ödemede para çekin vadesinde sayılır. Söz hesabınızda saklanır.</small>
      </div>
    </section>
  );
}
