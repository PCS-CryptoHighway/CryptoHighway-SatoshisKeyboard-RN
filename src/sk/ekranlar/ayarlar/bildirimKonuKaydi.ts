/**
 * IOS-SIGNAL · bildirim tercihlerinde KONU KORUMASI ve GERÇEKTEN TUTAN
 * HİDRASYON KİLİDİ — iOS `ViewModel/Notifications/BildirimKonuKaydi.swift`
 * (97acf88a, 114 satır) birebir portu. Saf modül: React yok, ağ yok; ekran
 * (`BildirimAyarlari`) yazıp yazmayacağını YALNIZ buradan sorar.
 *
 * iOS'ta ölçülen kusur (2026-10-02): ekrana DOKUNMADAN girmek beş ekran
 * konusunu POST edip SIGNAL'i siliyordu; Server kampanya süzgeci
 * (`allowedTopics hasSome [SIGNAL]`) oyuncuyu düşürüyordu.
 *
 * İki kural, tek kapı (`kayitGovdesi`):
 *  · Gönderilen liste = SUNUCUNUN listesi AYNEN (sıra + yazım) ± yalnız
 *    oyuncunun ekranda DEĞİŞTİRDİĞİ konular. Ekranda olmayan konu (SIGNAL,
 *    MARKETING'in rızasız hâli, bilinmeyen) olduğu gibi geri yazılır.
 *  · Taban yalnız TAZE bir sunucu okumasıyla doğar. Taban yoksa (okuma
 *    gelmedi, düştü, ya da yazma düştü ve yeniden okunmadı) hiçbir yazma yok.
 *    Fark yoksa (açılış, programatik doldurma, aç-kapa) yazma yok.
 */

/** Ekranda anahtarı olan konular, ekran sırasıyla (iOS `ekranKonulari`, swift:55). SIGNAL bilerek YOK — yalnız KORUNUR. */
export const EKRAN_KONU_KODLARI = ['SYSTEM', 'MARKETPLACE', 'TRADE', 'MARKETING', 'SOCIAL'] as const;

/** Ekranın çizdiği tercih hâli (iOS `BildirimEkranHali`, swift:14). */
export type BildirimEkranHali = {
  push: boolean;
  /** Anahtar: ekran konusunun sunucu kodu (BÜYÜK harf, yerelsiz). */
  konular: Record<string, boolean>;
};

/** `POST /notifications/preferences` gövdesinin tercih kısmı (iOS `BildirimKayitGovdesi`, swift:21). */
export type BildirimKayitGovdesi = { pushEnabled: boolean; allowedTopics: string[] };

/** Sunucunun son söylediği tercih (iOS `Taban`, swift:58). */
export type Taban = { push: boolean; konular: string[] };

/** iOS `buyukHarf(.kod)` — yerelsiz (en_US_POSIX): `i → I`, `İ` üretmez. */
const kod = (k: string): string => k.toUpperCase();

/** Sunucu listesinin ekrandaki karşılığı (iOS `ekranHali(push:konular:)`, swift:69). */
export const ekranHali = (push: boolean, konular: readonly string[]): BildirimEkranHali => {
  const acik = new Set(konular.map(kod));
  const harita: Record<string, boolean> = {};
  for (const k of EKRAN_KONU_KODLARI) harita[k] = acik.has(k);
  return { push, konular: harita };
};

export class BildirimKonuKaydi {
  /** null = KİLİT KAPALI — hiçbir yol (dokunuş, debounce, çıkış) yazamaz. */
  private _taban: Taban | null = null;

  get taban(): Taban | null {
    return this._taban;
  }

  get hidrasyonTamam(): boolean {
    return this._taban !== null;
  }

  /** TAZE sunucu okuması geldi → kilit açılır; ekranın çizeceği hâl döner (swift:77). */
  sunucuOkundu(push: boolean, konular: readonly string[]): BildirimEkranHali {
    this._taban = { push, konular: [...konular] };
    return ekranHali(push, konular);
  }

  /** Okuma ya da yazma düştü → kilit kapanır; taze okuma gelene dek yazma yok (swift:83). */
  kilitle(): void {
    this._taban = null;
  }

  /** Debounce ve çıkışın TEK kapısı. null = yazma YOK (swift:88). */
  kayitGovdesi(ekran: BildirimEkranHali): BildirimKayitGovdesi | null {
    const taban = this._taban;
    if (!taban) return null;
    const once = ekranHali(taban.push, taban.konular);

    let konular = [...taban.konular];
    let degisti = ekran.push !== taban.push;
    for (const k of EKRAN_KONU_KODLARI) {
      const simdi = ekran.konular[k];
      if (simdi === undefined || simdi === once.konular[k]) continue;
      degisti = true;
      if (simdi) konular.push(k);
      else konular = konular.filter(x => kod(x) !== k);
    }
    if (!degisti) return null;
    return { pushEnabled: ekran.push, allowedTopics: konular };
  }

  /**
   * POST yola çıktı → taban gönderilen hâl olur: debounce ile çıkış aynı
   * farkı ikinci kez yazmaz. Yazma düşerse ekran `kilitle()` + taze okuma
   * yapar; sunucu gerçeği geri gelir (swift:110).
   */
  gonderildi(govde: BildirimKayitGovdesi): void {
    if (!this._taban) return;
    this._taban = { push: govde.pushEnabled, konular: [...govde.allowedTopics] };
  }
}
