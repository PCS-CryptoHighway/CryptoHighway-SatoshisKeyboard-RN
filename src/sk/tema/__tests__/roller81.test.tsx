/**
 * 81 ROL × TEMA ÇİFTİ — M0 `domtest/roles-audit.js`in RN karşılığı (A-7).
 *
 * roles-audit: dokuz tema × dokuz rol; her çiftte CH grameri ile SK grameri
 * aynı imzayı mı taşıyor (aile · ağırlık · punto · aralık · kasa · renk; kartta
 * köşe · iç boşluk · çizgi). Burada aynı soru RN'de, iki kez sorulur:
 *   · "SK grameri"  — hazır rol stili: `useTema().rol.*`
 *   · "CH grameri"  — ilkellerden kurulan stil: `temaStili(t => t.yazi + t.renk + t.olcu)`
 * İkisi de RENDER edilir, düzleştirilmiş stilden imza çıkarılır ve iOS'tan
 * ÜRETİLMİŞ `sozlesme/ios-tema.json`dan hesaplanan beklenen imzayla
 * karşılaştırılır. Beklenen taraf RN kodunu hiç çağırmaz; rol → renk eşlemesi
 * aşağıda plan §0.3'ten bağımsız yazıldı.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import ios from '../sozlesme/ios-tema.json';
import { aileCoz } from '../platform';
import { SkTemaKapsami, temaStili, useTema, BILESEN_ROLLERI, type SkTemaAdi, type BilesenRolu } from '..';

type HA = { hex: string; alfa: number };
type IosTema = typeof ios;
const TEMALAR = ios.temalar as SkTemaAdi[];
const ROLLER = Object.keys(BILESEN_ROLLERI) as BilesenRolu[];

// ── Beklenen: yalnız iOS JSON + plan §0.3 ────────────────────────────────

/** §0.3 rol kuralları → iOS yazı rolü + (varsa) renk rolü. M0 COLORFREE rollerin rengi imzaya girmez. */
const PLAN: Record<BilesenRolu, { yazi?: keyof IosTema['yaziRolleri']; renk?: keyof IosTema['renk']['default'] }> = {
  etiket: { yazi: 'etiket', renk: 'rdlSoluk' }, // "Etiket … soluk"
  buyukDeger: { yazi: 'buyukDeger' },
  bilgi: { yazi: 'bilgi' }, // renk: vurgu %40 · çerçeve soluk %40 (aşağıda)
  rozet: { yazi: 'rozet' },
  dugme: { yazi: 'dugme' },
  tus: { yazi: 'tus' },
  satir: { yazi: 'satirMetni', renk: 'rdlMetin' }, // M0 row: metin rengi imzada
  kartBasligi: { yazi: 'kartBasligi' },
  kart: {},
};

const ha = (x: HA) => (x.alfa >= 1 ? x.hex : `${x.hex} α${x.alfa}`);
const yaziImzasi = (aile: string, agirlik: number, punto: number, aralik: number, buyuk: boolean) =>
  `${aile} · ${agirlik} · ${punto} · ${Math.round(aralik * 100) / 100}pt · ${buyuk ? 'UP' : '-'}`;

const beklenen = (tema: SkTemaAdi, rol: BilesenRolu): string => {
  const p = PLAN[rol];
  const o = ios.olcu[tema as keyof IosTema['olcu']];
  const renk = ios.renk[tema as keyof IosTema['renk']];
  if (rol === 'kart') {
    return `köşe ${o.kartKosesi} · iç ${o.kartIcBosluk} · çizgi ${ha(renk.rdlCizgi)} · zemin ${ha(renk.rdlKart)}`;
  }
  const y = ios.yaziRolleri[p.yazi!];
  const preset = ios.yazi[tema as keyof IosTema['yazi']];
  const aile = ios.aileAdlari[preset[y.aile as 'govde' | 'baslik' | 'etiket'] as keyof IosTema['aileAdlari']];
  let s = yaziImzasi(aile, y.agirlik, y.punto, y.aralik, y.buyukHarf);
  if (p.renk) s += ` · ${ha(renk[p.renk])}`;
  if (rol === 'bilgi') {
    const palet = ios.palet[tema as keyof IosTema['palet']];
    s += ` · ${ha({ hex: palet.vurgu, alfa: ios.alfa.bilgi })} · daire ${o.bilgiCapi} · çerçeve ${ha({ hex: palet.soluk, alfa: ios.alfa.bilgiCerceve })}`;
  }
  if (rol === 'rozet') s += ` · yükseklik ${o.rozetYuksekligi}`;
  if (rol === 'dugme') s += ` · köşe ${o.dugmeKosesi}`;
  if (rol === 'tus') s += ` · köşe ${o.tusKosesi}`;
  return s;
};

// ── Gerçek: render edilmiş RN stili ──────────────────────────────────────

const renkOku = (s: unknown): string => {
  if (typeof s !== 'string') return `?${String(s)}`;
  const hex = s.match(/^#([0-9A-Fa-f]{6})$/);
  if (hex) return hex[1].toUpperCase();
  const rgba = s.match(/^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/);
  if (rgba) {
    const h = rgba.slice(1, 4).map(v => Number(v).toString(16).toUpperCase().padStart(2, '0')).join('');
    return ha({ hex: h, alfa: Number(rgba[4]) });
  }
  return `?${s}`;
};

const olc = (r: ReactTestRenderer, id: string) => StyleSheet.flatten(r.root.findByProps({ testID: id }).props.style) ?? {};

const metinImzasi = (st: Record<string, any>) => {
  const a = aileCoz(st);
  const aile = a ? ios.aileAdlari[a.aile] : `?${st.fontFamily}`;
  return yaziImzasi(aile, a?.agirlik ?? -1, st.fontSize, st.letterSpacing ?? 0, st.textTransform === 'uppercase');
};

const gercek = (r: ReactTestRenderer, rol: BilesenRolu): string => {
  if (rol === 'kart') {
    const k = olc(r, 'kart');
    const kenar = k.borderWidth === 1 ? '' : ` · kenar ${k.borderWidth}`;
    return `köşe ${k.borderRadius} · iç ${k.padding} · çizgi ${renkOku(k.borderColor)} · zemin ${renkOku(k.backgroundColor)}${kenar}`;
  }
  const st = olc(r, rol);
  let s = metinImzasi(st);
  if (PLAN[rol].renk) s += ` · ${renkOku(st.color)}`;
  if (rol === 'bilgi') {
    const d = olc(r, 'bilgiDaire');
    s += ` · ${renkOku(st.color)} · daire ${d.width}${d.height === d.width && d.borderRadius === d.width / 2 ? '' : '!'} · çerçeve ${renkOku(d.borderColor)}`;
  }
  if (rol === 'rozet') s += ` · yükseklik ${olc(r, 'rozetKutu').height}`;
  if (rol === 'dugme') s += ` · köşe ${olc(r, 'dugmeKutu').borderRadius}`;
  if (rol === 'tus') s += ` · köşe ${olc(r, 'tusKutu').borderRadius}`;
  return s;
};

/** SK grameri: hazır rol stilleri. */
const SkGrameri = () => {
  const t = useTema();
  return (
    <View>
      <Text testID="etiket" style={t.rol.etiket}>A</Text>
      <Text testID="buyukDeger" style={t.rol.buyukDeger}>1</Text>
      <View testID="bilgiDaire" style={t.rol.bilgiDaire}><Text testID="bilgi" style={t.rol.bilgiGlif}>i</Text></View>
      <View testID="rozetKutu" style={t.rol.rozetKutu}><Text testID="rozet" style={t.rol.rozet}>A</Text></View>
      <View testID="dugmeKutu" style={t.rol.dugmeKutu}><Text testID="dugme" style={t.rol.dugme}>A</Text></View>
      <View testID="tusKutu" style={t.rol.tusKutu}><Text testID="tus" style={t.rol.tus}>A</Text></View>
      <Text testID="satir" style={t.rol.satir}>a</Text>
      <Text testID="kartBasligi" style={t.rol.kartBasligi}>A</Text>
      <View testID="kart" style={t.rol.kart} />
    </View>
  );
};

/** CH grameri: aynı roller ilkellerden (yazı + renk + ölçü), `temaStili` üreticisiyle. */
const useChStil = temaStili(t => ({
  etiket: { ...t.yazi.etiket, color: t.renk.soluk },
  buyukDeger: { ...t.yazi.buyukDeger, color: t.renk.metin },
  bilgi: { ...t.yazi.bilgi, color: t.renk.bilgi },
  bilgiDaire: { width: t.olcu.bilgiCapi, height: t.olcu.bilgiCapi, borderRadius: t.olcu.bilgiCapi / 2, borderWidth: 1, borderColor: t.renk.bilgiCerceve },
  rozet: { ...t.yazi.rozet },
  rozetKutu: { height: t.olcu.rozetYuksekligi },
  dugme: { ...t.yazi.dugme, color: t.renk.vurguUstu },
  dugmeKutu: { borderRadius: t.olcu.dugmeKosesi, backgroundColor: t.renk.vurgu },
  tus: { ...t.yazi.tus },
  tusKutu: { borderRadius: t.olcu.tusKosesi },
  satir: { ...t.yazi.satirMetni, color: t.renk.metin },
  kartBasligi: { ...t.yazi.kartBasligi },
  kart: { backgroundColor: t.renk.kart, borderColor: t.renk.cizgi, borderWidth: 1, borderRadius: t.olcu.kartKosesi, padding: t.olcu.kartIcBosluk },
}));
const ChGrameri = () => {
  const s = useChStil();
  return (
    <View>
      <Text testID="etiket" style={s.etiket}>A</Text>
      <Text testID="buyukDeger" style={s.buyukDeger}>1</Text>
      <View testID="bilgiDaire" style={s.bilgiDaire}><Text testID="bilgi" style={s.bilgi}>i</Text></View>
      <View testID="rozetKutu" style={s.rozetKutu}><Text testID="rozet" style={s.rozet}>A</Text></View>
      <View testID="dugmeKutu" style={s.dugmeKutu}><Text testID="dugme" style={s.dugme}>A</Text></View>
      <View testID="tusKutu" style={s.tusKutu}><Text testID="tus" style={s.tus}>A</Text></View>
      <Text testID="satir" style={s.satir}>a</Text>
      <Text testID="kartBasligi" style={s.kartBasligi}>A</Text>
      <View testID="kart" style={s.kart} />
    </View>
  );
};

const ciz = (tema: SkTemaAdi, Bilesen: React.ComponentType) => {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(
      <SkTemaKapsami tema={tema}>
        <Bilesen />
      </SkTemaKapsami>,
    );
  });
  return r;
};

const cizimler = new Map<SkTemaAdi, { sk: ReactTestRenderer; ch: ReactTestRenderer }>();
beforeAll(() => {
  for (const t of TEMALAR) cizimler.set(t, { sk: ciz(t, SkGrameri), ch: ciz(t, ChGrameri) });
});

const CIFTLER = TEMALAR.flatMap(t => ROLLER.map(r => [t, r] as const));

test('çift sayısı: 9 tema × 9 rol = 81 (roles-audit.js ile aynı ızgara)', () => {
  expect(TEMALAR).toHaveLength(9);
  expect(ROLLER).toHaveLength(9);
  expect(ROLLER.map(r => BILESEN_ROLLERI[r].m0)).toEqual(['label', 'big', 'info', 'badge', 'button', 'key', 'row', 'title', 'card']);
  expect(CIFTLER).toHaveLength(81);
});

describe.each(CIFTLER)('%s × %s', (tema, rol) => {
  test('SK grameri = CH grameri = iOS', () => {
    const c = cizimler.get(tema)!;
    const b = beklenen(tema, rol);
    expect({ sk: gercek(c.sk, rol), ch: gercek(c.ch, rol) }).toEqual({ sk: b, ch: b });
  });
});
