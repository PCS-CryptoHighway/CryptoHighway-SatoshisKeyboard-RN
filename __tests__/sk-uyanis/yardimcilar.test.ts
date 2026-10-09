/**
 * Uyanışın yardımcıları (A-8): yasal metin (Server ile birebir), dil tablosu,
 * klavye düzeni + kare hesabı (iOS sayıları), parçacık fiziği, kaynak izi.
 */
import fs from 'fs';
import path from 'path';
import { YEDEK, gosterilecek, politikaKarari } from '../../src/sk/uyanis/yasal/yasal';
import ayna from '../../src/sk/uyanis/yasal/disclaimer.ayna.json';
import en from '../../src/sk/uyanis/dil/en.json';
import tr from '../../src/sk/uyanis/dil/tr.json';
import { GENISLIK, YUKSEKLIK, TUSLAR, dalgaGecikmeleri, tusBul, TUS_INDEKSI } from '../../src/sk/klavye/duzen';
import { GORUNUM, UYANIK_KARAR, KADEMELER, kareDegeri, KALP_ATISI_DINLENME, DOKU, uyanir } from '../../src/sk/klavye/malzeme';
import { tusRengi, nabizOpakligi, kozOpakligi, parlamaOpakligi, kasaKenari, flasSuresi } from '../../src/sk/klavye/cizim';
import { ease, easeOut, css, rgb } from '../../src/sk/klavye/renk';
import { FIZIK, adim, tohumluGurultu, uret } from '../../src/sk/fx/parcacik';
import { dokunusGecisi, kodunSayfalari, sayfaninKodlari } from '../../src/sk/uyanis/iz/izDeposu';
import { yas } from '../../src/sk/uyanis/esik/SkMisafir';

const KOK = path.resolve(__dirname, '../..');

describe('yasal uyarı (hukuki metne dokunulmaz)', () => {
  it('yedek = Server DEFAULT_DISCLAIMERS(_TR) aynası, PAXG\'li Jupiter maddesi dahil', () => {
    expect(YEDEK.en.firstLaunch.body).toBe(ayna.en.firstLaunch.body);
    expect(YEDEK.tr.firstLaunch.body).toBe(ayna.tr.firstLaunch.body);
    expect(YEDEK.en.firstLaunch.body).toContain('BTC, ETH, SOL, JUP and PAXG appear only as live price references for gameplay. CryptoHighway is not affiliated with Jupiter');
    expect(YEDEK.tr.firstLaunch.body).toContain("CryptoHighway'in Jupiter ya da başka bir kripto projesiyle bağı yoktur");
    expect(YEDEK.en.firstLaunch.acceptLabel).toBe('I Understand');
    expect(YEDEK.tr.firstLaunch.acceptLabel).toBe('Anladım');
  });
  it('yedek metin kaynakta TEK yerde: ekran ve depo metni yazmaz, aynadan okur', () => {
    const kaynak = fs.readFileSync(path.join(KOK, 'src/sk/uyanis/yasal/yasal.ts'), 'utf8');
    expect(kaynak).not.toMatch(/practice environment/);
  });
  it('dil kuralı: TR yalnız sunucu `tr` BEYAN ederse sunucudan', () => {
    const sunucuEn = { ...YEDEK.en, firstLaunch: { ...YEDEK.en.firstLaunch, title: 'S' }, locale: 'en' };
    expect(gosterilecek(sunucuEn, 'tr')).toBe(YEDEK.tr);
    expect(gosterilecek(sunucuEn, 'en').firstLaunch.title).toBe('S');
    expect(gosterilecek({ ...sunucuEn, locale: 'tr' }, 'tr').firstLaunch.title).toBe('S');
    expect(gosterilecek(null, 'en')).toBe(YEDEK.en);
  });
  it('politika sürümü: damga yoksa sessiz benimseme, büyürse yeniden göster', () => {
    expect(politikaKarari(null, 3)).toBe('yok');
    expect(politikaKarari(5, 0)).toBe('benimse');
    expect(politikaKarari(5, 5)).toBe('yok');
    expect(politikaKarari(6, 5)).toBe('goster');
  });
});

describe('uyanış dili', () => {
  it('EN ↔ TR anahtar eşitliği, boş değer yok', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(tr).sort());
    for (const v of [...Object.values(en), ...Object.values(tr)]) expect(String(v).length).toBeGreaterThan(0);
  });
  it('ekranın istediği her anahtar EN tablosunda (sessiz anahtar basılmaz)', () => {
    const dosyalar: string[] = [];
    const yuru = (d: string) =>
      fs.readdirSync(d, { withFileTypes: true }).forEach(e => (e.isDirectory() ? yuru(path.join(d, e.name)) : /\.tsx?$/.test(e.name) && dosyalar.push(path.join(d, e.name))));
    yuru(path.join(KOK, 'src/sk/uyanis'));
    const eksik = new Set<string>();
    for (const f of dosyalar) {
      const s = fs.readFileSync(f, 'utf8');
      for (const m of s.matchAll(/\but[f]?\(\s*'([^']+)'/g)) if (!(m[1] in en)) eksik.add(m[1]);
      // Çoğul kapısı (`ucogul`, iOS stringsdict): anahtar tabloda `#one` + `#other` olarak durur.
      const cogulVar = (k: string) => `${k}#one` in en && `${k}#other` in en;
      for (const m of s.matchAll(/\bucogul\(\s*'([^']+)'/g)) if (!cogulVar(m[1])) eksik.add(`${m[1]}#one|#other`);
      for (const m of s.matchAll(/'((?:uyanis|esik|sk\.iz|guest\.entry)\.[a-zA-Z0-9.]+)'/g)) if (!(m[1] in en) && !cogulVar(m[1])) eksik.add(m[1]);
    }
    expect([...eksik]).toEqual([]);
  });
});

describe('klavye (iOS SKKlavyeDuzeni · SKKlavyeMalzemesi · SKKlavyeSanati)', () => {
  it('düzen: 61 tuş, 884 × 368', () => {
    expect(TUSLAR).toHaveLength(61);
    expect(GENISLIK).toBe(884);
    expect(YUKSEKLIK).toBe(368);
    expect(TUS_INDEKSI.Space.genislik).toBe(6.25 * 56 - 6);
    expect(tusBul(TUS_INDEKSI.KeyG.merkezX, TUS_INDEKSI.KeyG.merkezY)).toBe('KeyG');
    expect(tusBul(1, 1)).toBe('Space');
  });
  it('uyanma dalgası: kaynakta 0, uzaklıkla 55 ms/birim', () => {
    const d = dalgaGecikmeleri('KeyG');
    const ix = TUSLAR.findIndex(t => t.kod === 'KeyG');
    expect(d[ix]).toBe(0);
    const h = TUSLAR.findIndex(t => t.kod === 'KeyH');
    expect(d[h]).toBe(55);
    expect(dalgaGecikmeleri('Yok')).toEqual(dalgaGecikmeleri('Space'));
  });
  it('malzeme: yedi kademe; uyanış yalnız Standard/Paragon; KARAR h.54 Focus görünümü', () => {
    expect(KADEMELER).toHaveLength(7);
    expect(KADEMELER.filter(uyanir)).toEqual(['standard', 'paragon']);
    expect(UYANIK_KARAR.harf).toBe('111111');
    expect(GORUNUM.paragon.kasaKenar).toBe('B3A07A');
    expect(kareDegeri(DOKU.kalpAtisi, 1150, 0)).toBeCloseTo(0.35);
    expect(KALP_ATISI_DINLENME).toBeGreaterThan(0.35);
  });
  it('kare: dalga gecikmesinden önce dinlenme rengi, 420 ms sonra uyanık renk', () => {
    const bak = GORUNUM.standard;
    const once = tusRengi(bak, true, true, 1000, 1000 + 99, 100, -1);
    expect(once.harf).toBe(css(rgb(bak.harf)));
    const sonra = tusRengi(bak, true, true, 1000, 1000 + 100 + 420, 100, -1);
    expect(sonra.harf).toBe(css(rgb(UYANIK_KARAR.harf)));
    // Uyanma anı yok + uyanık ⇒ doğrudan uyanık (prototipin jumpToBeat'i).
    expect(tusRengi(bak, true, true, -1, 0, 100, -1).canak).toBe(css(rgb(UYANIK_KARAR.canak)));
  });
  it('flaş + bırakış: 110 ms tam flaş, 3 birim çökme; 90 ms ease-out kalkış', () => {
    const bak = GORUNUM.standard;
    const f = tusRengi(bak, true, true, -1, 50, 0, 0);
    expect(f.dy).toBe(3);
    expect(f.kapak).toBe(css(rgb('FFB000')));
    const k = tusRengi(bak, true, true, -1, 110 + 45, 0, 0);
    expect(k.dy).toBeCloseTo(3 * (1 - easeOut(0.5)));
    expect(tusRengi(bak, true, true, -1, 110 + 90 + 420, 0, 0).dy).toBe(0);
    expect(flasSuresi(0)).toBe(110 + 420);
  });
  it('ısı · köz · nabız · paragon kasası', () => {
    expect(kozOpakligi(1)).toBeCloseTo(0.65);
    expect(kozOpakligi(0.4)).toBe(0);
    expect(parlamaOpakligi(GORUNUM.standard, true, false, true, -1, 0, 1)).toBeCloseTo(0.95);
    expect(parlamaOpakligi(GORUNUM.standard, true, false, true, -1, 0, -1)).toBeCloseTo(0.25);
    expect(nabizOpakligi(0, 0)).toBeCloseTo(0.9);
    expect(nabizOpakligi(0, 900)).toBe(0);
    expect(kasaKenari(GORUNUM.paragon, true, true, 0, 600)).toBe(css(rgb('D9C08A')));
    expect(ease(0.5)).toBeCloseTo(0.8024, 3);
  });
});

describe('parçacık fiziği (iOS SKParcacikFizigi)', () => {
  it('tohumlu üretim deterministik; azaltılmış hareket dörtte bir; tavan 900', () => {
    const a = uret({ tur: 'spark', x: 0, y: 0, sayi: 28, guc: 1.1 }, tohumluGurultu(7));
    const b = uret({ tur: 'spark', x: 0, y: 0, sayi: 28, guc: 1.1 }, tohumluGurultu(7));
    expect(a).toEqual(b);
    expect(a).toHaveLength(28);
    expect(uret({ tur: 'ember', x: 0, y: 0, sayi: 40, azaltilmisHareket: true }, Math.random)).toHaveLength(10);
    expect(uret({ tur: 'keycap', x: 0, y: 0, sayi: 50, mevcut: FIZIK.enFazla - 3 }, Math.random)).toHaveLength(3);
  });
  it('ömür dolunca düşer; kıvılcıma yerçekimi', () => {
    let p = uret({ tur: 'spark', x: 0, y: 0, sayi: 5 }, tohumluGurultu(1));
    const vy0 = p[0].vy;
    p = adim(p, 0.016, tohumluGurultu(2));
    expect(p[0].vy).toBeCloseTo(vy0 + 0.25 * 0.016 * 60);
    for (let i = 0; i < 100; i++) p = adim(p, 0.05, tohumluGurultu(i));
    expect(p).toHaveLength(0);
  });
});

describe('kaynak izi (iki dokunuş)', () => {
  it('0 → 1 → 2 → kapalı; başka koda dokunuş onun 1\'i', () => {
    const a = dokunusGecisi(null, 'FKKQSXCF', 'y1', 'landing.price');
    expect(a).toEqual({ kod: 'FKKQSXCF', yer: 'y1', sayfa: 'landing.price', adim: 1 });
    const b = dokunusGecisi(a, 'FKKQSXCF', 'y1', 'landing.price');
    expect(b?.adim).toBe(2);
    expect(dokunusGecisi(b, 'FKKQSXCF', 'y1', 'landing.price')).toBeNull();
    expect(dokunusGecisi(b, 'X', 'y2', null)?.adim).toBe(1);
  });
  it('sayfa ↔ kod tablosu (iOS SKKaynakIziSayfalari aynası)', () => {
    expect(sayfaninKodlari('landing.price')).toEqual(['FKKQSXCF']);
    expect(sayfaninKodlari('arcade.round')).toEqual(['SZ2KPWKQ', 'UCQEA6BF']);
    expect(kodunSayfalari('UCQEA6BF')).toEqual(expect.arrayContaining(['arcade.pool', 'arcade.round', 'arcade.stocks']));
  });
});

describe('misafir kapısı yaş kuralı (17, sunucu MIN_SIGNUP_AGE aynası)', () => {
  it('doğum gününe göre tam yıl', () => {
    const bugun = new Date(2026, 9, 1);
    expect(yas({ y: 2009, a: 10, g: 1 }, bugun)).toBe(17);
    expect(yas({ y: 2009, a: 10, g: 2 }, bugun)).toBe(16);
    expect(yas({ y: 2008, a: 12, g: 31 }, bugun)).toBe(17);
  });
});
