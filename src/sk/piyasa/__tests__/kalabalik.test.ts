/**
 * SAHTE KALABALIK İZİ = 0 (A-25; DERSLER KARAR 29).
 *
 *  · Statik: `sozlesme/kalabalik.js` ürün dosyalarında rastgelelik, üretici
 *    adı, holders uydurma, sentetik satır izi bulmaz; mutasyon: her iz türü
 *    eklenince yakalanır.
 *  · Davranış: boş sunucuya karşı 20 tazeleme tiki — ekranın modelinde
 *    üretilmiş balina, defter kademesi, şerit satırı, lansman, holder 0.
 *  · Ürün kodu test yardımını (`__yardim__`) içe aktarmaz.
 */
import fs from 'fs';
import path from 'path';
import { manipDeposuKur } from '../manipModeli';
import { launchDeposuKur } from '../launchModeli';
import { PiyasaNabzi } from '../nabiz';
import { enstruman, kart, sunucuKur } from '../__yardim__/sunucu';

const { izBul, tara, urunDosyalari } = require('../sozlesme/kalabalik.js');

const KOK = path.resolve(__dirname, '../../../..');
/** Her istek bir öncekinden 1 sn sonra: kenetleme hiç beklemez (sıra testte belirleyici). */
const anindaNabiz = () => {
  let an = 0;
  return new PiyasaNabzi(() => (an += 1000), () => 0, () => undefined);
};
const bekle = () => new Promise(r => setImmediate(r));

describe('statik nöbet', () => {
  it('ürün dosyaları taranıyor (vakum değil)', () => {
    const d = urunDosyalari(KOK).map((f: string) => path.basename(f));
    expect(d).toEqual(expect.arrayContaining(['servis.ts', 'manipModeli.ts', 'launchModeli.ts', 'ManipKartlari.tsx', 'LaunchKartlari.tsx']));
  });

  it('sahte kalabalık izi 0', () => {
    expect(tara(KOK)).toEqual([]);
  });

  it.each([
    ['const z = Math.random() * 5;', 'rastgelelik'],
    ['const etki = botImpacts(t);', 'üretici adı'],
    ['const tepki = crowdReaction(p);', 'üretici adı'],
    ['if (x < PANIC_SHARE) sat();', 'üretici adı'],
    ['k.holders += 1;', 'holders uydurma'],
    ['return { ...k, holders: k.holders + 1 };', 'holders uydurma'],
    ['defter.bids.push({ price, size, orders: 1 });', 'sentetik satır'],
    ['w.whales.unshift(b);', 'sentetik satır'],
  ])('mutasyon yakalanır: %s', (satir, tur) => {
    expect(izBul(`const a = 1;\n${satir}\n`).map((x: { ad: string }) => x.ad)).toContain(tur);
  });

  it('ürün kodu test yardımını içe aktarmaz', () => {
    const sizan = urunDosyalari(KOK).filter((f: string) => /__yardim__/.test(fs.readFileSync(f, 'utf8')));
    expect(sizan).toEqual([]);
  });
});

describe('davranış: boş sunucu → boş ekran modeli', () => {
  it('Manipulation: 20 tik, enstrüman var ama defter/şerit/balina boş kalır', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman({ emptyBook: true })] });
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    for (let i = 0; i < 20; i++) {
      d.getState().yenile();
      await bekle();
    }
    const h = d.getState();
    expect(h.balinalar).toEqual([]);
    expect(h.serit).toEqual([]);
    expect(h.defter?.bids).toEqual([]);
    expect(h.defter?.asks).toEqual([]);
    expect(h.defter?.empty).toBe(true);
    expect(h.board?.rows).toEqual([]);
    expect(h.enstrumanlar).toHaveLength(1);
  });

  it('Token Launch: 20 tik, akış boş kalır; tek gerçek lansmanın holders sayısı DEĞİŞMEZ', async () => {
    const s = sunucuKur();
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    for (let i = 0; i < 20; i++) {
      d.getState().yenile();
      await bekle();
    }
    expect(d.getState().akis).toEqual([]);
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart({ holders: 1 })] });
    for (let i = 0; i < 20; i++) {
      d.getState().yenile();
      await bekle();
    }
    expect(d.getState().akis).toHaveLength(1);
    expect(d.getState().akis[0].holders).toBe(1);
    expect(d.getState().detay?.tape).toEqual([]);
  });
});
