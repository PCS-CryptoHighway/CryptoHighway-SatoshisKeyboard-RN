/**
 * BOARDS — kulvar · grup · dönem tablosu ve oyuncu metinleri (Blok 110).
 * iOS `SKTahtaKulvari` · `SKTahtaGrubu` · `SKTahtaDonemi` · `SKTahtaOdulu` ·
 * `SKTahtaHali.metin` (tur 18) + `SKKesimOzeti` · `SKKesimMetni` ·
 * `SKKesimKayitHali.metin` (tur 19) birebir; web `Leaderboards.tsx` LANES.
 *
 * ═══ ÖDÜL YALNIZ SUNUCUDAN ═══
 * Satırın ödülü `reward` alanıdır; alan yoksa ya da H2O ve gold ikisi de 0 ise
 * hücre çizilmez. KEYS keyUnits, TEK biçimleyiciden (`keysMetni`, 4 sabit hane —
 * KARAR 52 i / 79 a). Yerel ödül tablosu, harmonik hesap, önizleme YOK.
 *
 * ═══ KESİM SATIRI ═══
 * Sunucunun `summary`si yalnız EN'dir — okunmaz; satır aynı kaydın sayılarından
 * seçili dille kurulur (KARAR 52 h). Sayılar tek sayı biçimleyicisinden
 * (`sayiMetni`, KARAR 52 i); `$` tek para biçimleyicisinden (`sanalDolar`).
 */
import { keysMetni } from '../paket/sozlesme';
import { isaretli, metin as dolarMetni } from '../para/sanalDolar';
import { sayiMetni, yuzdeMetni, type SayiDili } from '../sayi/sayi';
import { yon } from '../piyasa/bicim';
import { skT } from '../kabuk/dil';
import { paketT } from '../paket/dil';
import { tahtaCogulTf, tahtaT, tahtaTf } from './dil';
import type { KesimHali, TahtaHali } from './servis';
import type { KesimKaydi, KesimSatiri, TahtaOdulu } from './tipler';

/** Tablo ve kayıtların yenileme aralığı (iOS seçim + 60 s · web `HISTORY_MS`). */
export const YENILEME_MS = 60_000;

const hane = (n: number, dil: SayiDili, h: number): string => sayiMetni(n, dil, { min: h, max: h });

// ── Grup ────────────────────────────────────────────────────────────────

export type TahtaGrubu = 'ranked' | 'fun' | 'odulsuz';
export const GRUPLAR: readonly TahtaGrubu[] = ['ranked', 'fun', 'odulsuz'];

export const grupEtiketi = (g: TahtaGrubu): string => {
  switch (g) {
    case 'ranked':
      return tahtaT('sk.boards.grup.ranked');
    case 'fun':
      return tahtaT('sk.boards.grup.fun');
    case 'odulsuz':
      return tahtaT('sk.boards.grup.odulsuz');
  }
};

/** ⓘ sayfası (M0 sırası); katalogda yoksa `SkBilgiDugmesi` çizmez. */
export const grupBilgisi = (g: TahtaGrubu): string => {
  switch (g) {
    case 'ranked':
      return 'craft.lanes';
    case 'fun':
      return 'boards.play';
    case 'odulsuz':
      return 'boards.unrewarded';
  }
};

// ── Dönem ───────────────────────────────────────────────────────────────

export type TahtaDonemi = 'gunluk' | 'haftalik' | 'aylik' | 'tumZamanlar';
export const DONEMLER: readonly TahtaDonemi[] = ['gunluk', 'haftalik', 'aylik', 'tumZamanlar'];

export const donemEtiketi = (d: TahtaDonemi): string => {
  switch (d) {
    case 'gunluk':
      return tahtaT('sk.boards.donem.gunluk');
    case 'haftalik':
      return tahtaT('sk.boards.donem.haftalik');
    case 'aylik':
      return tahtaT('sk.boards.donem.aylik');
    case 'tumZamanlar':
      return tahtaT('sk.boards.donem.tumZamanlar');
  }
};

// ── Kulvar ──────────────────────────────────────────────────────────────

export type TahtaKulvari =
  | 'tradeAvg'
  | 'account'
  | 'team'
  | 'play'
  | 'arcade'
  | 'manip'
  | 'lfa'
  | 'mergeFall'
  | 'arena'
  | 'volume'
  | 'winRate';

/** iOS `SKTahtaKulvari.allCases` sırası. */
export const KULVARLAR: readonly TahtaKulvari[] = [
  'tradeAvg', 'account', 'team', 'play', 'arcade', 'manip', 'lfa', 'mergeFall', 'arena', 'volume', 'winRate',
];

export const kulvarGrubu = (k: TahtaKulvari): TahtaGrubu => {
  switch (k) {
    case 'tradeAvg':
    case 'account':
    case 'team':
      return 'ranked';
    case 'volume':
    case 'winRate':
      return 'odulsuz';
    default:
      return 'fun';
  }
};

/** Dönem çipleri yalnız iki Craft kulvarında (web `periodic`). */
export const kulvarDonemli = (k: TahtaKulvari): boolean => k === 'tradeAvg' || k === 'account';

export const kulvarEtiketi = (k: TahtaKulvari): string => {
  switch (k) {
    case 'tradeAvg':
      return tahtaT('sk.boards.kulvar.tradeAvg');
    case 'account':
      return tahtaT('sk.boards.kulvar.account');
    case 'team':
      return tahtaT('sk.boards.kulvar.team');
    case 'play':
      return tahtaT('sk.boards.kulvar.play');
    case 'arcade':
      return tahtaT('sk.boards.kulvar.arcade');
    case 'manip':
      return tahtaT('sk.boards.kulvar.manip');
    case 'lfa':
      return tahtaT('sk.boards.kulvar.lfa');
    case 'mergeFall':
      return tahtaT('sk.boards.kulvar.mergeFall');
    case 'arena':
      return tahtaT('sk.boards.kulvar.arena');
    case 'volume':
      return tahtaT('sk.boards.kulvar.volume');
    case 'winRate':
      return tahtaT('sk.boards.kulvar.winRate');
  }
};

/** Satırda yer almayan oyuncuya tek satır yol (web `JOIN_HINT`). */
export const katilmaIpucu = (k: TahtaKulvari): string | null => {
  switch (k) {
    case 'tradeAvg':
    case 'account':
      return tahtaT('sk.boards.katil.ranked');
    case 'play':
      return tahtaT('sk.boards.katil.play');
    case 'arcade':
      return tahtaT('sk.boards.katil.arcade');
    case 'manip':
      return tahtaT('sk.boards.katil.manip');
    case 'lfa':
      return tahtaT('sk.boards.katil.lfa');
    case 'mergeFall':
      return tahtaT('sk.boards.katil.mergeFall');
    case 'arena':
      return tahtaT('sk.boards.katil.arena');
    default:
      return null;
  }
};

/**
 * Sunucunun kulvar kimliği; sunucu bu kulvar/dönem için tablo tutmuyorsa
 * `null` — istek ATILMAZ, ekran `tahtaYok` der.
 */
export const sunucuKulvari = (k: TahtaKulvari, d: TahtaDonemi): string | null => {
  switch (k) {
    case 'tradeAvg':
    case 'account':
      switch (d) {
        case 'gunluk':
          return k;
        case 'haftalik':
          return k === 'tradeAvg' ? 'weeklyTradeAvg' : 'weeklyAccount';
        case 'aylik':
          return k === 'tradeAvg' ? 'monthlyTradeAvg' : 'monthlyAccount';
        case 'tumZamanlar':
          return null;
      }
      return null;
    case 'volume':
    case 'winRate':
      return null;
    default:
      return k;
  }
};

/** Sunucunun seçtiği kulvar → çip (ilk açılışta `lane` gönderilmez). */
export const kulvarCozumu = (sunucu: string): { kulvar: TahtaKulvari; donem: TahtaDonemi } | null => {
  for (const kulvar of KULVARLAR) {
    for (const donem of DONEMLER) if (sunucuKulvari(kulvar, donem) === sunucu) return { kulvar, donem };
  }
  return null;
};

/** Skor birimi (Server kaynakları; web `formatValue`). */
export const kulvarDegeri = (k: TahtaKulvari, v: number, dil: SayiDili): string => {
  switch (k) {
    case 'arcade':
      // iOS `SKSanalDolar.pnl`: cent'e sıfır yuvarlanan tutar işaretsiz.
      return yon(v) === 0 ? dolarMetni(v, dil) : isaretli(v, dil);
    case 'volume':
      return dolarMetni(v, dil);
    case 'lfa':
    case 'mergeFall':
    case 'arena':
      // iOS 185 `AppLocale.plural("sk.boards.puan", metin, Int(v.rounded()))` — "1 pt" / "2 pts".
      return tahtaCogulTf('sk.boards.puan', Math.sign(v) * Math.round(Math.abs(v)), hane(v, dil, 0)); // Swift .rounded(): yarım sıfırdan uzağa
    default:
      return yuzdeMetni(v, dil);
  }
};

/**
 * Yön yuvarlanmış değerden (`sk_pnl_renk_guard`): dolar kulvarı cent, yüzde
 * kulvarı iki hane; puan ve hacim yönsüz (`null` = metin rengi).
 */
export const kulvarYonu = (k: TahtaKulvari, v: number): 1 | -1 | 0 | null => {
  switch (k) {
    case 'lfa':
    case 'mergeFall':
    case 'arena':
    case 'volume':
      return null;
    default:
      return yon(v);
  }
};

// ── Ödül metni ──────────────────────────────────────────────────────────

/** KEYS kulvarı → `120.4819 KEYS`; Fun kulvarı → `2.50 H2O · 1.25 gold`; ödülsüz → `null`. */
export const odulMetni = (r: TahtaOdulu | undefined, dil: SayiDili): string | null => {
  if (!r) return null;
  if (r.key > 0) return keysMetni(r.key, dil);
  if (!(r.h2o > 0 || r.gold > 0)) return null;
  return tahtaTf('sk.boards.odul.h2oGold', hane(r.h2o, dil, 2), hane(r.gold, dil, 2));
};

export const siradaMetni = (oyuncu: number, dil: SayiDili): string => tahtaTf('sk.boards.sirada', hane(oyuncu, dil, 0));

/** Kesime kalan (iOS `Text(timerInterval:)`): saat varsa `H:MM:SS`, yoksa `M:SS`. */
export const sayacMetni = (kalanMs: number): string => {
  const s = Math.max(0, Math.floor(kalanMs / 1000));
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const sn = String(s % 60).padStart(2, '0');
  return sa > 0 ? `${sa}:${String(dk).padStart(2, '0')}:${sn}` : `${dk}:${sn}`;
};

// ── Hâl metinleri ───────────────────────────────────────────────────────

/** iOS `SKM3KokDurumu.metin` ortak satırları — hesap / ret / sınırlı X47 (piyasa X45 ile aynı onaylı baytlar). */
const ortakDurum = (tur: 'soruluyor' | 'offline' | 'kapali' | 'hesap' | 'istekReddi' | 'sinirli'): string => {
  switch (tur) {
    case 'hesap':
      return paketT('sk.paket.hata.hesap', 'Connect your account with Apple or Google first.');
    case 'istekReddi':
      return skT('sk.m3.durum.istekReddi', 'REQUEST NOT ACCEPTED');
    case 'sinirli':
      return skT('sk.m3.durum.sinirli', 'TOO MANY REQUESTS · WAIT A MINUTE');
    case 'soruluyor':
      return skT('sk.m3.durum.soruluyor', 'CONNECTING…');
    case 'offline':
      return skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED');
    case 'kapali':
      return skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
  }
};

/** Tablo dışındaki hâllerin tek satırı (iOS `SKTahtaHali.metin`). */
export const tahtaHalMetni = (h: TahtaHali): string | null => {
  switch (h.tur) {
    case 'kurulmamis':
      return tahtaT('sk.boards.kurulmamis');
    case 'tahtaYok':
      return tahtaT('sk.boards.tahtaYok');
    case 'okunamadi':
      return tahtaT('sk.boards.okunamadi');
    case 'tahta':
      return null;
    default:
      return ortakDurum(h.tur);
  }
};

/** iOS `SKKesimKayitHali.metin`. */
export const kesimHalMetni = (h: KesimHali): string | null => {
  switch (h.tur) {
    case 'okunamadi':
      return tahtaT('sk.boards.okunamadi');
    case 'kayitlar':
      return null;
    default:
      return ortakDurum(h.tur);
  }
};

/** iOS `SKM3KokDurumu.metin` (iskeletin tek satırı). */
export const kokDurumMetni = (d: 'soruluyor' | 'offline' | 'kapali' | 'hesap' | 'istekReddi' | 'sinirli' | 'bos' | 'acik'): string => {
  switch (d) {
    case 'bos':
      return skT('sk.m3.durum.bos', 'EMPTY · NO ENTRIES YET');
    case 'acik':
      return skT('sk.m3.durum.acik', 'CONNECTED · OPEN ON THIS SERVER');
    default:
      return ortakDurum(d);
  }
};

// ── Kesim kayıtları (web `Profile.tsx` toplamları) ─────────────────────

/** keyUnits metni → sayı (iOS `Int(totalKeyUnits) ?? 0`). */
export const kayitKeyUnits = (k: KesimKaydi): number => (/^-?\d+$/.test(k.totalKeyUnits) ? Number(k.totalKeyUnits) : 0);

export type KesimOzeti = { keyUnits: number; h2o: number; gold: number; enIyi?: KesimSatiri };

/** Sayfadaki kayıtların üç toplamı + en iyi sıra (sırası olan satırlar içinde en küçük rank). */
export const kesimOzeti = (kayitlar: readonly KesimKaydi[]): KesimOzeti => {
  let enIyi: KesimSatiri | undefined;
  for (const s of kayitlar.flatMap(k => k.lines)) {
    if (s.rank !== undefined && (enIyi?.rank === undefined || s.rank < enIyi.rank)) enIyi = s;
  }
  return {
    keyUnits: kayitlar.reduce((t, k) => t + kayitKeyUnits(k), 0),
    h2o: kayitlar.reduce((t, k) => t + k.h2o, 0),
    gold: kayitlar.reduce((t, k) => t + k.goldPaid, 0),
    ...(enIyi ? { enIyi } : {}),
  };
};

/** Kaydın tek satırı: `+120.4800 KEYS · +24.10 H2O · +12 gold`; ödül yoksa "ödüllü ilk 100'de sıran yok". */
export const kesimSatiri = (k: KesimKaydi, dil: SayiDili): string => {
  const parcalar: string[] = [];
  const keyUnits = kayitKeyUnits(k);
  if (keyUnits > 0) parcalar.push(`+${keysMetni(keyUnits, dil)}`);
  if (k.h2o > 0) parcalar.push(tahtaTf('sk.kesimKayit.h2oArti', hane(k.h2o, dil, 2)));
  if (k.goldPaid > 0) parcalar.push(tahtaTf('sk.kesimKayit.goldArti', hane(k.goldPaid, dil, 0)));
  if (!parcalar.length) return tahtaT('sk.kesimKayit.odulYok');
  return parcalar.join(' · ');
};

/** Kulvar adı (web `fx:cutoff.lane.<lane>`); bilinmeyen kimlik → sunucunun `label`ı. */
export const kesimKulvarAdi = (s: KesimSatiri): string => {
  switch (s.lane) {
    case 'tradeAvg':
      return tahtaT('sk.kesimKayit.kulvar.tradeAvg');
    case 'account':
      return tahtaT('sk.kesimKayit.kulvar.account');
    case 'team':
      return tahtaT('sk.kesimKayit.kulvar.team');
    case 'play':
      return tahtaT('sk.kesimKayit.kulvar.play');
    case 'arcade':
      return tahtaT('sk.kesimKayit.kulvar.arcade');
    case 'manip':
      return tahtaT('sk.kesimKayit.kulvar.manip');
    case 'lfa':
      return tahtaT('sk.kesimKayit.kulvar.lfa');
    case 'mergeFall':
      return tahtaT('sk.kesimKayit.kulvar.mergeFall');
    case 'arena':
      return tahtaT('sk.kesimKayit.kulvar.arena');
    case 'weeklyTradeAvg':
      return tahtaT('sk.kesimKayit.kulvar.weeklyTradeAvg');
    case 'weeklyAccount':
      return tahtaT('sk.kesimKayit.kulvar.weeklyAccount');
    case 'monthlyTradeAvg':
      return tahtaT('sk.kesimKayit.kulvar.monthlyTradeAvg');
    case 'monthlyAccount':
      return tahtaT('sk.kesimKayit.kulvar.monthlyAccount');
    default:
      return s.label;
  }
};

/** En iyi sıra: `#3 · Weekly · account %`; yoksa "no cutoff yet". */
export const enIyiMetni = (o: KesimOzeti, dil: SayiDili): string =>
  o.enIyi?.rank !== undefined ? `#${hane(o.enIyi.rank, dil, 0)} · ${kesimKulvarAdi(o.enIyi)}` : tahtaT('sk.kesimKayit.yok');

/** Kesim günü `YYYY-MM-DD` (UTC; web/M0 ile aynı, dil bağımsız). */
export const kesimGunu = (iso: string): string => iso.slice(0, 10);
