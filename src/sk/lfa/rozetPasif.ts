/**
 * LFA rozet pasifi + Ultimate Gold bonusu — U3 (KARAR 66 · 67 · 68; Server
 * `sk-u1u5-ekonomi` d7a47374, oyuncu-görür listesi D1–D11).
 *
 *  · KARAR 66: ULTIMATE_MASTER'ın statı (`usdMultiplier`, kod adı KALIR) sanal $
 *    ödemesini ÇARPMAZ; aynı yüzdeyle GOLD bonusu öder. İstemci hiçbir yolda
 *    sanal $ ödemesini çarpmaz (`LFAStore.claim` ham combo yollar).
 *  · KARAR 67: pasif yalnız sahip olunan eşyadan seçilir, sahip olunan en
 *    yüksek kopyanın seviyesinde (`passiveLevel`) çalışır; kopya yoksa UYUR
 *    (`passiveState: 'DORMANT'`, seçim silinmez).
 *  · KARAR 68: Gold bonusu oyuncu başına UTC günde en çok 1.000 Gold; tavan
 *    metinde yazılır.
 *
 * Dil anahtarları iOS U2 (`sk-u2-ekonomi`) ile aynı adlar; i18next biçimi.
 */
import i18next from 'i18next';

/** Server `lfa.service.ts` `ULTIMATE_GOLD_GUNLUK_TAVAN` (KARAR 68). Metinde yazılı. */
export const ULTIMATE_GOLD_GUNLUK_TAVAN = 1_000;

export const ULTIMATE_KODU = 'ULTIMATE_MASTER';

export type PasifDurumu = 'ACTIVE' | 'DORMANT';

/** `GET /lfa/badge` › `activeBadge` (Server `ActiveBadgeView`). */
export interface AktifRozet {
  setId: string;
  itemCode: string;
  displayName: string;
  description: string;
  /** Pasifin statları (eşyaya göre değişir; Ultimate'ta `usdMultiplier` = Gold bonusu yüzdesi). */
  passives: Record<string, number>;
  /** Sahip olunan en yüksek kopyanın seviyesi; uyurken `null`. */
  passiveLevel?: number | null;
  passiveState?: PasifDurumu;
  /**
   * Server Blok 304 (add-only, KARAR 105): pasif eşyanın KATALOG adı (DB `Item.name`); uyuyan
   * (DORMANT, sahip olunmayan) pasifte de dolu, katalogda yoksa `null`. Eski sunucuda alan yok.
   */
  passiveName?: string | null;
}

/** Sunucudan gelen eşya listesi satırı (envanter · kuşanılı · rozet yuvası): kod + katalog adı. */
export type AdliEsya = { itemCode: string; name?: string | null };

/**
 * KARAR 105 (DERSLER 105 c; iOS `LFAViewModel.pasifEsyaAdi` kalıbı): eşyanın katalog adı
 * (Server `Item.name`) oyuncunun sunucudan gelen eşya listelerinden okunur; hiçbirinde
 * yoksa `null` — ad UYDURULMAZ.
 */
export const esyaAdiBul = (kod: string, kaynaklar: ReadonlyArray<ReadonlyArray<AdliEsya> | null | undefined>): string | null => {
  for (const liste of kaynaklar) {
    const ad = liste?.find(e => e.itemCode === kod)?.name;
    if (typeof ad === 'string' && ad.trim() !== '') return ad;
  }
  return null;
};

/**
 * Rozet pasifinin adı (Blok 304): `passiveName ?? <oyuncunun listelerindeki sunucu adı> ?? null`.
 * Pasif satırı · uyku toast'ı · Activity rozet kartı bu tek kuraldan okur; ad uydurulmaz.
 */
export const pasifAdi = (r: AktifRozet | null | undefined, ad?: string | null): string | null => {
  if (!r) return null;
  if (typeof r.passiveName === 'string' && r.passiveName.trim() !== '') return r.passiveName;
  return typeof ad === 'string' && ad.trim() !== '' ? ad : null;
};

/**
 * KARAR 105: `name ?? itemCode` — eşya adı sunucudan; yoksa kod OLDUĞU GİBİ
 * (istemci koddan ad üretmez: "Atack Master" / "Aps Master" yasak).
 */
export const esyaAdi = (kod: string, ad?: string | null): string =>
  typeof ad === 'string' && ad.trim() !== '' ? ad : kod;

/**
 * Durum: alan yoksa (U1+U5 öncesi sunucu) `null` — ne ACTIVE ne ASLEEP
 * iddia edilir; ekran durum yazmaz.
 */
export const pasifDurumu = (r: AktifRozet | null | undefined): PasifDurumu | null => {
  if (!r) return null;
  if (r.passiveState === 'ACTIVE' || r.passiveState === 'DORMANT') return r.passiveState;
  return null;
};

/** Ultimate pasifinin Gold bonusu yüzdesi; uyuyorsa ya da Ultimate değilse `null`. */
export const goldBonusYuzdesi = (r: AktifRozet | null | undefined): number | null => {
  if (!r || r.itemCode !== ULTIMATE_KODU || pasifDurumu(r) === 'DORMANT') return null;
  const p = r.passives?.usdMultiplier;
  return typeof p === 'number' && Number.isFinite(p) && p > 0 ? p : null;
};

/** D2 — "Gold bonus +70% · up to 1,000 Gold a day". */
export const goldBonusSatiri = (p: number): string => i18next.t('lfa.gold.bonusLine', { p });

/** D2 (stat satırı değeri, etiket "Gold Bonus") — "+70% · up to 1,000 Gold a day". */
export const goldBonusDegeri = (p: number): string => i18next.t('lfa.gold.bonusValue', { p });

/** Dar hücre (Activity rozet yuvası) — "+70% Gold". */
export const goldBonusKisa = (p: number): string => i18next.t('lfa.gold.bonusShort', { p });

/** D6 — "Omegatsu Master · Lv 10 · ACTIVE" / "Omegatsu Master · ASLEEP". Ad `pasifAdi` (Blok 304 `passiveName` önce). */
export const pasifSatiri = (r: AktifRozet, ad?: string | null): string => {
  const durum = pasifDurumu(r);
  const parcalar = [esyaAdi(r.itemCode, pasifAdi(r, ad))];
  if (durum !== 'DORMANT' && typeof r.passiveLevel === 'number') {
    parcalar.push(i18next.t('lfa.passive.level', { level: r.passiveLevel }));
  }
  if (durum === 'ACTIVE') parcalar.push(i18next.t('lfa.passive.state.active'));
  if (durum === 'DORMANT') parcalar.push(i18next.t('lfa.passive.state.asleep'));
  return parcalar.join(' · ');
};

/**
 * Activity rozet yuvası (dar hücre): uyuyorsa ASLEEP, Ultimate ise "+70% Gold",
 * öteki pasifte "Lv 10". Bilinmiyorsa boş (uydurma değer yok).
 */
export const rozetYuvasiEtiketi = (r: AktifRozet | null | undefined): string => {
  if (!r) return '';
  if (pasifDurumu(r) === 'DORMANT') return i18next.t('lfa.passive.state.asleep');
  const p = goldBonusYuzdesi(r);
  if (p !== null) return goldBonusKisa(p);
  return typeof r.passiveLevel === 'number' ? i18next.t('lfa.passive.level', { level: r.passiveLevel }) : '';
};

/**
 * D7 — uyku toast'ı İLK DORMANT görüşte bir kez. `gosterildi`: bu eşya için
 * işaret var mı. Uyanınca işaret silinir (bir sonraki uyku yeniden haber verir;
 * Server `pasifUykuDurumunuIsle` ile aynı kural).
 */
export type UykuKarari = 'goster' | 'sil' | 'yok';
export const uykuKarari = (durum: PasifDurumu | null, gosterildi: boolean): UykuKarari => {
  if (durum === 'DORMANT') return gosterildi ? 'yok' : 'goster';
  if (durum === 'ACTIVE') return gosterildi ? 'sil' : 'yok';
  return 'yok';
};

export const uykuIsaretAnahtari = (uid: string, itemCode: string): string =>
  `sk.lfa.pasifUyku.${uid}.${itemCode}`;
