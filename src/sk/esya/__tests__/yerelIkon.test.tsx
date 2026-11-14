/// <reference types="node" />
/**
 * X204 · eşya görseli iOS `ItemIcon` aynası (yerel SVG → sunucu görseli → dürüst yerel varsayılan).
 *
 *   Y1 ayna: eşleme iOS `ItemIcon.localAsset`taki satırlarla aynı ad; her SVG iOS asset'iyle BAYT AYNI (kardeş IOS yoksa ⚪)
 *   Y2 sıra: bilinen kod + flaticon adresi → yerel SVG (uzak görsel ÇİZİLMEZ) · bilinmeyen + adres → uzak görsel ·
 *      adres yok → `item-default` (ya da çağıranın varsayılanı)
 *   Y3 ItemCard: altı eşya yerel SVG; bilinmeyen boş adres → item-default (bugün boş Image çiziyordu)
 *   Y4 EsyaIkonu (salon + kanıt): itemCode verilince yerel SVG; verilmezse bugünkü davranış aynen (silüet / kutu glifi / uzak)
 *   Y5 kaynak: ürün kodunda (testler hariç) flaticon / placehold / via.placeholder ADRESİ 0; LFA vektöründe 0
 */
import * as fs from 'fs';
import * as path from 'path';
import React from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

jest.mock('../../../providers/ThemeProvider/ThemeProvider', () => ({
  useTheme: () => ({ theme: { colors: { onBackground: '#fff', text: { muted2: '#999' } } } }),
}));

import { kardes, olcumlu } from '../../../../tools/jest/kardesDepo';
import { ItemCard } from '../../../components/Sheet/ItemCard';
import { EsyaIkonu as SalonEsyaIkonu } from '../../ekranlar/salon/bilesenler/EsyaIkonu';
import { EsyaIkonu as KanitEsyaIkonu } from '../../ekranlar/defterler/kanit/TierCercevesi';
import { EsyaGorseli, YEREL_ESYA_IKONLARI, yerelEsyaIkonu } from '../yerelIkon';

const ALTI = ['APS_MASTER', 'OMEGATSU_MASTER', 'FIRE_MASTER', 'ULTIMATE_MASTER', 'REFINEMENT_BOOST_SCROLL', 'REFINEMENT_COPY_SCROLL'];
const FLATICON = 'https://cdn-icons-png.flaticon.com/512/10433/10433055.png';
const KOK = path.join(__dirname, '../../../..');
const iosDepo = kardes('IOS');
const ITEM_ICON = 'CryptoHighway/Components/Common/ItemIcon.swift';
const iosAsset = (ad: string) => `CryptoHighway/Assets.xcassets/Images/items/${ad}.imageset/${ad}.svg`;

const agaclar: ReactTestRenderer[] = [];
afterEach(() => act(() => agaclar.splice(0).forEach((a) => a.unmount())));
type Cizim = { uriler: string[]; testIdler: string[]; var: (id: string) => boolean };
function render(el: React.ReactElement): Cizim {
  let a!: ReactTestRenderer;
  act(() => {
    a = create(el);
  });
  agaclar.push(a);
  const hepsi = a.root.findAll((n: ReactTestInstance) => typeof n.type === 'string' || typeof n.type === 'function');
  const uriler = [...new Set(hepsi.map((n) => (n.props as { source?: { uri?: string } }).source?.uri).filter((u): u is string => typeof u === 'string'))];
  const testIdler = [...new Set(hepsi.map((n) => (n.props as { testID?: string }).testID).filter((t): t is string => typeof t === 'string'))];
  return { uriler, testIdler, var: (id) => testIdler.includes(id) };
}
const uriler = (r: Cizim) => r.uriler;

describe('X204 · eşya görseli iOS ItemIcon aynası', () => {
  olcumlu(iosDepo)('Y1 eşleme iOS localAsset ile aynı; SVG baytları iOS asset\'iyle aynı', () => {
    const swift = fs.readFileSync(iosDepo.dosya(ITEM_ICON)!, 'utf8');
    const ios = new Map([...swift.matchAll(/case "([A-Z_0-9]+)": return "(item-[a-z-]+)"/g)].map((m) => [m[1], m[2]]));
    expect(Object.keys(YEREL_ESYA_IKONLARI).sort()).toEqual([...ALTI].sort());
    for (const [kod, [ad]] of Object.entries(YEREL_ESYA_IKONLARI)) {
      expect([kod, ad]).toEqual([kod, ios.get(kod)]);
      const yerel = fs.readFileSync(path.join(KOK, 'src/assets/esyalar', `${ad}.svg`));
      expect([ad, yerel.equals(fs.readFileSync(iosDepo.dosya(iosAsset(ad))!))]).toEqual([ad, true]);
    }
    expect(swift).toContain('Image("item-default")');
    expect(fs.readFileSync(path.join(KOK, 'src/assets/esyalar/item-default.svg')).equals(fs.readFileSync(iosDepo.dosya(iosAsset('item-default'))!))).toBe(true);
  });

  it('Y2 sıra: bilinen kod yerel SVG (uzak görsel çizilmez) · bilinmeyen + adres uzak · adres yok item-default', () => {
    for (const kod of ALTI) {
      const r = render(<EsyaGorseli itemCode={kod} imageUrl={FLATICON} boy={30} />);
      expect(r.var(`esya-yerel-${yerelEsyaIkonu(kod)![0]}`)).toBe(true);
      expect(uriler(r)).toEqual([]);
    }
    const uzak = render(<EsyaGorseli itemCode="ITM_777" imageUrl="https://firebasestorage.googleapis.com/x.png" boy={30} />);
    expect(uriler(uzak)).toEqual(['https://firebasestorage.googleapis.com/x.png']);
    expect(render(<EsyaGorseli itemCode="ITM_777" imageUrl="" boy={30} />).var('esya-yerel-item-default')).toBe(true);
    expect(render(<EsyaGorseli itemCode={null} imageUrl={null} boy={30} />).var('esya-yerel-item-default')).toBe(true);
    expect(yerelEsyaIkonu(undefined)).toBeNull();
    expect(yerelEsyaIkonu('')).toBeNull();
  });

  it('Y3 ItemCard: altı eşya yerel SVG; bilinmeyen boş adres item-default', () => {
    const esya = (itemCode: string | undefined, imageUrl: string) =>
      ({ id: '1', itemId: 'i', itemCode, quantity: 1, availableQuantity: 1, name: 'X', description: 'd', imageUrl, createdAt: '' }) as never;
    for (const kod of ALTI) {
      const r = render(<ItemCard item={esya(kod, FLATICON)} />);
      expect(r.var(`esya-yerel-${yerelEsyaIkonu(kod)![0]}`)).toBe(true);
      expect(uriler(r)).toEqual([]);
    }
    const bos = render(<ItemCard item={esya('ITM_001', '')} />);
    expect(bos.var('esya-yerel-item-default')).toBe(true);
    expect(uriler(bos)).toEqual([]);
  });

  it('Y4 EsyaIkonu: itemCode verilince yerel SVG; verilmezse bugünkü davranış aynen', () => {
    for (const Ikon of [SalonEsyaIkonu, KanitEsyaIkonu]) {
      const y = render(<Ikon itemCode="FIRE_MASTER" imageUrl={FLATICON} boy={34} />);
      expect(y.var('esya-yerel-item-fire')).toBe(true);
      expect(uriler(y)).toEqual([]);
      expect(uriler(render(<Ikon imageUrl={FLATICON} boy={34} />))).toEqual([FLATICON]); // kodsuz çağıran: değişmedi
      expect(render(<Ikon itemCode="BUSHIDO_KATANA" imageUrl={null} boy={34} />).testIdler.some((t) => t.startsWith('esya-yerel-'))).toBe(false);
    }
  });

  it('Y5 ürün kodunda ve LFA vektöründe üçüncü taraf / yer tutucu görsel adresi 0', () => {
    const desen = /https?:\/\/(?:cdn-icons-png\.flaticon\.com|(?:www\.)?flaticon\.com|placehold\.co|via\.placeholder\.com)\//i;
    const gez = (d: string): string[] =>
      fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === '__tests__' ? [] : gez(path.join(d, e.name))) : [path.join(d, e.name)]));
    const isabet = gez(path.join(KOK, 'src'))
      .filter((f) => /\.(tsx?|json|js)$/.test(f))
      .filter((f) => desen.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(KOK, f));
    expect(isabet).toEqual([]);
    expect(desen.test(fs.readFileSync(path.join(KOK, 'src/sk/lfa/__tests__/__vektor__/sunucu-katalog.json'), 'utf8'))).toBe(false);
  });
});
