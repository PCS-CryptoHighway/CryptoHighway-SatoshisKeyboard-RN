/**
 * A-16 · SÖZLEŞME — mağazanın okuduğu her uç ve alan Server'da var.
 *
 *  1. `MAGAZA_UCLARI` + `A4_UCLARI` → A-1'in Server rota tablosunda
 *     (`src/services/__contract__/server-rotalar.json`, Server kaynağından AST).
 *  2. `OKUNAN_ALANLAR` ⊆ Server aynası (`sunucu-aynasi/sunucu.json`; üretici
 *     `uret.mjs --server <kök> --dogrula`, Server `sk` @ 07838f36).
 *  3. Sabit adlar Server'dakiyle aynı: H2O kapısının iki bayrağı ve kaynağı,
 *     kurucu/başlangıç paket anahtarları.
 *  4. Kayıt (A-13 kancası): `kayitDenetimi` temiz; dört yol tabanda BOŞ KÖK,
 *     birleşik tabloda mağazanın ekranına gider; ekran adları `Sk<Grup>…`.
 */
import fs from 'fs';
import path from 'path';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../src/sk/ekranlar/magaza/MagazaEkrani', () => ({ MagazaEkrani: () => null, MAGAZA_ROTASI: 'SkMagazaVitrin' }));
jest.mock('../../src/sk/ekranlar/magaza/AbonelikDurumuEkrani', () => ({
  AbonelikDurumuEkrani: () => null,
  ABONELIK_DURUMU_ROTASI: 'SkMagazaUyelik',
}));
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign(() => undefined, { getState: () => ({ setActiveModule: jest.fn() }) }),
}));

import {
  A4_UCLARI,
  H2O_MODUL_BAYRAGI,
  H2O_SEMSIYE_BAYRAGI,
  MAGAZA_UCLARI,
  OKUNAN_ALANLAR,
} from '../../src/sk/ekranlar/magaza/sozlesme';
import { BASLANGIC_ANAHTARI, KURUCU_ANAHTARI } from '../../src/sk/ekranlar/magaza/kurallar';
import { rotalar as magazaKaydi } from '../../src/sk/ekranlar/magaza/rotalar';
import { kayitDenetimi, skGruplari } from '../../src/sk/ekranlar/kayit';
import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import { YOL_TABANI, rnHedefi } from '../../src/sk/kabuk/yol';

const sunucuRotalari = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../src/services/__contract__/server-rotalar.json'), 'utf8'),
) as { rotalar: Array<{ key: string }> };
const ayna = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../src/sk/ekranlar/magaza/sunucu-aynasi/sunucu.json'), 'utf8'),
) as Record<string, unknown> & {
  h2oKapisi: { semsiye: string; modul: string; kaynak: string; kapaliKodu: string };
  h2oUrunleri: string[];
  paketAnahtarlari: string[];
  kurucuAnahtari: string;
};

describe('uçlar Server rota tablosunda', () => {
  const anahtarlar = new Set(sunucuRotalari.rotalar.map(r => r.key));
  it.each([...MAGAZA_UCLARI, ...A4_UCLARI])('%s', uc => {
    expect(anahtarlar.has(uc)).toBe(true);
  });
});

describe('okunan alanlar Server aynasında', () => {
  it.each(Object.entries(OKUNAN_ALANLAR))('%s', (ad, alanlar) => {
    const sunucu = ayna[ad] as string[] | undefined;
    expect(sunucu).toBeDefined();
    expect((alanlar as readonly string[]).filter(a => !sunucu!.includes(a))).toEqual([]);
  });
});

describe('sabit adlar Server ile aynı', () => {
  it('H2O kapısı: şemsiye dünya değeri + modül kullanıcı değeri, kapalıyken 410 kodu', () => {
    expect(ayna.h2oKapisi).toEqual({
      semsiye: H2O_SEMSIYE_BAYRAGI,
      modul: H2O_MODUL_BAYRAGI,
      kaynak: 'skAcikMi && skModulAcikMi',
      kapaliKodu: 'PRODUCT_NOT_DELIVERABLE',
    });
  });
  it('H2O kademeleri h2o_tier_1..3 (Google ürünleri tohumda)', () => {
    expect(ayna.h2oUrunleri).toEqual([1, 2, 3].map(n => `com.cryptohighway.h2o_tier_${n}`));
  });
  it('kurucu ve başlangıç paket anahtarları Server tohumunda', () => {
    expect(ayna.kurucuAnahtari).toBe(KURUCU_ANAHTARI);
    expect(ayna.paketAnahtarlari).toEqual(expect.arrayContaining([KURUCU_ANAHTARI, BASLANGIC_ANAHTARI]));
  });
});

describe('kayıt (A-13 kancası)', () => {
  it('A-13 denetimi temiz (çift yol/ekran, kayıtsız rota, kabuk adı yok)', () => {
    expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
  });
  it('dört yol: tabanda boş kök → birleşik tabloda mağaza ekranı (sekme parametresiyle)', () => {
    const yollar = Object.keys(magazaKaydi.yollar).sort();
    expect(yollar).toEqual(['packs', 'purchaseGold', 'purchaseSubscriptions', 'subscriptionStatus']);
    for (const y of yollar) {
      expect(SK_YOLLAR).toContain(y);
      expect(YOL_TABANI[y as never]).toHaveProperty('bos');
    }
    expect(rnHedefi('purchaseGold' as never)).toMatchObject({ rota: 'SkMagazaVitrin', params: { sekme: 'gold' } });
    expect(rnHedefi('packs' as never)).toMatchObject({ rota: 'SkMagazaVitrin', params: { sekme: 'packs' } });
    expect(rnHedefi('purchaseSubscriptions' as never)).toMatchObject({ rota: 'SkMagazaVitrin', params: { sekme: 'subscriptions' } });
    expect(rnHedefi('subscriptionStatus' as never)).toMatchObject({ rota: 'SkMagazaUyelik' });
  });
  it('ekran adları A-13 önerisiyle (`SkMagaza…`) ve benzersiz', () => {
    const adlar = magazaKaydi.ekranlar.map(e => e.ad);
    expect(adlar).toEqual(['SkMagazaVitrin', 'SkMagazaUyelik']);
  });
});
