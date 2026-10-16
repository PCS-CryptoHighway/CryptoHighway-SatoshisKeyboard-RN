/**
 * IOS-SIGNAL · `bildirimKonuKaydi.ts` (saf) — iOS `BildirimKonuKaydi.swift`
 * (97acf88a) ile BİREBİR mi?
 *
 * 1. iOS nöbetinin benzetimi (`bildirim_konu_koruma_guard.py` HARNESS,
 *    ekranın yaşam döngüsü) RN'e taşındı; 17 senaryo ve beklenen POST tablosu
 *    burada sabit (iOS yoksa da koşar).
 * 2. iOS varsa: senaryo ADIMLARI ve BEKLENEN tablo iOS nöbetinin KAYNAĞINDAN
 *    ayrıştırılır ve RN modülünde koşturulur — iOS bir senaryo ekler ya da
 *    beklentiyi değiştirirse burası kırmızı olur (sabit kopyaya güvenilmez).
 * 3. iOS `ekranKonulari` = RN `EKRAN_KONU_KODLARI`.
 */
import fs from 'fs';
import path from 'path';
import {
  BildirimKonuKaydi,
  EKRAN_KONU_KODLARI,
  ekranHali,
  type BildirimEkranHali,
  type BildirimKayitGovdesi,
} from '../bildirimKonuKaydi';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';

// iOS kökü filo kuralından (RN 357): `SK_IOS_KOK` → `SK_IOS_DIR` (takma ad) → ../IOS (`tools/jest/kardesRef.js`).
const IOS = kardesKaynak('IOS').kok;
const NOBET = path.join(IOS, 'tools/numbers/bildirim_konu_koruma_guard.py');
const MODEL = path.join(IOS, 'CryptoHighway/ViewModel/Notifications/BildirimKonuKaydi.swift');
const iosVar = fs.existsSync(NOBET) && fs.existsSync(MODEL);

/** iOS guard `Benzetim` — `NotificationsSettingsView` yaşam döngüsü, satır satır. */
class Benzetim {
  kayit = new BildirimKonuKaydi();
  ekran: BildirimEkranHali = { push: false, konular: Object.fromEntries(EKRAN_KONU_KODLARI.map(k => [k, false])) };
  postlar: BildirimKayitGovdesi[] = [];
  bekleyen = false;
  onChange() {
    this.bekleyen = false;
    if (this.kayit.kayitGovdesi(this.ekran) !== null) this.bekleyen = true;
  }
  kaydet() {
    const g = this.kayit.kayitGovdesi(this.ekran);
    if (!g) return;
    this.kayit.gonderildi(g);
    this.postlar.push(g);
  }
  onbellek(push: boolean, konular: string[]) {
    if (this.kayit.hidrasyonTamam) return;
    this.ekran = ekranHali(push, konular);
    this.onChange();
  }
  oku(push: boolean, konular: string[]) {
    this.ekran = this.kayit.sunucuOkundu(push, konular);
    this.onChange();
  }
  okumaDustu() {
    this.kayit.kilitle();
    this.bekleyen = false;
  }
  yazmaDustu() {
    this.kayit.kilitle();
  }
  dokun(kod: string, deger: boolean) {
    this.ekran = { ...this.ekran, konular: { ...this.ekran.konular, [kod]: deger } };
    this.onChange();
  }
  push(deger: boolean) {
    this.ekran = { ...this.ekran, push: deger };
    this.onChange();
  }
  zaman() {
    if (this.bekleyen) {
      this.bekleyen = false;
      this.kaydet();
    }
  }
  cik() {
    this.bekleyen = false;
    this.kaydet();
  }
}

type Adim = [keyof Benzetim, ...unknown[]];
type Beklenen = [number, Array<[number, string[]]>];
const kos = (adimlar: Adim[]): Beklenen => {
  const b = new Benzetim();
  for (const [ad, ...arg] of adimlar) (b[ad] as (...a: unknown[]) => void)(...arg);
  return [b.postlar.length, b.postlar.map(p => [p.pushEnabled ? 1 : 0, p.allowedTopics])];
};

const V = ['SYSTEM', 'MARKETPLACE', 'TRADE', 'SOCIAL', 'SIGNAL'];
const SABIT: Record<string, { adim: Adim[]; beklenen: Beklenen }> = {
  S01_acilis_dokunussuz: { adim: [['oku', true, V], ['zaman'], ['cik']], beklenen: [0, []] },
  S02_acilis_onbellekli: {
    adim: [['onbellek', true, ['SYSTEM']], ['oku', true, ['SYSTEM', 'SIGNAL', 'TRADE']], ['zaman'], ['cik']],
    beklenen: [0, []],
  },
  S03_tek_konu_kapat: {
    adim: [['oku', true, V], ['dokun', 'TRADE', false], ['zaman'], ['cik']],
    beklenen: [1, [[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]],
  },
  S04_tek_konu_ac: {
    adim: [['oku', true, ['SIGNAL', 'SYSTEM']], ['dokun', 'SOCIAL', true], ['zaman']],
    beklenen: [1, [[1, ['SIGNAL', 'SYSTEM', 'SOCIAL']]]],
  },
  S05_marketing_korunur: {
    adim: [['oku', true, ['MARKETING', 'SIGNAL', 'TRADE']], ['dokun', 'TRADE', false], ['zaman']],
    beklenen: [1, [[1, ['MARKETING', 'SIGNAL']]]],
  },
  S06_marketing_eklenmez: {
    adim: [['oku', true, ['SYSTEM', 'SIGNAL']], ['dokun', 'SYSTEM', false], ['zaman']],
    beklenen: [1, [[1, ['SIGNAL']]]],
  },
  S07_bilinmeyen_korunur: {
    adim: [['oku', true, ['SYSTEM', 'YENI_KONU', 'signal']], ['dokun', 'TRADE', true], ['zaman']],
    beklenen: [1, [[1, ['SYSTEM', 'YENI_KONU', 'signal', 'TRADE']]]],
  },
  S08_push_kapat: { adim: [['oku', true, ['SYSTEM', 'SIGNAL']], ['push', false], ['zaman']], beklenen: [1, [[0, ['SYSTEM', 'SIGNAL']]]] },
  S09_get_dustu_cikis: { adim: [['okumaDustu'], ['cik']], beklenen: [0, []] },
  S10_get_dustu_onbellekli_cikis: {
    adim: [['onbellek', true, ['SYSTEM', 'TRADE']], ['okumaDustu'], ['zaman'], ['cik']],
    beklenen: [0, []],
  },
  S11_hidrasyonsuz_cikis_onbellekli: { adim: [['onbellek', true, ['SYSTEM', 'TRADE']], ['zaman'], ['cik']], beklenen: [0, []] },
  S12_hidrasyonsuz_cikis_bos: { adim: [['zaman'], ['cik']], beklenen: [0, []] },
  S13_ac_kapa: {
    adim: [['oku', true, ['SYSTEM', 'SIGNAL']], ['dokun', 'TRADE', true], ['dokun', 'TRADE', false], ['zaman'], ['cik']],
    beklenen: [0, []],
  },
  S14_debounce_ve_cikis_tek_yazma: {
    adim: [['oku', true, V], ['dokun', 'TRADE', false], ['zaman'], ['cik'], ['cik']],
    beklenen: [1, [[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]],
  },
  S15_yazma_dustu_kilit: {
    adim: [['oku', true, V], ['dokun', 'TRADE', false], ['zaman'], ['yazmaDustu'], ['dokun', 'SOCIAL', false], ['zaman'], ['cik']],
    beklenen: [1, [[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]],
  },
  S16_yeniden_okuma_sonrasi: {
    adim: [['oku', true, V], ['dokun', 'TRADE', false], ['zaman'], ['yazmaDustu'], ['oku', true, ['SYSTEM', 'TRADE', 'SIGNAL']], ['zaman'], ['cik']],
    beklenen: [1, [[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]],
  },
  S17_harf_duyarsiz_silme: { adim: [['oku', true, ['trade', 'SIGNAL']], ['dokun', 'TRADE', false], ['zaman']], beklenen: [1, [[1, ['SIGNAL']]]] },
};

describe('bildirimKonuKaydi — iOS guard 17 senaryosu (RN modülünde)', () => {
  it('17 senaryo', () => expect(Object.keys(SABIT)).toHaveLength(17));
  for (const [ad, { adim, beklenen }] of Object.entries(SABIT)) {
    it(ad, () => expect(kos(adim)).toEqual(beklenen));
  }
});

describe('bildirimKonuKaydi — kapı kuralları', () => {
  it('taban yokken hiçbir ekran hâli yazamaz', () => {
    const k = new BildirimKonuKaydi();
    expect(k.hidrasyonTamam).toBe(false);
    expect(k.kayitGovdesi({ push: true, konular: { SYSTEM: true, TRADE: true } })).toBeNull();
  });

  it('gonderildi kilit kapalıyken kilidi AÇMAZ', () => {
    const k = new BildirimKonuKaydi();
    k.gonderildi({ pushEnabled: true, allowedTopics: ['SYSTEM'] });
    expect(k.hidrasyonTamam).toBe(false);
  });

  it('ekranda olmayan konu ekran hâlinde yoksa değişiklik sayılmaz (eksik anahtar = dokunulmadı)', () => {
    const k = new BildirimKonuKaydi();
    k.sunucuOkundu(true, ['SYSTEM', 'SIGNAL']);
    expect(k.kayitGovdesi({ push: true, konular: { SYSTEM: true } })).toBeNull();
  });

  it('ekranHali yerelsiz büyük harf: "trade" → TRADE açık; SIGNAL ekranda yok', () => {
    const h = ekranHali(true, ['trade', 'SIGNAL']);
    expect(h.konular).toEqual({ SYSTEM: false, MARKETPLACE: false, TRADE: true, MARKETING: false, SOCIAL: false });
  });

  it('dönen gövde sunucu dizisini DEĞİŞTİRMEZ (kopya)', () => {
    const sunucu = ['SYSTEM', 'SIGNAL'];
    const k = new BildirimKonuKaydi();
    k.sunucuOkundu(true, sunucu);
    k.kayitGovdesi({ push: true, konular: { SYSTEM: false } });
    expect(sunucu).toEqual(['SYSTEM', 'SIGNAL']);
  });
});

/** Swift senaryo satırını adımlara çevirir: `b.oku(true, VARSAYILAN); b.dokun("TRADE", false)`. */
const adimlariAyristir = (govde: string, varsayilan: string[]): Adim[] =>
  [...govde.matchAll(/b\.(\w+)\(([^)]*)\)/g)].map(m => {
    const json = `[${m[2].replace(/\bVARSAYILAN\b/g, JSON.stringify(varsayilan))}]`;
    return [m[1] as keyof Benzetim, ...(JSON.parse(json) as unknown[])];
  });

kosulluBlok(iosVar, 'IOS')('iOS bildirim_konu_koruma_guard KAYNAĞI (salt okunur)', () => {
  const kaynak = iosVar ? fs.readFileSync(NOBET, 'utf8') : '';
  const varsayilan = JSON.parse(kaynak.match(/let VARSAYILAN = (\[[^\]]*\])/)?.[1] ?? '[]') as string[];
  const senaryolar = [...kaynak.matchAll(/^bas\("(\w+)"\) \{ b in (.*) \}$/gm)].map(m => ({ ad: m[1], adim: adimlariAyristir(m[2], varsayilan) }));
  const tablo = kaynak.match(/^BEKLENEN[^=]*= \{([\s\S]*?)^\}/m)?.[1] ?? '';
  const beklenen: Record<string, Beklenen> = {};
  for (const m of tablo.matchAll(/"(\w+)": \((\d+), (\[.*\])\),/g)) {
    const postlar = JSON.parse(m[3].replace(/\(/g, '[').replace(/\)/g, ']')) as Array<[number, string[]]>;
    beklenen[m[1]] = [Number(m[2]), postlar];
  }

  it('iOS 17 senaryo ve 17 beklenen satır okundu; VARSAYILAN SIGNAL taşıyor', () => {
    expect(senaryolar).toHaveLength(17);
    expect(Object.keys(beklenen).sort()).toEqual(senaryolar.map(s => s.ad).sort());
    expect(varsayilan).toContain('SIGNAL');
  });

  it('RN sabit senaryoları iOS kaynağıyla aynı (adım + beklenen)', () => {
    for (const s of senaryolar) {
      expect([s.ad, SABIT[s.ad]?.adim]).toEqual([s.ad, s.adim]);
      expect([s.ad, SABIT[s.ad]?.beklenen]).toEqual([s.ad, beklenen[s.ad]]);
    }
  });

  it('iOS senaryoları RN modülünde koşar → iOS beklenen tablosu', () => {
    for (const s of senaryolar) expect([s.ad, kos(s.adim)]).toEqual([s.ad, beklenen[s.ad]]);
  });

  it('iOS `ekranKonulari` = RN EKRAN_KONU_KODLARI (sıra dahil)', () => {
    const m = fs.readFileSync(MODEL, 'utf8').match(/static let ekranKonulari = \[([^\]]*)\]/);
    expect(m).not.toBeNull();
    expect([...m![1].matchAll(/"([A-Z_]+)"/g)].map(x => x[1])).toEqual([...EKRAN_KONU_KODLARI]);
  });
});
