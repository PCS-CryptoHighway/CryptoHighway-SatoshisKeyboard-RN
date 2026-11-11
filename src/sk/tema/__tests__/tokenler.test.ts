/**
 * Token'lar ↔ iOS (A-7). Her değer iOS'tan ÜRETİLMİŞ `sozlesme/ios-tema.json`la
 * karşılaştırılır; elle yazılmış `tokens.ts` bir gün ayrışırsa burada kırılır.
 * Ayrıca: Default = cryptohighway.app site token'ları · Classic paleti sabit ·
 * Android font eşlemesi · reanimated yayının fiziği.
 */
import ios from '../sozlesme/ios-tema.json';
import classic from '../sozlesme/classic-palet.json';
import { COLORS } from '../../../theme/colors';
import { aileCoz, aileStili } from '../platform';
import {
  ACIK_TEMA_KAPISI_YESIL,
  AILE_ADLARI,
  ALFA,
  CLASSIC_TEMA,
  DERINLIK_ORANI,
  HAREKET,
  HAREKET_IOS,
  KIMLIK_RENKLERI,
  LANSMAN_SECICISI,
  OLCULER,
  OLCU_SABIT,
  PALETLER,
  SITE_TOKENLARI,
  TEMALAR,
  TEMA_ADLARI,
  TUS_GOLGESI_CARPANI,
  VARSAYILAN_TEMA,
  VARSAYILAN_TEMA_IOS,
  YAZI_PRESETLERI,
  YAZI_ROLLERI,
  YAZI_SECIMLERI,
  acikMi,
  derinlikHex,
  etkinTema,
  renkSemasi,
  renkTarifi,
  seciciyeAcikTemalar,
  tusGolgesiHex,
  yay,
  type SkTemaAdi,
  type SkYaziRolu,
} from '..';

const T = ios.temalar as SkTemaAdi[];

test('dokuz tema, iOS sırası ve adlarıyla', () => {
  expect([...TEMALAR]).toEqual(ios.temalar);
  expect(TEMA_ADLARI).toEqual(ios.gorunenAd);
});

test('dokuz palet × 16 alan iOS `SKTema.palet` ile birebir', () => {
  expect(PALETLER).toEqual(ios.palet);
});

test('16 renk rolü × 9 tema (Pro dalları dâhil) iOS `Color.rdl*` ile birebir', () => {
  const ROL: Record<keyof (typeof ios.renk)['default'], keyof ReturnType<typeof renkTarifi>> = {
    rdlZemin: 'zemin', rdlKart: 'kart', rdlGirdi: 'girdi', rdlCizgi: 'cizgi', rdlMetin: 'metin',
    rdlSoluk: 'soluk', rdlVurgu: 'vurgu', rdlKazanc: 'kazanc', rdlVeri: 'veri', rdlZarar: 'zarar',
    rdlAmber: 'amber', rdlKor: 'kor', rdlMenekse: 'menekse', rdlVurguUstu: 'vurguUstu',
    rdlSolukIkincil: 'solukIkincil', rdlMetinYumusak: 'metinYumusak',
  };
  let hucre = 0;
  for (const t of T) {
    const r = renkTarifi(t);
    for (const [iosAd, rnAd] of Object.entries(ROL)) {
      expect([t, iosAd, r[rnAd]]).toEqual([t, iosAd, ios.renk[t][iosAd as keyof typeof ROL]]);
      hucre++;
    }
  }
  expect(hucre).toBe(144);
});

test('derinlik · tuş gölgesi · adlı alfalar · kimlik renkleri', () => {
  for (const t of T) {
    expect([t, derinlikHex(t)]).toEqual([t, ios.derinlik[t]]);
    expect([t, tusGolgesiHex(t)]).toEqual([t, ios.tusGolgesi[t]]);
  }
  expect(DERINLIK_ORANI).toBe(ios.derinlikOrani);
  expect(TUS_GOLGESI_CARPANI).toBe(ios.tusGolgesiCarpani);
  expect(ALFA).toEqual(ios.alfa);
  expect(KIMLIK_RENKLERI).toEqual(ios.sabit);
});

test('Default = cryptohighway.app site token’ları (iki kaynak çapraz)', () => {
  const s = ios.site.tokenler;
  const d = PALETLER.default;
  expect(SITE_TOKENLARI).toEqual({
    bg: s.bg.hex, panel: s.panel.hex, line: s.line, cyan: s.cyan.hex,
    amber: s.amber.hex, text: s.text.hex, muted: s.muted.hex, font: ios.site.font,
  });
  expect({ zemin: d.zemin, kart: d.kart, cizgi: d.cizgi, cizgiOpaklik: d.cizgiOpaklik, vurgu: d.vurgu, amber: d.amber, metin: d.metin, soluk: d.soluk })
    .toEqual({ zemin: s.bg.hex, kart: s.panel.hex, cizgi: s.line.hex, cizgiOpaklik: s.line.alfa, vurgu: s.cyan.hex, amber: s.amber.hex, metin: s.text.hex, soluk: s.muted.hex });
  expect(YAZI_PRESETLERI.default).toMatchObject({ govde: 'sfMono', baslik: 'sfMono', etiket: 'sfMono' });
  expect(AILE_ADLARI.sfMono).toBe(ios.site.font);
});

test('açık/koyu · renk şeması · lansman seçicisi · kontrast kapısı', () => {
  for (const t of T) {
    expect([t, acikMi(t), renkSemasi(t)]).toEqual([t, ios.acik[t], ios.renkSemasi[t]]);
  }
  expect([...LANSMAN_SECICISI]).toEqual(ios.lansmanSecicisi);
  expect(ACIK_TEMA_KAPISI_YESIL).toBe(ios.acikTemaKapisiYesil);
  // Kapı kırmızıyken seçicide yalnız Default (Simple ve Focus açık temalar).
  expect(seciciyeAcikTemalar()).toEqual(['default']);
});

test('Classic paleti SABİT: Classic kapsamında hangi tema seçilirse seçilsin Pro çizilir', () => {
  expect(CLASSIC_TEMA).toBe(ios.classicTema);
  for (const t of T) {
    expect(etkinTema(t, 'classic')).toBe('pro');
    expect(etkinTema(t, 'sk')).toBe(t);
  }
});

test('Classic paleti SABİT: RN 1.3 renkleri (`src/theme/colors.ts`) donduruldu', () => {
  // Plan §0.3: "Classic: yapı + bugünkü renkler kalır". Bu test kırılırsa bir
  // Classic rengi değişmiştir — bilerek ise `uret.mjs` yeniden koşulur ve
  // değişiklik DURUM'a yazılır.
  expect(COLORS).toEqual(classic.renkler);
  expect(Object.keys(COLORS)).toHaveLength(Object.keys(classic.renkler).length);
});

test('varsayılan tema: RN Default (plan §0.3 bayrak şartı); iOS bugün Pro — bilinen açık madde', () => {
  expect(VARSAYILAN_TEMA).toBe('default');
  expect(VARSAYILAN_TEMA_IOS).toBe(ios.varsayilanTemaIOS);
});

test('yazı presetleri (9 tema) ve yazı seçimleri (3) iOS ile birebir', () => {
  expect(YAZI_PRESETLERI).toEqual(ios.yazi);
  expect(YAZI_SECIMLERI).toEqual(ios.yaziSecimleri);
  expect(AILE_ADLARI).toEqual(ios.aileAdlari);
});

test('16 yazı rolü: punto · aralık · kasa · ağırlık · aile iOS `RDLYaziRolu` ile birebir', () => {
  expect(Object.keys(YAZI_ROLLERI).sort()).toEqual(Object.keys(ios.yaziRolleri).sort());
  for (const [rol, b] of Object.entries(ios.yaziRolleri)) {
    const r = YAZI_ROLLERI[rol as SkYaziRolu];
    expect([rol, r.punto, r.aralikEm, r.buyukHarf, r.agirlik, r.aile]).toEqual([rol, b.punto, b.aralikEm, b.buyukHarf, b.agirlik, b.aile]);
    expect(r.aralikPt).toBeCloseTo(b.aralik, 6);
  }
});

test('ölçüler: 9 tema × 7 + sabitler iOS `SKOlcu`/`RDLOlcu` ile birebir', () => {
  expect(OLCULER).toEqual(ios.olcu);
  expect(OLCU_SABIT.cipKosesi).toBe(ios.olcuSabit.cipKosesi);
  expect(OLCU_SABIT.altBarPayi).toBe(ios.olcuSabit.altBarPayi);
  expect(OLCU_SABIT.rayYuksekligi).toBe(ios.olcuSabit.rayYuksekligi);
});

test('hareket: süreler ve yaylar iOS `RDLMotion` ile birebir', () => {
  expect(HAREKET_IOS.sure).toEqual(ios.hareket.sure);
  expect(HAREKET_IOS.yay).toEqual(ios.hareket.yay);
  expect([HAREKET_IOS.stagger, HAREKET_IOS.staggerCap, HAREKET_IOS.breathPeriod])
    .toEqual([ios.hareket.stagger, ios.hareket.staggerCap, ios.hareket.breathPeriod]);
  expect(HAREKET).toMatchObject({ tapIn: 80, state: 140, reveal: 220, arrive: 450, ceremony: 900, settle: 340, stagger: 35, breathPeriod: 4000 });
});

test('yay fiziği: reanimated yayı SwiftUI `.spring(response:dampingFraction:)` ile aynı salınım', () => {
  for (const [ad, s] of Object.entries(ios.hareket.yay)) {
    const y = yay(s);
    const w0 = Math.sqrt(y.stiffness / y.mass);
    expect([ad, (2 * Math.PI) / w0]).toEqual([ad, expect.closeTo(s.response, 9)]);
    expect([ad, y.damping / (2 * Math.sqrt(y.stiffness * y.mass))]).toEqual([ad, expect.closeTo(s.dampingFraction, 9)]);
  }
  expect(HAREKET.panel).toEqual(yay(ios.hareket.yay.panel));
  // A-10'un geçici dosyası {damping 20, stiffness 240}: ζ ≈ 0,65 — iOS'un 0,86'sı değildi.
  expect(HAREKET.panel.damping / (2 * Math.sqrt(HAREKET.panel.stiffness))).toBeCloseTo(0.86, 6);
});

describe('Android font eşlemesi (jest iOS platformunda koştuğu için ayrıca)', () => {
  test('üç aile × üç ağırlık: Android adı ve geri çözüm', () => {
    expect(aileStili('sfMono', 700, 'android')).toEqual({ fontFamily: 'monospace', fontWeight: '700' });
    expect(aileStili('sistem', 400, 'android')).toEqual({ fontFamily: 'sans-serif', fontWeight: '400' });
    for (const ag of [400, 700, 900] as const) {
      // Inter'e fontWeight verilmez: Android ağırlıklı istekte sistem sans'ına düşer.
      expect(aileStili('inter', ag, 'android')).toEqual({ fontFamily: { 400: 'Inter-Regular', 700: 'Inter-Bold', 900: 'Inter-Black' }[ag] });
      for (const aile of ['sfMono', 'sistem', 'inter'] as const) {
        expect(aileCoz(aileStili(aile, ag, 'android'), 'android')).toEqual({ aile, agirlik: ag });
        expect(aileCoz(aileStili(aile, ag, 'ios'), 'ios')).toEqual({ aile, agirlik: ag });
      }
    }
  });

  test('her tema × her yazı rolü Android’de iOS ailesine geri çözülür', () => {
    let n = 0;
    for (const t of T) {
      for (const [rol, o] of Object.entries(YAZI_ROLLERI)) {
        const aile = YAZI_PRESETLERI[t][o.aile];
        expect([t, rol, aileCoz(aileStili(aile, o.agirlik, 'android'), 'android')?.aile]).toEqual([t, rol, aile]);
        n++;
      }
    }
    expect(n).toBe(9 * 16);
  });
});
