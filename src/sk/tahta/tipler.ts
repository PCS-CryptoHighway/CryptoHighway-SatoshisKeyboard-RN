/**
 * BOARDS — sunucu DTO'ları ve çözümleri (Blok 110; iOS tur 18
 * `SKKulvarTahtasiServisi` + tur 19 `SKKesimKayitlariServisi`, 93907ef7).
 *
 * Alan adları ve zorunluluk iOS `Decodable` yapılarıyla birebir (nöbet
 * `tools/nobet/tahta_serit.py` B2): iOS `T?` ↔ burada `ad?:`. Çözüm iOS gibi
 * katıdır — zorunlu alan eksik ya da yanlış türdeyse (Int alanına kesir dahil)
 * cevabın tamamı düşer, ekran "okunamadı" der; sıfır ya da boş UYDURULMAZ.
 *
 * Sunucunun kesim `summary`si yalnız EN'dir ve TAŞINMAZ: satır kaydın
 * sayılarından seçili dille kurulur (`kulvar.ts › kesimSatiri`, KARAR 52 h).
 */

/** `reward` — o sıranın kulvar ödülü. `key` keyUnits; `h2o` ve `gold` iki haneye yuvarlı sayı (centi değil). */
export type TahtaOdulu = {
  key: number;
  h2o: number;
  gold: number;
};

export type TahtaSatiri = {
  rank: number;
  userId: string;
  handle: string;
  score: number;
  you: boolean;
  /** Sunucu vermezse satır ödülsüz çizilir — yerel hesap yok. */
  reward?: TahtaOdulu;
};

/** Server `BoardDto` (ekranın okuduğu alanlar). */
export type KulvarTahtasi = {
  lane: string;
  lanes: string[];
  cutoffAt: string;
  frozen: boolean;
  players: number;
  rows: TahtaSatiri[];
  me?: TahtaSatiri;
};

/** Kesim kaydının kulvar satırı (`lines[]`). Sıra yoksa `rank` boş. */
export type KesimSatiri = {
  lane: string;
  label: string;
  rank?: number;
};

/** Server `KesimKaydiDto` (ekranın okuduğu alanlar). */
export type KesimKaydi = {
  windowStart: string;
  cutoffAt: string;
  lines: KesimSatiri[];
  /** keyUnits; sunucu BigInt'i metin olarak yollar. */
  totalKeyUnits: string;
  h2o: number;
  /** Oyuncuya verilen gold (tam sayı; kuralın ondalığı `goldQty` değil). */
  goldPaid: number;
};

export type KesimGecmisi = {
  records: KesimKaydi[];
  nextCursor?: string;
};

// ── Çözüm (iOS `Decodable`) ─────────────────────────────────────────────

type Nesne = Record<string, unknown>;
const nesne = (v: unknown): v is Nesne => typeof v === 'object' && v !== null && !Array.isArray(v);
const metin = (v: unknown): v is string => typeof v === 'string';
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/** Swift `Int` kesirli sayıyı çözmez. */
const tam = (v: unknown): v is number => sayi(v) && Number.isInteger(v);
const bos = (v: unknown): boolean => v === undefined || v === null;

/** Dizi: tek öğe düşerse dizi düşer. */
const dizi = <T>(v: unknown, coz: (x: unknown) => T | undefined): T[] | undefined => {
  if (!Array.isArray(v)) return undefined;
  const cikti: T[] = [];
  for (const x of v) {
    const c = coz(x);
    if (c === undefined) return undefined;
    cikti.push(c);
  }
  return cikti;
};

const odulCoz = (v: unknown): TahtaOdulu | undefined =>
  nesne(v) && tam(v.key) && sayi(v.h2o) && sayi(v.gold) ? { key: v.key, h2o: v.h2o, gold: v.gold } : undefined;

const satirCoz = (v: unknown): TahtaSatiri | undefined => {
  if (!nesne(v) || !tam(v.rank) || !metin(v.userId) || !metin(v.handle) || !sayi(v.score) || typeof v.you !== 'boolean') {
    return undefined;
  }
  const satir: TahtaSatiri = { rank: v.rank, userId: v.userId, handle: v.handle, score: v.score, you: v.you };
  if (bos(v.reward)) return satir;
  const reward = odulCoz(v.reward);
  return reward ? { ...satir, reward } : undefined;
};

export const kulvarTahtasiCoz = (v: unknown): KulvarTahtasi | undefined => {
  if (!nesne(v) || !metin(v.lane) || !metin(v.cutoffAt) || typeof v.frozen !== 'boolean' || !tam(v.players)) return undefined;
  const lanes = dizi(v.lanes, x => (metin(x) ? x : undefined));
  const rows = dizi(v.rows, satirCoz);
  if (!lanes || !rows) return undefined;
  const tahta: KulvarTahtasi = { lane: v.lane, lanes, cutoffAt: v.cutoffAt, frozen: v.frozen, players: v.players, rows };
  if (bos(v.me)) return tahta;
  const me = satirCoz(v.me);
  return me ? { ...tahta, me } : undefined;
};

const kesimSatiriCoz = (v: unknown): KesimSatiri | undefined => {
  if (!nesne(v) || !metin(v.lane) || !metin(v.label)) return undefined;
  if (bos(v.rank)) return { lane: v.lane, label: v.label };
  return tam(v.rank) ? { lane: v.lane, label: v.label, rank: v.rank } : undefined;
};

const kesimKaydiCoz = (v: unknown): KesimKaydi | undefined => {
  if (!nesne(v) || !metin(v.windowStart) || !metin(v.cutoffAt) || !metin(v.totalKeyUnits) || !sayi(v.h2o) || !tam(v.goldPaid)) {
    return undefined;
  }
  const lines = dizi(v.lines, kesimSatiriCoz);
  if (!lines) return undefined;
  return { windowStart: v.windowStart, cutoffAt: v.cutoffAt, lines, totalKeyUnits: v.totalKeyUnits, h2o: v.h2o, goldPaid: v.goldPaid };
};

export const kesimGecmisiCoz = (v: unknown): KesimGecmisi | undefined => {
  if (!nesne(v)) return undefined;
  const records = dizi(v.records, kesimKaydiCoz);
  if (!records) return undefined;
  if (bos(v.nextCursor)) return { records };
  return metin(v.nextCursor) ? { records, nextCursor: v.nextCursor } : undefined;
};

/**
 * Kök kapısı `GET /sk/boards/me` (iOS `SKM3KokUcu.boards.kayitVar`): oyuncusu
 * olan bir kulvar varsa açık, yoksa boş. iOS cevabı şekilsiz ağaç olarak
 * çözer; JSON olmayan 200 (`APIError.decoding`) "sunucu cevap verdi" demektir
 * → açık (tablo kendi ucunda "okunamadı" der).
 */
export const kokKapisiCoz = (v: unknown): 'acik' | 'bos' => {
  if (typeof v === 'string') return 'acik';
  const lanes = nesne(v) && Array.isArray(v.lanes) ? v.lanes : [];
  return lanes.some(l => nesne(l) && sayi(l.players) && l.players > 0) ? 'acik' : 'bos';
};
