/**
 * TRAIN · P18 `akis` sunumu (R-18) — iOS `SKP18Kapi` (`SKP18Parcalari.swift` › `P18-SAF:BAS…SON`) + `SKP18Sunum` +
 * `SKP18PiyasaSayimi` + `SKP18KarneSunum` + `SKTrainAkisIstek` eşi. Saf: React/RN yok.
 *
 * iOS ikizi X195 dalı (`sk-x195` 046485ac; X195 + X196 burada BAŞTAN doğru): kart PENCERE'deyken CUM. DELTA şeridi kartın
 * sembolünün nöbet şeridinden [W, W + WIN_MS) süzülür, kapanışta kartın kendi `seri`sine sıçramasız geçilir; «This window»
 * satırı kart yokken ve PENCERE iken görünür (`seritNoktalari` · `buPencereGorunur`) · BOUGHT / SOLD iki taraf sabit 2 hane
 * (`olcuSatirlari`; X224 → kısa adet çifti). X224 (KARAR 158, iOS d2cb76cb): çip 2. satırı `cipAlti` · «This window» üç satır
 * (`fiyatBirimi` · `farkPayi` · `alinanSatilan`, kaynak `pencere` yalnız şimdiki pencereninse `gecerliPencere`) · üç hücre `uclu`. X193: kendiliğinden kart sessiz (`kartSessizMi`, oynatıcı okur). X194: geçici sonuç (iOS
 * `SKTrainHatasi.yinelenir`) aynı pencerede 2 · 4 · 8 sn geri çekilerek en çok 4 deneme (`kartGeriCekilme`).
 *
 * HESAP YOK (KARAR 61 · KARAR 146): okuma, dX, pX, alınan/satılan, ATR, isabet, deneme, bantlar, W sunucunun. İstemci pencere
 * başını yalnız «bu pencereye kart açıldı mı» sorusu için kendi saatinden bölüştürür. Tek birim çevirisi oran 0–1 → %
 * (`defter/sunum.oranYuzdesi`, hesap taramasının adlı istisnası).
 */
import type {
  AkisDefterSatiri, AkisEtkinKart, AkisGorunurDurum, AkisHukmu, AkisKesik, AkisOlcu, AkisOlusanPenceresi, AkisOnizlemeDto, AkisSeritNoktasi, AkisTurKarnesi,
} from '../../sozlesme/sunucu';
import { oranYuzdesi } from '../../defter/sunum';
import { farkDolar, fiyatDolar, kisaAdet, kisaAdetCifti, oranMetni, sayiMetni, yuzdeEki, type SayiDili } from '../../../../sayi/sayi';
import { buyukHarf } from '../../../../harf/harf';
import { cogulTf, t, tf } from '../../dil';

export type Gorunur = AkisGorunurDurum;
export type Onizleme = AkisOnizlemeDto;
export type EtkinKart = AkisEtkinKart;
export type DefterSatiri = AkisDefterSatiri;
export type SeritNoktasi = AkisSeritNoktasi;
export type Okuma = 'H' | 'A' | 'D' | 'B';
export const OKUMALAR: readonly Okuma[] = ['H', 'A', 'D', 'B'];
export type Rol = 'vurgu' | 'amber' | 'veri' | 'zarar' | 'soluk' | 'metin' | 'kazanc';
const TIRE = '—';
const sonlu = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const tam = (n: number, dil: SayiDili) => sayiMetni(n, dil, { min: 0, max: 0 });
const iki = (n: number, dil: SayiDili) => sayiMetni(n, dil, { min: 2, max: 2 });

// ═══ Kapı (iOS `SKP18Kapi`, P18-SAF) ═══════════════════════════════════════

/** Kapanış sonrası kısa ritmin süresi (ms) · kısa ritim adımı (sn) · ritmin üst sınırı (sn). */
export const KISA_RITIM_PAYI_MS = 30_000;
export const KISA_RITIM = 2;
export const UZUN_RITIM = 15;
/** Oynatıcının bekleme süresi (sn): PENCERE/KAYIT iken kapanışa dek kapanış anına (1–15 sn), kapanıştan sonraki 30 sn 2 sn. */
export const ritim = (durum: string | null | undefined, W: number | null | undefined, winMs: number | null | undefined, simdiMs: number): number | null => {
  if (!durum || W == null || winMs == null || !(winMs > 0) || (durum !== 'PENCERE' && durum !== 'KAYIT')) return null;
  const kapanis = W + winMs;
  if (simdiMs < kapanis) return Math.min(UZUN_RITIM, Math.max(1, (kapanis - simdiMs) / 1000));
  return simdiMs - kapanis <= KISA_RITIM_PAYI_MS ? KISA_RITIM : null;
};
/** İstemcinin bölüştürdüğü pencere başı (yalnız açma kapısı için; kartın W'si sunucunun). */
export const pencereBasi = (simdiMs: number, winMs: number): number => (winMs > 0 ? Math.floor(simdiMs / winMs) * winMs : simdiMs);
/** Kart kendiliğinden açılır mı (pilot H:558-570 · d1 E2): her koşul tek başına kapatır. */
export const kartAcilir = (o: { seferAcik: boolean; okumaDustu: boolean; etkinVar: boolean; kartlarW: readonly number[]; pencere: number; denenen: ReadonlySet<number> }): boolean =>
  o.seferAcik && !o.okumaDustu && !o.etkinVar && o.pencere > 0 && !o.kartlarW.includes(o.pencere) && !o.denenen.has(o.pencere);
/** N1 (564–566): bekleyen `Idempotency-Key`in kapsamı — eylem + o eylemin kartı; öteki kalıplarda yalnız `islem`. */
export const idemKapsami = (islem: string | null | undefined, etkinW: number | null | undefined, sonW: number | null | undefined): string => {
  if (islem === 'kart') return `kart:${sonW ?? -1}`;
  if (islem === 'sec') return `sec:${etkinW ?? -1}`;
  return islem ?? '';
};
/** Etkin kartın şeridi için sabit eksen [W, W + WIN_MS − 1 dk]; WIN_MS ≤ 1 dk ya da yoksa `null`. */
export const seritEkseni = (W: number, winMs: number | null | undefined): [number, number] | null =>
  winMs == null || !(winMs > 60_000) ? null : [W, W + winMs - 60_000];
/** 566: aynı penceredeki kart denemesinin üst sınırı (ilk + 3 yeniden). */
export const KART_DENEME_TAVANI = 4;
/** X194 / 566: geçici sonuçta (`yinelenir`) aynı pencerede 2 · 4 · 8 sn sonra yeniden; tavanda ya da kalıcı sonuçta `null`. */
export const kartGeriCekilme = (yinelenir: boolean, deneme: number): number | null =>
  !yinelenir || deneme < 1 || deneme >= KART_DENEME_TAVANI ? null : 2 ** deneme;
/**
 * X195: CUM. DELTA şeridinin noktaları. Kart PENCERE'deyken sunucunun `seri`si boştur; o zaman kartın sembolünün nöbet şeridi
 * (`serit` + `olusan`) kartın penceresine [W, W + WIN_MS) süzülür (iki seri aynı formül → kapanışta sıçrama yok). Kart yokken
 * nöbetin bütün şeridi; kartın serisi geldiyse o.
 */
export const seritNoktalari = (
  kart: { W: number; durum: string; seri: readonly SeritNoktasi[] } | null, winMs: number | null | undefined,
  serit: readonly SeritNoktasi[], olusan: SeritNoktasi | null | undefined,
): SeritNoktasi[] => {
  const nobet = [...serit, ...(olusan ? [olusan] : [])];
  if (!kart) return nobet;
  if (kart.seri.length > 0 || kart.durum !== 'PENCERE') return [...kart.seri];
  return nobet.filter(n => n.dakikaMs >= kart.W && (winMs == null || n.dakikaMs < kart.W + winMs));
};
/** X195: «This window» (oluşan dakika) satırı kart yokken ve kart PENCERE iken görünür. */
export const buPencereGorunur = (etkinDurum: string | null | undefined): boolean => etkinDurum == null || etkinDurum === 'PENCERE';
// X200 (KARAR 155 · pilot P18-T095 :956/:564): çip HER AN dokunulur; seçim bir sonraki kendiliğinden kartın sembolüdür. Grafik,
// şerit ve «This window» etkin kart varken kartın sembolünde kalır; çağrı açılınca seçim geri çekilmez (KARAR 155 b).

/** Çipin üç hâli: `secili` dolu (kart varken kartın sembolü; yokken oyuncunun seçimi) · `siradaki` çerçeve + NEXT · `bos`. */
export type CipHali = 'bos' | 'secili' | 'siradaki';
export const cipHali = (sembol: string, etkinSym: string | null, secili: string | null, ilk: string | null): CipHali => {
  if (etkinSym === null) return sembol === (secili ?? ilk) ? 'secili' : 'bos';
  if (sembol === etkinSym) return 'secili';
  return secili !== null && secili === sembol && secili !== etkinSym ? 'siradaki' : 'bos';
};
/** Dokunuş seçimi her an yazar (eski kural yalnız kart yokken yazıyordu: kart her pencere açıldığından hep BTC). */
export const cipDokunusu = (dokunulan: string): string => dokunulan;
/** Grafiğin (ve şerit / «This window»ın) sembolü: etkin kartınki, yoksa oyuncunun seçimi, o da yoksa ilk sembol. */
export const grafikSembolu = (etkinSym: string | null, secili: string | null, ilk: string | null): string | null => etkinSym ?? secili ?? ilk;
/** Kendiliğinden kartın sembolü: oyuncunun seçimi; yoksa ilk sembol (etkin kart bunu değiştirmez). */
export const acmaSembolu = (secili: string | null, ilk: string | null): string | null => secili ?? ilk;

/** X193: P18 kartını ekran kendiliğinden açar (oyuncu basmadı) → oynatıcı basış ve kabul sesi çalmaz. */
export const kartSessizMi = (kalip: string, karar: { islem?: unknown }): boolean => kalip === 'akis' && karar.islem === 'kart';
/** CALL ölçeği (iOS `SKP16Sunum.sayacOrani` = `SKP03Sunum`): kalan sn yukarı yuvarlanır ÷ çağrı süresi, 0–1. */
export const sayacOrani = (kalanSn: number | null | undefined, cagriSn: number | null | undefined): number | null =>
  !sonlu(kalanSn) || !sonlu(cagriSn) || !(cagriSn > 0) ? null : Math.min(1, Math.max(0, Math.ceil(Math.max(0, kalanSn)) / cagriSn));

// ═══ İstek gövdeleri (iOS `SKTrainAkisIstek`) ═══════════════════════════════

/** Kart aç `{islem:'kart', sym}` (W yok: sunucu seçer); biçimsiz sembol (2–20, A–Z 0–9) gönderilmez. */
export const kartGovdesi = (sym: string): { islem: 'kart'; sym: string } | null => (/^[A-Z0-9]{2,20}$/.test(sym) ? { islem: 'kart', sym } : null);
/** Seç `{islem:'sec', okuma}`; bilinmeyen okuma gönderilmez. */
export const secGovdesi = (o: string): { islem: 'sec'; okuma: Okuma } | null => ((OKUMALAR as readonly string[]).includes(o) ? { islem: 'sec', okuma: o as Okuma } : null);

// ═══ Söz (iOS `SKP18Sunum`) ════════════════════════════════════════════════

/** Pencere saati — cihazın yerel saati `HH:mm` (566 · KARAR 16: «UTC» yazılmaz; W sunucuda UTC'ye çapalı). */
export const saat = (ms: number): string => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
};
/** `BTCUSDT` → `BTC` (iOS `temizle`: büyük harf, `USDT` ve `USD` düşer). */
export const kisaSembol = (sym: string): string => buyukHarf(sym, 'kod').split('USDT').join('').split('USD').join('');
/** «WINDOW 14:15 · BTC». */
export const pencereSozu = (W: number, sym: string): string => `${tf('sk.train.p18.pencere', saat(W))} · ${kisaSembol(sym)}`;
/** Okumanın adı — yalnız sunucunun anahtarı (`p18.okuma.<kod>`); bilinmeyen «—». */
export const okumaAnahtari = (o: string | null | undefined): string | null => ((OKUMALAR as readonly string[]).includes(o ?? '') ? `sk.train.p18.okuma.${o}` : null);
export const okumaAdi = (o: string | null | undefined): string => { const a = okumaAnahtari(o); return a ? t(a) : TIRE; };

/** Etkin kartın rozeti (ara hâl 5–7): (anahtar, rol, nokta) ya da `null`. */
export const rozetSozu = (d: string): { anahtar: string; rol: Rol; nokta: boolean } | null => {
  switch (d) {
    case 'PENCERE': return { anahtar: 'sk.train.p18.pencereSuruyor', rol: 'soluk', nokta: true };
    case 'KAYIT': return { anahtar: 'sk.train.p15.kayitBekleniyor', rol: 'soluk', nokta: false };
    case 'CAGRI': return { anahtar: 'sk.train.p18.cagriAcik', rol: 'amber', nokta: true };
    default: return null;
  }
};
/** Defter satırının sağ sözü ve rolü (pilot kare 4). VOID · NO DATA yalnız nodata'nın; offline çıplak VOID. */
export const defterSozu = (k: Pick<DefterSatiri, 'durum' | 'secim' | 'isabet' | 'voidNeden'>): { metin: string; rol: Rol } => {
  switch (k.durum) {
    case 'PENCERE': return { metin: t('sk.train.p18.pencereSuruyor'), rol: 'soluk' };
    case 'KAYIT': return { metin: t('sk.train.p15.kayitBekleniyor'), rol: 'soluk' };
    case 'CAGRI': return { metin: t('sk.train.p18.cagriAcik'), rol: 'amber' };
    case 'SECILMEDI': return { metin: t('sk.train.p03.secilmedi'), rol: 'soluk' };
    case 'VOID': return { metin: t(k.voidNeden === 'nodata' ? 'sk.train.durum.void' : 'sk.train.p12.void'), rol: 'soluk' };
    case 'KILITLI': {
      const ad = okumaAdi(k.secim);
      if (k.isabet == null) return { metin: ad, rol: 'metin' };
      return { metin: `${ad} · ${t(k.isabet ? 'sk.train.p10.isabet' : 'sk.train.p10.iska')}`, rol: k.isabet ? 'kazanc' : 'zarar' };
    }
    default: return { metin: TIRE, rol: 'soluk' };
  }
};
/** VOID dipnotu (nedenine göre; neden yoksa genel VOID satırı). */
export const voidDipnotu = (n: string | null | undefined): string =>
  t(n === 'nodata' ? 'sk.train.p18.void.nodata' : n === 'offline' ? 'sk.train.p18.void.offline' : 'sk.train.durum.void');
/** «Bands: flat < 0.3 units · no push < 10%» — ders sabitleri `P_FLAT` (aralık birimi) · `D_FLAT` (pay); `%%` kaçışını `tf` çözer (X206). */
export const bantSozu = (pFlat: number | null, dFlat: number | null, dil: SayiDili): string | null =>
  pFlat === null || dFlat === null ? null
    : tf('sk.train.p18.bant', sayiMetni(pFlat, dil, { min: 0, max: 2 }), sayiMetni(oranYuzdesi(dFlat), dil, { min: 0, max: 1 }));
// X224: `olusanSozu` (oluşan dakikanın ham birikimli farkı, değişken hane) KALKTI — pilot ham birikimli sayı yazmaz; «This window»
// pencere ölçüsünün üç satırıdır (iOS d2cb76cb `olusanSozu`/`olusanMetni` kaldırdı).
/** X211 (iOS 0bcd01ce · pilot P18-T095 `pcS(dX*100,0)`): DELTA · SHARE SABİT 0 hane — «−13%» ile «−10.6%» yan yana gelmez. */
export const FARK_HANESI = 0;
/** Fark payı (`dX`, 0…1 kesir) yüzde, işaretli, sabit `FARK_HANESI`: 0.106 → EN `+11%` · TR `+%11`; sıfıra yuvarlanan işaretsiz. */
export const farkPayi = (dX: number, dil: SayiDili): string =>
  sonlu(dX) ? yuzdeEki(sayiMetni(oranYuzdesi(dX), dil, { min: FARK_HANESI, max: FARK_HANESI }, true), dil) : TIRE;

// ── X210 (iOS 4a783bda · KARAR 155 b ruhu): SIRADAKİ seçimi sefer sürdükçe yeniden açılışta korunur; TEK yuva `"<seferId>|<sembol>"`. ──
export const SECIM_ANAHTARI = 'SKKalipAkis.siradakiSecim';
export const secimKaydi = (seferId: string, sembol: string): string => `${seferId}|${sembol}`;
const ayir = (k: string): { sefer: string; sembol: string } | null => {
  const i = k.lastIndexOf('|');
  if (i < 0) return null;
  const sefer = k.slice(0, i);
  const sembol = k.slice(i + 1);
  return sefer && sembol ? { sefer, sembol } : null;
};
/** Açılışta geri okunan seçim: yalnız AYNI sefer açıkken ve sembol dersin `SYMS`indense; yoksa `null` (bugünkü davranış). */
export const kayitliSecim = (kayit: string | null | undefined, seferId: string, seferAcik: boolean, semboller: readonly string[]): string | null => {
  const k = kayit ? ayir(kayit) : null;
  return seferAcik && k && k.sefer === seferId && semboller.includes(k.sembol) ? k.sembol : null;
};
/** Kayıt silinir mi: bu seferin kaydıysa ve sefer artık açık değilse; okunamayan kayıt da temizlenir; başka seferinkine dokunulmaz. */
export const secimKaydiSilinir = (kayit: string | null | undefined, seferId: string, seferAcik: boolean): boolean => {
  if (!kayit) return false;
  const k = ayir(kayit);
  return k === null || (!seferAcik && k.sefer === seferId);
};

// ── X224 (KARAR 158 · iOS d2cb76cb · pilot P18-T095 kare 2 `:115-134` · `:811`): oluşan pencerenin canlı ölçüsü (Server X223 `pencere`). ──

/** Pencere ölçüsü bu pencerenin mi: sunucunun `pencere.W`si istemcinin bölüştürdüğü şimdiki pencere başına eşit (saat kurulmamışsa
 * ya da pencere döndüyse eski ölçü «—»; pilot `liveWin` yalnız şimdiki pencere). */
export const pencereGecerli = (W: number | null | undefined, simdiW: number): boolean => W != null && simdiW > 0 && W === simdiW;
/** Sembolün oluşan pencere ölçüsü, yalnız şimdiki pencereninse; yoksa `null` («—»). */
export const gecerliPencere = (satir: { pencere?: AkisOlusanPenceresi | null } | null | undefined, simdiW: number): AkisOlusanPenceresi | null => {
  const p = satir?.pencere ?? null;
  return p && pencereGecerli(p.W, simdiW) ? p : null;
};
/** FİYAT · BİRİM (`pX`, ATR birimi): işaretli sabit 2 hane (pilot `sgn(pX,2)`; kilit ölçü kartıyla aynı kural); yoksa «—». */
export const fiyatBirimi = (pX: number | null | undefined, dil: SayiDili): string =>
  sonlu(pX) ? `${pX > 0 ? '+' : ''}${iki(pX, dil)}` : TIRE;
/** ALINAN / SATILAN (KARAR 158 a): adet kısa biçimi, hane çiftin büyüğünden (`kisaAdetCifti`) — kilit kartı ve «This window» aynı kural. */
export const alinanSatilan = (a: number, s: number, dil: SayiDili): string => {
  const [x, y] = kisaAdetCifti(a, s, dil);
  return `${x} / ${y}`;
};
/** Çipin 2. satırı (pilot `:811`): çağrısı açık coinde CALL, yoksa oluşan pencerenin `dX`i, o da yoksa yok. */
export type CipAlti = { tur: 'cagri' } | { tur: 'fark'; dX: number } | { tur: 'yok' };
export const cipAlti = (sembol: string, cagriSym: string | null | undefined, dX: number | null | undefined): CipAlti => {
  if (cagriSym != null && cagriSym === sembol) return { tur: 'cagri' };
  return dX == null ? { tur: 'yok' } : { tur: 'fark', dX };
};
/** Çipin 2. satır sözü: CALL / ÇAĞRI (`sk.train.p18.cagri.kisa`) · `farkPayi(dX)` 0 hane · «—». */
export const cipAltSozu = (c: CipAlti, dil: SayiDili): string =>
  c.tur === 'cagri' ? t('sk.train.p18.cagri.kisa') : c.tur === 'fark' ? farkPayi(c.dX, dil) : TIRE;
/** Grafiğin üstündeki üç hücre (pilot `:118-124`, KARAR 158 b; P16 üçlüsünün rolü): RANGE UNIT (`atr`, canlı fiyatın hanesiyle) ·
 * PRICE (canlı tik) · WINDOW VOL. (`pencere.hacim` kısa adet); değer yoksa `null` («—»). */
export const uclu = (atr: number | null | undefined, fiyat: number | null | undefined, hacim: number | null | undefined, dil: SayiDili):
  { etiket: string; deger: string | null; rol: Rol }[] => [
  { etiket: t('sk.train.p16.aralikBirim'), deger: sonlu(atr) ? farkDolar(atr, sonlu(fiyat) ? fiyat : null, dil) : null, rol: 'veri' },
  { etiket: t('sk.train.p15.fiyat'), deger: sonlu(fiyat) && fiyat > 0 ? fiyatDolar(fiyat, dil) : null, rol: 'metin' },
  { etiket: t('sk.train.p18.pencereHacmi'), deger: sonlu(hacim) ? kisaAdet(hacim, dil) : null, rol: 'veri' },
];

/** Kilit sonrası ölçü satırları (sunucunun `ol`u). X211 fark 0 hane · X224 FİYAT · BİRİM `fiyatBirimi` · ALINAN / SATILAN `alinanSatilan`. */
export const olcuSatirlari = (o: AkisOlcu, dil: SayiDili): { fiyat: string; fark: string; alinanSatilan: string; atr: string } => ({
  fiyat: fiyatBirimi(o.pX, dil),
  fark: farkPayi(o.dX, dil),
  alinanSatilan: alinanSatilan(o.alinan, o.satilan, dil),
  atr: sonlu(o.atr) ? `$${iki(o.atr, dil)}` : TIRE,
});
/** Başlık sayacı «n WINDOWS · 3 COINS» (çoğul). */
export const sayacSozu = (n: number, dil: SayiDili): string => cogulTf('sk.train.p18.sayac', n, tam(n, dil));

// ═══ Piyasa tablosu (iOS `SKP18PiyasaSayimi`) ═══════════════════════════════

/** Sunucunun hüküm satırlarının SAYIMI (sayı türetmez); `null` liste → `null` («—»). Bilinmeyen okuma sayılmaz. */
export const piyasaSayimi = (satirlar: ReadonlyArray<AkisHukmu | AkisKesik> | null | undefined): { okuma: Record<Okuma, number>; kesik: number; tam: number } | null => {
  if (!satirlar) return null;
  const okuma: Record<Okuma, number> = { H: 0, A: 0, D: 0, B: 0 };
  let kesik = 0;
  for (const s of satirlar) {
    if ('kesik' in s && s.kesik === true) { kesik += 1; continue; }
    const o = String((s as AkisHukmu).okuma);
    if ((OKUMALAR as readonly string[]).includes(o)) okuma[o as Okuma] += 1;
  }
  return { okuma, kesik, tam: OKUMALAR.reduce((a, o) => a + okuma[o], 0) };
};
/** PAY hücresi: sunucunun 0–1 oranı → % (0 hane; EN `30%` · TR `%30`); yoksa / aralık dışı «—». */
export const payMetni = (v: number | null | undefined, dil: SayiDili): string => (!sonlu(v) || v < 0 || v > 1 ? TIRE : oranMetni(oranYuzdesi(v), dil, 0));
/** Önizleme ritmi: her pencere kapanışından 20 sn sonra (en az 5 sn). */
export const piyasaBekleMs = (simdiMs: number, winMs: number): number => Math.max(5_000, pencereBasi(simdiMs, winMs) + winMs + 20_000 - simdiMs);

// ═══ Karne (iOS `SKP18KarneSunum`) ══════════════════════════════════════════

export type TurKarnesi = AkisTurKarnesi;
/** «isabet / sayılan» (iki sunucu sayısı; oran yazılmaz). */
export const isabetSozu = (isabet: number, sayilan: number, dil: SayiDili): string => `${tam(isabet, dil)} / ${tam(sayilan, dil)}`;
/** Tembel okuma + isabeti; yoksa «—». */
export const tembelSozu = (x: { okuma: string; isabet: number } | null | undefined, dil: SayiDili): string => (x ? `${okumaAdi(x.okuma)} · ${tam(x.isabet, dil)}` : TIRE);
/** «n · isabet HIT». */
export const secimSozu = (s: { n: number; isabet: number }, dil: SayiDili): string => `${tam(s.n, dil)} · ${tam(s.isabet, dil)} ${t('sk.train.p10.isabet')}`;
