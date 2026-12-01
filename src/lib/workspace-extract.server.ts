import { z } from "zod";
import { joinEvidence, sameCompany, splitEvidence, withPromise, normalizeName, type CommitmentMeta } from "@/lib/commitment-meta";

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_TEXT_CHARS = 120_000;
export const EVIDENCE_MAX_WORDS = 20;
/** Open receivables shown to the model so a chat promise can point at an existing invoice. */
export const MAX_OPEN_FOR_MODEL = 150;

export type FileKind = "contract" | "invoice_image" | "spreadsheet" | "whatsapp";
export interface WorkspaceFile { id: string; user_id: string; kind: FileKind; storage_path: string; original_name: string; status: string }

/** Which side of the document the account owner is on, when the user says so at upload. */
export type OwnerSide = "seller" | "buyer";

export interface OwnerProfile {
  company: string | null;
  taxId: string | null;
  person: string | null;
  phone: string | null;
}

export interface OpenReceivable {
  id: string;
  counterparty: string;
  amount: number;
  due_date: string | null;
  evidence: string | null;
  file_id: string | null;
}

export interface ExtractContext {
  owner: OwnerProfile | null;
  side: OwnerSide | null;
  /** Today's date (YYYY-MM-DD) so relative dates in chats can be resolved. */
  today: string;
  /** Short reference code (R1, R2…) → open receivable. */
  open: { ref: string; row: OpenReceivable }[];
}

export type ExtractInput =
  | { type: "image"; mediaType: string; base64: string; kind: FileKind; name: string; context?: ExtractContext }
  | { type: "pdf"; base64: string; kind: FileKind; name: string; context?: ExtractContext }
  | { type: "text"; text: string; kind: FileKind; name: string; context?: ExtractContext };

export const commitmentItemSchema = z.object({
  counterparty: z.string().nullable(),
  direction: z.enum(["in", "out"]).nullable(),
  amount: z.number().nullable(),
  currency: z.string().nullable(),
  due_date: z.string().nullable(),
  kind: z.enum(["invoice", "contract_installment", "promise", "expense"]),
  confidence: z.number().nullable(),
  evidence: z.string().nullable(),
  needs_review: z.boolean(),
  /** Invoice, contract or cheque number written in the document. */
  reference: z.string().nullable(),
  /** For a chat promise about money already listed: the ref code (R1…) of that open receivable. */
  link_ref: z.string().nullable(),
  /** The promise is a cheque or promissory note, not cash. */
  instrument: z.enum(["cheque", "note"]).nullable(),
  /** Date the money was actually received or paid, when a list shows it (payment history). */
  paid_date: z.string().nullable(),
});
export const extractionSchema = z.object({ commitments: z.array(commitmentItemSchema) });
export type ExtractedItem = z.infer<typeof commitmentItemSchema>;

export interface CommitmentRow {
  user_id: string; file_id: string; counterparty: string; direction: "in" | "out"; amount: number;
  currency: string; due_date: string | null; kind: ExtractedItem["kind"]; confidence: number | null;
  evidence: string | null; needs_review: boolean; status?: "open" | "paid"; paid_at?: string | null;
}

/** A change to a commitment that already exists (a chat promise about a listed invoice). */
export interface CommitmentUpdate {
  id: string;
  patch: { due_date?: string | null; amount?: number; evidence?: string | null; needs_review?: boolean };
}

export interface ExtractStore {
  userIdFromToken(token: string): Promise<string | null>;
  getOwnFile(fileId: string, userId: string): Promise<WorkspaceFile | null>;
  setStatus(fileId: string, status: "processing" | "extracted" | "failed", error: string | null): Promise<void>;
  download(path: string): Promise<Uint8Array>;
  replaceCommitments(fileId: string, userId: string, rows: CommitmentRow[]): Promise<void>;
  /** Company and person details the owner entered in the panel (optional for older stores). */
  ownerProfile?(userId: string): Promise<OwnerProfile | null>;
  /** The owner's open receivables from other files. */
  openReceivables?(userId: string, excludeFileId: string): Promise<OpenReceivable[]>;
  updateCommitment?(id: string, userId: string, patch: CommitmentUpdate["patch"]): Promise<void>;
}
export type Extractor = (input: ExtractInput) => Promise<ExtractedItem[]>;
export type SpreadsheetToText = (bytes: Uint8Array) => string;

export class ExtractError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

const err = (status: number, code: string, message: string) =>
  Response.json({ error: code, message }, { status });

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const validDate = (d: string | null | undefined): d is string => !!d && DATE_RE.test(d) && !Number.isNaN(Date.parse(d));

export function trimEvidence(text: string | null): string | null {
  if (!text) return null;
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length ? words.slice(0, EVIDENCE_MAX_WORDS).join(" ") : null;
}

const conf01 = (c: number | null) => (c == null || !Number.isFinite(c) ? null : Math.min(1, Math.max(0, c)));

/** Re-checks model output; never invents values. Items without counterparty, direction or amount are dropped. */
export function normalizeItems(items: ExtractedItem[], userId: string, fileId: string, ctx?: Pick<ExtractContext, "owner" | "side">): CommitmentRow[] {
  const rows: CommitmentRow[] = [];
  for (const it of items) {
    const counterparty = it.counterparty?.trim();
    let direction = it.direction;
    // The user said which side they are on: contract instalments follow that, whatever the model guessed.
    if (ctx?.side && it.kind === "contract_installment") direction = ctx.side === "seller" ? "in" : "out";
    if (!counterparty || !direction || it.amount == null || !Number.isFinite(it.amount) || it.amount < 0) continue;
    const due = validDate(it.due_date) ? it.due_date : null;
    const paid = validDate(it.paid_date) ? it.paid_date : null;
    const conf = conf01(it.confidence);
    const meta: CommitmentMeta = {};
    if (it.reference?.trim()) meta.no = it.reference.trim();
    if (it.kind === "promise" && it.instrument && due) meta.promises = [{ ch: "other", old: null, new: due, at: due, instrument: it.instrument }];
    const evidence = joinEvidence(trimEvidence(it.evidence), meta);
    const currency = (it.currency?.trim().toUpperCase() || "TRY").slice(0, 3);
    // The owner's own company showing up as the other party means the sides were read backwards.
    const selfAsCounterparty = Boolean(ctx?.owner?.company && sameCompany(counterparty, ctx.owner.company));
    rows.push({
      user_id: userId, file_id: fileId, counterparty: counterparty.slice(0, 200), direction,
      amount: Math.round(it.amount * 100) / 100, currency, due_date: due, kind: it.kind, confidence: conf, evidence,
      needs_review: !paid && (it.needs_review || selfAsCounterparty || !due || !trimEvidence(it.evidence) || conf == null || conf < 0.7),
      ...(paid ? { status: "paid" as const, paid_at: paid } : {}),
    });
  }
  return rows;
}

export interface PromisePlan {
  rows: CommitmentRow[];
  updates: CommitmentUpdate[];
  /** Promises with no amount that matched no listed receivable: reported, never stored as zero. */
  unmatched: { counterparty: string; due_date: string | null; evidence: string | null }[];
  linked: number;
}

/** Finds the open receivable a chat promise is about: the model's ref first, then the invoice number, then the company name. */
export function findReceivable(it: ExtractedItem, open: ExtractContext["open"]): OpenReceivable | null {
  const byRef = it.link_ref ? open.find((o) => o.ref === it.link_ref?.trim()) : undefined;
  if (byRef) return byRef.row;
  const no = it.reference?.trim();
  if (no) {
    const byNo = open.filter((o) => splitEvidence(o.row.evidence).meta.no === no || (o.row.evidence ?? "").includes(no));
    if (byNo.length === 1) return byNo[0]!.row;
  }
  const byName = open.filter((o) => sameCompany(o.row.counterparty, it.counterparty));
  if (byName.length === 1) return byName[0]!.row;
  if (byName.length > 1 && it.amount != null) {
    const same = byName.filter((o) => Math.abs(o.row.amount - (it.amount as number)) < 1);
    if (same.length === 1) return same[0]!.row;
  }
  return null;
}

/**
 * Turns chat promises about money already listed into changes to that receivable instead of new rows:
 * one promise moves its due date; a split ("half on Friday, the rest at month end") keeps the
 * receivable as the first part and adds the other parts. Everything else is stored as read.
 */
export function planPromises(items: ExtractedItem[], userId: string, fileId: string, ctx: ExtractContext): PromisePlan {
  const plain: ExtractedItem[] = [];
  const groups = new Map<string, { target: OpenReceivable; parts: ExtractedItem[] }>();
  const unmatched: PromisePlan["unmatched"] = [];
  for (const it of items) {
    if (it.kind !== "promise" || it.direction === "out") { plain.push(it); continue; }
    const target = findReceivable(it, ctx.open);
    if (target) {
      const g = groups.get(target.id) ?? { target, parts: [] };
      g.parts.push(it);
      groups.set(target.id, g);
    } else if (it.amount == null) {
      unmatched.push({ counterparty: it.counterparty?.trim() || "?", due_date: validDate(it.due_date) ? it.due_date : null, evidence: trimEvidence(it.evidence) });
    } else {
      plain.push(it);
    }
  }
  const rows = normalizeItems(plain, userId, fileId, ctx);
  const updates: CommitmentUpdate[] = [];
  for (const { target, parts } of groups.values()) {
    const { text, meta } = splitEvidence(target.evidence);
    const total = typeof meta.orig === "number" ? meta.orig : target.amount;
    const dated = parts.filter((p) => validDate(p.due_date)).sort((a, b) => (a.due_date as string).localeCompare(b.due_date as string));
    if (!dated.length) continue;
    const quote = trimEvidence(dated[0]!.evidence);
    const sure = dated.every((p) => (conf01(p.confidence) ?? 0) >= 0.7 && !p.needs_review);
    const entry = (p: ExtractedItem) => ({ ch: "whatsapp" as const, old: target.due_date, new: p.due_date as string, at: ctx.today, ...(p.instrument ? { instrument: p.instrument } : {}), ...(quote ? { note: quote } : {}) });
    if (dated.length === 1) {
      const p = dated[0]!;
      const amount = p.amount != null && p.amount > 0 && p.amount < total ? p.amount : null;
      updates.push({ id: target.id, patch: { due_date: p.due_date, ...(amount ? { amount } : {}), evidence: withPromise(joinEvidence(text, { ...meta, ...(amount ? { orig: total } : {}) }), entry(p)), needs_review: !sure } });
      if (amount) {
        // Only part of it was promised: the rest stays open on the old date.
        rows.push({ user_id: userId, file_id: fileId, counterparty: target.counterparty, direction: "in", amount: Math.round((total - amount) * 100) / 100, currency: "TRY", due_date: target.due_date, kind: "invoice", confidence: null, evidence: joinEvidence(quote, { ...(meta.no ? { no: meta.no } : {}), part: "sözün dışında kalan" }), needs_review: true });
      }
      continue;
    }
    // A split: amounts given or an even split of the total; the receivable becomes the first part.
    const given = dated.map((p) => (p.amount != null && p.amount > 0 ? p.amount : null));
    const known = given.reduce<number>((s, a) => s + (a ?? 0), 0);
    const missing = given.filter((a) => a == null).length;
    const share = missing ? Math.max(0, total - known) / missing : 0;
    const amounts = given.map((a) => Math.round((a ?? share) * 100) / 100);
    updates.push({ id: target.id, patch: { due_date: dated[0]!.due_date, amount: amounts[0]!, evidence: withPromise(joinEvidence(text, { ...meta, orig: total, part: `1/${dated.length}` }), entry(dated[0]!)), needs_review: !sure } });
    dated.slice(1).forEach((p, i) => {
      rows.push({
        user_id: userId, file_id: fileId, counterparty: target.counterparty, direction: "in", amount: amounts[i + 1]!, currency: "TRY",
        due_date: p.due_date, kind: "invoice", confidence: conf01(p.confidence),
        evidence: withPromise(joinEvidence(quote, { ...(meta.no ? { no: meta.no } : {}), part: `${i + 2}/${dated.length}` }), entry(p)), needs_review: !sure,
      });
    });
  }
  return { rows, updates, unmatched, linked: groups.size };
}

function extension(name: string) {
  return name.toLowerCase().split(".").pop() ?? "";
}

export function buildInput(file: WorkspaceFile, bytes: Uint8Array, toText: SpreadsheetToText): ExtractInput {
  if (bytes.byteLength > MAX_FILE_BYTES) throw new ExtractError(413, "file_too_large", "Dosya 10 MB sınırını aşıyor.");
  if (bytes.byteLength === 0) throw new ExtractError(422, "empty_file", "Dosya boş görünüyor.");
  const ext = extension(file.storage_path) || extension(file.original_name);
  const name = file.original_name;
  const b64 = () => Buffer.from(bytes).toString("base64");
  const text = (t: string) => {
    if (!t.trim()) throw new ExtractError(422, "unreadable_file", "Dosyadan okunabilir metin çıkarılamadı.");
    return { type: "text" as const, text: t.slice(0, MAX_TEXT_CHARS), kind: file.kind, name };
  };
  if (["png", "jpg", "jpeg"].includes(ext)) return { type: "image", mediaType: ext === "png" ? "image/png" : "image/jpeg", base64: b64(), kind: file.kind, name };
  if (ext === "pdf") return { type: "pdf", base64: b64(), kind: file.kind, name };
  if (ext === "txt" || ext === "csv") return text(new TextDecoder("utf-8").decode(bytes));
  if (ext === "xlsx") {
    try { return text(toText(bytes)); } catch (e) {
      if (e instanceof ExtractError) throw e;
      throw new ExtractError(422, "unreadable_file", "Excel dosyası okunamadı.");
    }
  }
  throw new ExtractError(415, "unsupported_type", "Bu dosya türü desteklenmiyor.");
}

/** Maps AI gateway failures to codes; keeps the gateway status. */
export function aiError(e: unknown): ExtractError {
  const status = (e as { statusCode?: number })?.statusCode;
  if (status === 402) return new ExtractError(402, "ai_credits", "Yapay zekâ kredisi yetersiz; işlem yapılamadı.");
  if (status === 429) return new ExtractError(429, "ai_rate_limited", "Yapay zekâ şu anda yoğun; biraz sonra tekrar deneyin.");
  if (status === 403) return new ExtractError(403, "ai_denied", "Yapay zekâ bu belgeyi işlemeyi reddetti.");
  if (status === 400) return new ExtractError(422, "ai_rejected", "Belge yapay zekâ tarafından işlenemedi.");
  return new ExtractError(503, "ai_unavailable", "Yapay zekâ hizmetine şu anda ulaşılamıyor.");
}

const bodySchema = z.object({ file_id: z.string().uuid(), side: z.enum(["seller", "buyer"]).nullable().optional() }).strict();

/** The context block given to the model: who the owner is, which side, today's date and the open receivables. */
export function contextText(ctx: ExtractContext | undefined): string {
  if (!ctx) return "";
  const lines: string[] = [`Bugünün tarihi: ${ctx.today}`];
  const o = ctx.owner;
  if (o?.company) lines.push(`Hesap sahibi (belge sahibi) şirket: ${o.company}${o.taxId ? ` · VKN ${o.taxId}` : ""}. direction bu şirkete göre: bu şirkete para gelecekse "in", bu şirket ödeyecekse "out". Bu şirket ASLA counterparty olamaz.`);
  if (o?.person) lines.push(`Hesabı kullanan kişi: ${o.person}${o.phone ? ` · WhatsApp ${o.phone}` : ""}. Sohbette bu kişinin yazdıkları hesap sahibinin mesajıdır; karşı taraf diğer kişidir.`);
  if (ctx.side) lines.push(`Kullanıcı bu belgede ${ctx.side === "seller" ? "hizmeti veren / satan taraf; sözleşme taksitleri hesap sahibine GELECEK para (in)" : "hizmeti alan / ödeyen taraf; sözleşme taksitleri hesap sahibinin ÖDEYECEĞİ para (out)"}.`);
  if (ctx.open.length) {
    lines.push("Hesaptaki açık alacaklar (ref · karşı taraf · tutar · vade · belge no):");
    for (const { ref, row } of ctx.open) {
      const no = splitEvidence(row.evidence).meta.no;
      lines.push(`${ref} · ${row.counterparty} · ${row.amount} TRY · ${row.due_date ?? "vade yok"}${no ? ` · ${no}` : ""}`);
    }
  }
  return lines.join("\n");
}

export async function handleExtract(request: Request, deps: { store: ExtractStore; extract: Extractor; toText: SpreadsheetToText; today?: string }) {
  const { store } = deps;
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return err(401, "unauthorized", "Oturum açmanız gerekiyor.");
  const userId = await store.userIdFromToken(auth.slice(7));
  if (!userId) return err(401, "unauthorized", "Oturum geçersiz veya süresi dolmuş.");

  let body: unknown;
  try { body = await request.json(); } catch { return err(400, "invalid_json", "İstek gövdesi geçerli JSON değil."); }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return err(400, "invalid_fields", "file_id geçerli bir kimlik olmalı.");
  const fileId = parsed.data.file_id;

  const file = await store.getOwnFile(fileId, userId);
  if (!file) return err(404, "file_not_found", "Dosya bulunamadı.");
  if (file.status === "processing") return err(409, "already_processing", "Bu dosya zaten işleniyor.");

  await store.setStatus(fileId, "processing", null);
  try {
    let bytes: Uint8Array;
    try { bytes = await store.download(file.storage_path); } catch {
      throw new ExtractError(422, "file_unavailable", "Dosya depodan okunamadı.");
    }
    const input = buildInput(file, bytes, deps.toText);
    const owner = store.ownerProfile ? await store.ownerProfile(userId).catch(() => null) : null;
    const open = store.openReceivables ? await store.openReceivables(userId, fileId).catch(() => []) : [];
    const ctx: ExtractContext = {
      owner,
      side: parsed.data.side ?? null,
      today: deps.today ?? new Date().toISOString().slice(0, 10),
      open: open.slice(0, MAX_OPEN_FOR_MODEL).map((row, i) => ({ ref: `R${i + 1}`, row })),
    };
    let items: ExtractedItem[];
    try { items = await deps.extract({ ...input, context: ctx }); } catch (e) { throw aiError(e); }
    const plan = planPromises(items, userId, fileId, ctx);
    if (plan.updates.length && store.updateCommitment) {
      for (const u of plan.updates) await store.updateCommitment(u.id, userId, u.patch);
    }
    await store.replaceCommitments(fileId, userId, plan.rows);
    await store.setStatus(fileId, "extracted", null);
    return Response.json({ status: "extracted", count: plan.rows.length, linked: plan.linked, unmatched: plan.unmatched }, { status: 200 });
  } catch (e) {
    const x = e instanceof ExtractError ? e : new ExtractError(500, "extract_failed", "Taahhütler çıkarılırken bir hata oluştu.");
    if (!(e instanceof ExtractError)) console.error("workspace extract failed", e);
    try { await store.setStatus(fileId, "failed", x.message); } catch (s) { console.error("status update failed", s); }
    return err(x.status, x.code, x.message);
  }
}

export const EXTRACT_INSTRUCTIONS = `Sen bir Türk KOBİ'si için finansal belge okuyucusun. Belgeden ödeme taahhütlerini çıkar.
Kurallar:
- Yalnız belgede açıkça geçen bilgileri kullan. Belgede olmayan tutar, tarih veya karşı tarafı ASLA uydurma; bilinmeyen alanı null bırak.
- Emin olmadığın her kalemde needs_review = true yap.
- Taraflar: Mesajın başında hesap sahibi şirket verildiyse, direction ve counterparty o şirkete göre belirlenir. Hesap sahibi şirket hiçbir kalemde counterparty olamaz. Sözleşmede hizmeti veren/satan hesap sahibiyse taksitler "in", hizmeti alan/ödeyen hesap sahibiyse "out" olur. Kullanıcı tarafını belirttiyse ona uy.
- direction: hesap sahibine para gelecekse "in", hesap sahibi ödeyecekse "out". Belirsizse en olası yönü seç ve needs_review = true yap.
- kind: fatura -> "invoice"; sözleşmedeki taksit/ödeme planı -> "contract_installment"; sohbette verilen ödeme sözü -> "promise"; gider/ödenecek masraf -> "expense".
- amount: sayı (ondalık nokta ile), para birimi sembolü olmadan. currency: ISO kodu (TRY, USD, EUR); yoksa null.
- due_date: YYYY-MM-DD. Paranın hesap sahibine ulaşacağı (veya hesap sahibinden çıkacağı) gün.
- reference: belgede fatura, sözleşme, çek veya senet numarası varsa aynen yaz; yoksa null.
- paid_date: listede tahsil/ödeme tarihi açıkça varsa (ör. "ödendi 12.10.2026", "tahsil tarihi" sütunu) YYYY-MM-DD; yoksa null. Ödenmiş kalemleri de listele.
- WhatsApp sohbetlerinde ödeme sözlerini kind="promise" olarak çıkar:
  - Göreli tarihleri mesajın kendi tarihine göre hesapla: mesaj 2026-11-18 Çarşamba ise "cuma" = 2026-11-20, "2 hafta sonra" = 2026-12-02, "ay sonu" = 2026-11-30, "haftaya" = 2026-11-25.
  - Söz birden fazla parçaya bölünmüşse ("yarısını cuma, kalanını ay sonu") her parça için ayrı bir kalem çıkar; tutar söylenmemişse amount=null bırak.
  - Söz, hesaptaki açık alacaklar listesindeki bir faturaya aitse (aynı firma, aynı fatura numarası veya aynı tutar) link_ref alanına o faturanın ref kodunu (R1, R2…) yaz. Firma adındaki A.Ş., Ltd. Şti. gibi ekler farklı olabilir; aynı firmadır. Eşleşen yoksa link_ref=null.
  - Çek veya senetle ödeme sözünde instrument="cheque" ya da "note" yaz ve due_date olarak paranın nakde döneceği günü ver: "5 Aralık'ta 60 gün vadeli çek" = 2026-12-05 + 60 gün = 2027-02-03. Çekin teslim günü due_date değildir.
  - Tutar söylenmemişse amount=null bırak; uydurma.
- evidence: belgeden aynen alınmış en fazla 20 kelimelik kısa alıntı.
- confidence: 0 ile 1 arası.
- Hiç taahhüt yoksa boş liste döndür.`;
