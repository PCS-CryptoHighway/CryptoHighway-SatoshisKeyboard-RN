/**
 * Activity EQUIPMENT bölümünün saf hesabı — iOS fac13623 `LFAEquipmentSection` (üç yuva) +
 * `LFABadgeSection` (rozet) + `Model/BadgeSlot.swift` (`frameColor`) + `Model/LFABadge.swift`
 * (`SetItem.displayName` · `BadgePassive.displayLabel` · `LFAGoldBonusu.satir`) +
 * `LFAViewModel.pasifEsyaAdi` (Blok 147).
 *
 * Veri yalnız `GET /v3/badges` (yuvalar) ve `GET /lfa/badge` (rozet). ZERO LAW: kuşanmamış
 * yuva sıfır bölü üç basmaz, ileri bakan hedef (`toTarget(3)`) basar; paragon'suz tam set "P.0"
 * değil COMPLETE.
 */
import type { SkYol } from '../../kabuk/sozlesme';
import { SifirYasasi } from '../../sifir/sifir';
import { sayiMetni, tamSayiMetni, seciliParaDili } from '../../sayi/sayi';
import { MAGAZA_KIMLIK } from '../magaza/renkler';
import { t } from '../ilerleme/dil';
import type { BadgeSlotResponse } from '../../../services/lfa/lfa.types';
import { esyaAdi, esyaAdiBul, type AdliEsya, type AktifRozet } from '../../lfa/rozetPasif';

/** Bir setin kaç parçası (iOS sabit `/3`). */
export const SET_BOYU = 3;

export type YuvaTanimi = {
  no: 1 | 2 | 3;
  /** Kanonik yuva adı — iOS `Text(name)` (verbatim, çevrilmez). */
  ad: 'LFA' | 'TERMINAL' | 'PRO';
  /** iOS SF Symbol adı. */
  ikon: string;
  /** Dokunuş varışı; `null` → dokunulmaz. */
  yol: SkYol | null;
  /** iOS `onTap == nil` → SEALED rozeti + disabled (.55 opak). */
  muhurlu: boolean;
};

/**
 * iOS yuva dizilişi: 1 LFA → `pushLFACoreSettings` (= `SKYol.lfaEquipment`) · 2 TERMINAL →
 * varış yüzeyi yok, SEALED · 3 PRO → `pushCryptoEquipment` (iOS `CryptoEquipmentView`;
 * SKYol vakası yok, RN'de ekranı yok → yuva okunur, DOKUNULMAZ; SEALED basılmaz çünkü
 * iOS'ta mühürlü değil — dürüst fark, DURUM).
 */
export const YUVALAR: readonly YuvaTanimi[] = [
  { no: 1, ad: 'LFA', ikon: 'scope', yol: 'lfaEquipment', muhurlu: false },
  { no: 2, ad: 'TERMINAL', ikon: 'arrow.left.arrow.right', yol: null, muhurlu: true },
  { no: 3, ad: 'PRO', ikon: 'chart.line.uptrend.xyaxis', yol: null, muhurlu: false },
];

/** iOS `BadgeSlot.frameColor` kademeleri (5 FF0000 · 4 dropAncientKor · 3 brandGold · 2 brandPurple · 1 brandCyan · gri). */
export type CerceveKademesi = 'efsane' | 'ancient' | 'altin' | 'menekse' | 'vurgu' | 'gri';

export const cerceveKademesi = (frameLevel: number): CerceveKademesi =>
  frameLevel === 5
    ? 'efsane'
    : frameLevel === 4
    ? 'ancient'
    : frameLevel === 3
    ? 'altin'
    : frameLevel === 2
    ? 'menekse'
    : frameLevel === 1
    ? 'vurgu'
    : 'gri';

/**
 * Kimlik (temaya bağlanmayan) çerçeve renkleri — iOS `Color.swift` sabit hex'leri
 * (`BadgeSlot.frameColor` 5 = `"FF0000"` literal). `menekse`/`vurgu` temadan (rol) okunur.
 */
export const CERCEVE_KIMLIK: Readonly<Record<'efsane' | 'ancient' | 'altin' | 'gri' | 'altinSicak', string>> = {
  efsane: '#FF0000',
  ancient: MAGAZA_KIMLIK.tierAncient,
  altin: MAGAZA_KIMLIK.brandGold,
  gri: MAGAZA_KIMLIK.dropBasicGri,
  /** `Color.swift:772` `altinSicak` — tam set çubuğunun degrade sonu. */
  altinSicak: '#FFA500',
};

export type YuvaAltSatiri =
  | { metin: string; tam: false }
  | { metin: string; tam: true; kademe: number; paragon: boolean };

/** iOS `premiumSlotCard` alt satırı: tam set → `P.n` / COMPLETE (çerçeve renginde); değilse `n/3` ya da `toTarget(3)`. */
export const yuvaAltSatiri = (yuva: BadgeSlotResponse | undefined): YuvaAltSatiri => {
  if (yuva?.setComplete) {
    const paragon = yuva.paragon ?? 0;
    return {
      metin: paragon > 0 ? `P.${paragon}` : t('lfa.equipment.complete'),
      tam: true,
      kademe: yuva.frameLevel ?? 0,
      paragon: paragon > 0,
    };
  }
  const n = yuva?.equippedItems?.length ?? 0;
  return { metin: n > 0 ? `${n}/${SET_BOYU}` : SifirYasasi.toTarget(SET_BOYU), tam: false };
};

/**
 * Rozet çipindeki set eşyasının adı — KARAR 105 (DERSLER 105 c · e): sunucu katalog adı
 * (yuvaların kuşanılı eşyaları · oyuncunun LFA eşyaları); yoksa kod olduğu gibi. Eski sabit
 * kısa ad tablosu («OmegatsuMaster» · «AtackMaster», iOS `SetItem.displayName` kopyası) kalktı.
 */
export const setEsyaAdi = (itemCode: string, kaynaklar: ReadonlyArray<ReadonlyArray<AdliEsya> | null | undefined>): string =>
  esyaAdi(itemCode, esyaAdiBul(itemCode, kaynaklar));

/** iOS `LFAPasifDurumu` — sunucu `passiveState`. */
const uyuyor = (a: Partial<AktifRozet>): boolean => a.passiveState === 'DORMANT';

/** iOS `LFABadgeSection.durumSatiri` — "Lv 10 · ACTIVE" · "ACTIVE" · "ASLEEP". */
export const durumSatiri = (a: Partial<AktifRozet>): string => {
  if (uyuyor(a)) return t('lfa.passive.state.asleep');
  const durum = t('lfa.passive.state.active');
  if (typeof a.passiveLevel !== 'number') return durum;
  return t('lfa.passive.level', tamSayiMetni(a.passiveLevel, seciliParaDili())) + ' · ' + durum;
};

/** iOS `LFAGoldBonusu.statAnahtari`. */
const GOLD_ANAHTARI = 'usdMultiplier';
/** iOS `BadgePassive.displayLabel` stat anahtarları. */
const STAT_ETIKETI: Readonly<Record<string, string>> = {
  apsBonus: 'stat.APS_MASTER',
  omegatsuMultiplier: 'stat.OMEGATSU_MASTER',
  fireStackLimit: 'stat.FIRE_MASTER',
  comboDamageBonus: 'stat.ATACK_MASTER',
};

/** iOS `LFAGoldBonusu.satir` — tam sayı `TrueScale.exact`, kesirli bir hane (TR `70,5`). */
export const goldBonusSatiri = (yuzde: number): string => {
  const dil = seciliParaDili();
  const govde = yuzde === Math.round(yuzde) ? tamSayiMetni(yuzde, dil) : sayiMetni(yuzde, dil, { min: 1, max: 1 });
  return t('lfa.gold.bonusLine', govde);
};

export type PasifSatiri = { anahtar: string; etiket: string; deger: string | null };

/**
 * iOS `ActiveBadge.passives` (anahtara göre sıralı) → satırlar: etiket `displayLabel`,
 * değer `formatPassiveValue` ("1,5x"); Gold bonusunda değer yok (satırın kendisi taşır).
 */
export const pasifSatirlari = (a: Partial<AktifRozet>): PasifSatiri[] => {
  const dil = seciliParaDili();
  return Object.entries(a.passives ?? {})
    .filter(([, v]) => typeof v === 'number' && Number.isFinite(v))
    .sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0))
    .map(([anahtar, deger]) => {
      if (anahtar === GOLD_ANAHTARI) return { anahtar, etiket: goldBonusSatiri(deger), deger: null };
      const k = STAT_ETIKETI[anahtar];
      const hane = deger === Math.round(deger) ? 0 : 1;
      return { anahtar, etiket: k ? t(k) : anahtar, deger: sayiMetni(deger, dil, { min: hane, max: hane }) + 'x' };
    });
};

/**
 * iOS `LFAViewModel.pasifEsyaAdi` — önce oyuncunun LFA eşya listeleri, sonra yuvaların
 * kuşanılı eşyaları; yoksa `LFAGame.pasifAdi` geri düşüşü (`stat.<KOD>`, o da yoksa kodun kendisi).
 */
export const pasifEsyaAdi = (kod: string, kaynaklar: ReadonlyArray<ReadonlyArray<{ itemCode: string; name: string }> | undefined>): string => {
  for (const liste of kaynaklar) {
    const ad = liste?.find(e => e.itemCode === kod)?.name;
    if (ad) return ad;
  }
  const buyuk = kod.includes('_') ? kod.toUpperCase() : kod.replace(/(?!^)([A-Z])/g, '_$1').toUpperCase();
  const anahtar = `stat.${buyuk}`;
  const cozulen = t(anahtar);
  return cozulen === anahtar ? kod : cozulen;
};
