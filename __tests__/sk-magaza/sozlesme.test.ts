/**
 * A-16 · SÖZLEŞME — mağazanın okuduğu her uç ve alan Server'da var.
 *
 *  1. `MAGAZA_UCLARI` + `A4_UCLARI` → A-1'in Server rota tablosunda
 *     (`src/services/__contract__/server-rotalar.json`, Server kaynağından AST).
 *  2. `OKUNAN_ALANLAR` ⊆ Server aynası (`sunucu-aynasi/sunucu.json`; üretici
 *     `uret.mjs --server <kök> --dogrula`, Server `sk` @ 07838f36).
 *  3. Sabit adlar Server'dakiyle aynı: H2O kapısının iki bayrağı ve kaynağı,
 *     kurucu/başlangıç paket anahtarları.
 *  4. Kayıt (A-13 biçimi): dört yol geçerli `SKYol`, bugün `yol.ts`te BOŞ KÖK
 *     (kancaya bağlanınca rota olur), iki ekran adı benzersiz.
 */
import fs from 'fs';
import path from 'path';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../src/sk/ekranlar/magaza/MagazaEkrani', () => ({ MagazaEkrani: () => null, MAGAZA_ROTASI: 'SkMagaza' }));
jest.mock('../../src/sk/ekranlar/magaza/AbonelikDurumuEkrani', () => ({
  AbonelikDurumuEkrani: () => null,
  ABONELIK_DURUMU_ROTASI: 'SkAbonelikDurumu',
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
import kayit from '../../src/sk/ekranlar/magaza/rotalar';
import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import { bosKok, rnHedefi } from '../../src/sk/kabuk/yol';

const rotalar = JSON.parse(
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
  const anahtarlar = new Set(rotalar.rotalar.map(r => r.key));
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

describe('kayıt (A-13 kancasının biçimi)', () => {
  it('dört yol geçerli SKYol ve bugün yol.ts\'te boş kök (kanca bağlanınca rota olur)', () => {
    const yollar = Object.keys(kayit.yollar).sort();
    expect(yollar).toEqual(['packs', 'purchaseGold', 'purchaseSubscriptions', 'subscriptionStatus']);
    for (const y of yollar) {
      expect(SK_YOLLAR).toContain(y);
      expect(bosKok(y as never)).toBeDefined();
      expect(rnHedefi(y as never)).toBeNull();
    }
  });
  it('her yol kaydın kendi ekranına gider; ekran adları benzersiz', () => {
    const adlar = kayit.ekranlar.map(e => e.ad);
    expect(new Set(adlar).size).toBe(adlar.length);
    for (const h of Object.values(kayit.yollar)) expect(adlar).toContain(h.rota);
    expect(kayit.yollar.purchaseGold.params).toEqual({ sekme: 'gold' });
    expect(kayit.yollar.packs.params).toEqual({ sekme: 'packs' });
    expect(kayit.yollar.purchaseSubscriptions.params).toEqual({ sekme: 'subscriptions' });
  });
});
