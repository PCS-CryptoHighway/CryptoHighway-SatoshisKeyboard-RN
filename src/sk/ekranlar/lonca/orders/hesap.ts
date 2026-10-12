/**
 * ORDER HUB HESAPLARI — iOS `OrderHubView.swift`in saf mantığı, birebir (A-20).
 *
 * Buradaki her fonksiyon YALNIZ sunucunun verdiği sayılardan türetir; veri
 * eksikse `null` döner ve ilgili satır HİÇ çizilmez (iOS "çift karanlık":
 * uydurma aciliyet, uydurma nüfus, uydurma geri sayım yok).
 *
 * İngilizce cümleler iOS'ta da `Localizable`da DEĞİL, kodda sabit; aynen
 * taşındı (TR oyuncu iOS'ta da İngilizce görür — çeviri iOS'la birlikte gelir).
 */
import { CANLI_ESIK_SN, defterSuresi, isoMs, kisaSayi, SifirYasasi } from '../bicim';
import { doktrin, halk, halkBasligi } from '../kimlik';
import { lonca } from '../dil';
import type { OrderStanding, OrderStandings, OrderVanguardItem } from '../servis/tipler';

/** `obligationLine` — "sen olmazsan Order bu hafta kaybeder" satırı. */
export const yukumlulukSatiri = (
  orders: OrderStanding[],
  benimOrder: string | null | undefined,
): { metin: string; onde: boolean } | null => {
  if (!benimOrder) return null;
  const i = orders.findIndex(o => o.order === benimOrder);
  if (i < 0) return null;
  const benim = orders[i];
  if (i === 0) {
    if (orders.length <= 1) return null;
    const fark = benim.perCapita - orders[1].perCapita;
    if (fark <= 0) return null;
    return { metin: `Leading by ${kisaSayi(fark, 'en')} / member. Hold the line.`, onde: true };
  }
  const ondeki = orders[i - 1];
  const fark = ondeki.perCapita - benim.perCapita;
  if (fark <= 0) return null;
  return {
    metin: `${halkBasligi(benimOrder)} sit #${i + 1} · ${kisaSayi(fark, 'en')} / member behind ${halk(ondeki.order)}. Close it.`,
    onde: false,
  };
};

/** `convergenceRace` — yarış GERÇEKTEN yakınsa (≤ %15 kişi başı) özet; değilse null. */
export const yakinYaris = (
  orders: OrderStanding[],
  benimOrder: string,
): { geride: boolean; farkYuzde: number; rakipOrder: string } | null => {
  if (orders.length < 2) return null;
  const benim = orders.find(o => o.order === benimOrder);
  if (!benim) return null;
  const sirali = [...orders].sort((a, b) => b.perCapita - a.perCapita);
  const lider = sirali[0];
  const esik = 0.15;
  if (lider.order === benimOrder) {
    const rakip = sirali[1];
    const fark = benim.perCapita - rakip.perCapita;
    if (fark < 0) return null;
    const oran = fark / Math.max(1, benim.perCapita);
    if (oran > esik) return null;
    return { geride: false, farkYuzde: Math.max(1, Math.round(oran * 100)), rakipOrder: rakip.order };
  }
  const fark = lider.perCapita - benim.perCapita;
  if (fark <= 0) return null;
  const oran = fark / Math.max(1, lider.perCapita);
  if (oran > esik) return null;
  return { geride: true, farkYuzde: Math.max(1, Math.round(oran * 100)), rakipOrder: lider.order };
};

/**
 * `convergenceReminderOverride(fireInSeconds:)` (iOS `OrdersViewModel`, Blok 123) — streak
 * hatırlatıcısının Convergence sözü YALNIZ sunucu gerçeğiyle: Order'dasın · sunucu GERÇEK
 * kesim anı veriyor · hatırlatma kesimden ÖNCE ve ona ≤ 24 sa (teslimde "closes soon" hâlâ
 * doğru) · kişi başı yarış gerçekten yakın (`yakinYaris`, ≤ %15). Eksik sinyal → null →
 * kanonik streak sözü (uydurma aciliyet yok). Halk adı iOS 163'ten beri TABLODAN
 * (`kapanisHalki`); tanınmayan Order "your Order" (iOS `.none`; `halk`ın "the Nameless"ı değil).
 */
/**
 * Convergence sözünün halk adı — iOS 163 `OrdersViewModel` (a769d055): dördü de tablodan
 * (`purchase.orders.people.*`, OrderHub ile aynı anahtar). EN bayt bayt eski söz ("the Stormborn",
 * "your Order"); TR'de "the" taşınmaz, tanınmayan Order "Order'ın".
 */
const kapanisHalki = (order: string): string => {
  switch (doktrin(order)) {
    case 'bushido':
      return lonca('purchase.orders.people.bushido');
    case 'tempest':
      return lonca('purchase.orders.people.tempest');
    case 'tetsu':
      return lonca('purchase.orders.people.tetsu');
    default:
      return lonca('purchase.orders.people.none');
  }
};

export const kapanisHatirlatmasi = (
  s: OrderStandings | undefined,
  sureMs: number,
  simdi: number = Date.now(),
): { title: string; body: string } | null => {
  if (!s?.available || !s.me || !s.orders || !s.settlementAt) return null;
  const kesim = isoMs(s.settlementAt);
  if (kesim === null) return null;
  const onde = kesim - (simdi + sureMs);
  if (onde <= 0 || onde > 24 * 3600 * 1000) return null;
  if (!yakinYaris(s.orders, s.me.order)) return null;
  const halkAdi = kapanisHalki(s.me.order);
  return { title: lonca('orders.closingSoon.title'), body: lonca('orders.closingSoon.body', halkAdi) };
};

/** `convergenceCloseDate` — "YYYY-MM-DD" (Pazartesi-UTC) → sonraki Pazartesi 00:00 UTC (ms). */
export const kapanisAni = (haftaAnahtari: string): number | null => {
  const p = haftaAnahtari.split('-');
  if (p.length !== 3) return null;
  const [y, m, d] = p.map(Number);
  if (![y, m, d].every(Number.isInteger)) return null;
  const pazartesi = Date.UTC(y, m - 1, d, 0, 0, 0);
  return Number.isFinite(pazartesi) ? pazartesi + 7 * 86400_000 : null;
};

/** `convergenceCloseText` — "CLOSES IN 2d 6h"; geçmişse/çözülemezse null ("This week"e düşer). */
export const kapanisMetni = (haftaAnahtari: string | null | undefined, simdi: number = Date.now()): string | null => {
  if (!haftaAnahtari) return null;
  const k = kapanisAni(haftaAnahtari);
  if (k === null) return null;
  const sn = Math.trunc((k - simdi) / 1000);
  if (sn <= 0) return null;
  return `CLOSES IN ${defterSuresi(sn)}`;
};

/** `convergenceClosingWindow` — sunucunun GERÇEK kapanış anından ≤ 48 sa kalmışsa "9H" / "UNDER 1H". */
export const kapanisPenceresi = (settlementAt: string, simdi: number = Date.now()): string | null => {
  const ms = isoMs(settlementAt);
  if (ms === null) return null;
  const sn = Math.trunc((ms - simdi) / 1000);
  if (sn <= 0 || sn > CANLI_ESIK_SN) return null;
  const saat = sn / 3600;
  return saat < 1 ? 'UNDER 1H' : `${Math.round(saat)}H`;
};

/**
 * "You are not alone" bir NÜFUS İDDİASIDIR — yalnız `members >= 2` iken
 * kanıtlıdır (ben en fazla bir kişiyim). Aksi hâlde "quiet" cümlesi.
 */
export const nufusKanitli = (uyeler: number | null | undefined): boolean => (uyeler ?? 0) >= 2;

/** Vanguard tek girişli ve o giriş BEN isem "solo" (taç takılmaz). */
export const vanguardSolo = (v: OrderVanguardItem[]): boolean => v.length === 1 && v[0]?.isMe === true;

/** `vanguardRivalCallout` — üstteki/alttaki komşu; pozitif fark yoksa satır yok. */
export const vanguardKomsulari = (v: OrderVanguardItem[]): { ikon: 'yukari' | 'kalkan'; metin: string }[] => {
  const ben = v.find(x => x.isMe);
  if (!ben) return [];
  const ust = v.find(x => x.rank === ben.rank - 1);
  const alt = v.find(x => x.rank === ben.rank + 1);
  const out: { ikon: 'yukari' | 'kalkan'; metin: string }[] = [];
  if (ust && ust.points - ben.points > 0) {
    out.push({ ikon: 'yukari', metin: `${ust.name} is ${kisaSayi(ust.points - ben.points, 'en')} ahead — close the gap.` });
  }
  if (alt && ben.points - alt.points > 0) {
    out.push({ ikon: 'kalkan', metin: `${alt.name} is ${kisaSayi(ben.points - alt.points, 'en')} behind you — hold your rank.` });
  }
  return out;
};

/** "N / member" — sıfır basılmaz (ZERO LAW; söz ekranın dilinde, "/ member" iOS'ta da sabit EN). */
export const kisiBasiMetni = (perCapita: number): string =>
  `${perCapita > 0 ? kisaSayi(perCapita, 'en') : SifirYasasi.notYet} / member`;

/** Per-capita çubuğunun oranı (iOS: `min(1, pc / max(1, maxPc))`). */
export const cubukOrani = (perCapita: number, enYuksek: number): number =>
  Math.min(1, perCapita / Math.max(1, enYuksek));

// ── SALUTE ────────────────────────────────────────────────────────────────

/** Kota bittiğinde SEBEP — hep aynı kapıya çıkar: tanıklık LFA'da kazanılır. */
export const kotaSatiri = (lfaKosusuBugun: number): string =>
  lfaKosusuBugun === 0
    ? 'Witness is earned in LFA — run a session to salute your people.'
    : "Today's witness is spent. Another LFA run, another salute.";

export const kalanRozeti = (kalan: number): string =>
  kalan > 0 ? `${kalan} SALUTE${kalan === 1 ? '' : 'S'} LEFT` : 'EARNED IN LFA';

/** "seni gören biri vardı" — 0 ise null (satır basılmaz). */
export const taniklikSatiri = (tanik: number): string | null =>
  tanik <= 0 ? null : tanik === 1 ? '1 of your people saw your mark' : `${tanik} of your people saw your marks`;

// ── HOMECOMING (dönüş anlatısı) ──────────────────────────────────────────

export type DonusGorunumu = {
  gorulme: number | null;
  puan: number;
  uye: number;
  hafta: string | null;
  crest: number;
  sira: number | null;
};

export type DonusGirdisi = { kolektifPuan: number; uyeler: number; haftaAnahtari: string; crestler: number; siram: number | null };

/**
 * Geçen TAM gün (iOS `Calendar.current.dateComponents([.day], from:to:)`): dün 23:00 → bugün
 * 01:00 = 0 gün. Referans yerel (oyuncunun bu ekrana son bakışı); UTC'ye çevrilmez.
 */
export const takvimGunuFarki = (onceMs: number, simdiMs: number): number => {
  const fark = simdiMs - onceMs;
  return fark <= 0 ? 0 : Math.floor(fark / 86400_000);
};

/**
 * `computeDiff` — önceki ziyaretin anlık görüntüsüyle gerçek deltalar.
 * İlk ziyaret / aynı gün / gerçek değişim yok → boş (banner çizilmez).
 * En çok 3 satır.
 */
export const donusFarki = (
  onceki: DonusGorunumu,
  simdi: DonusGirdisi,
  simdiMs: number,
): { satirlar: string[]; gunUzak: number } => {
  if (onceki.gorulme === null) return { satirlar: [], gunUzak: 0 };
  const uzak = takvimGunuFarki(onceki.gorulme, simdiMs);
  if (uzak < 1) return { satirlar: [], gunUzak: 0 };
  const out: string[] = [];
  if (onceki.hafta && simdi.haftaAnahtari && onceki.hafta !== simdi.haftaAnahtari) {
    out.push('A new Convergence began while you were away.');
  }
  const dp = simdi.kolektifPuan - onceki.puan;
  if (dp > 0) out.push(`The collective pressed on — +${kisaSayi(dp, 'en')} discipline earned without you.`);
  const dm = simdi.uyeler - onceki.uye;
  if (dm > 0) out.push(lonca('orderhub.away.joined', String(dm)));
  const dc = simdi.crestler - onceki.crest;
  if (dc > 0) out.push(`Your Order won ${dc} Crest${dc === 1 ? '' : 's'} in your absence.`);
  if (simdi.siram !== null && onceki.sira !== null && simdi.siram > onceki.sira) {
    out.push(`Others pressed on — you slipped to #${simdi.siram}. Reclaim your standing.`);
  }
  if (!out.length) return { satirlar: [], gunUzak: 0 };
  return { satirlar: out.slice(0, 3), gunUzak: uzak };
};
