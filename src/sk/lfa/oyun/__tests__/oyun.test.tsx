/**
 * X114-D4-1 · SK LFA oyun ekranı çekirdeği (iOS `LFAPlayView` eşi).
 * Faz · dokunma sınıflaması · kombo bloğu + kademe · aksiyon rayı · SK alt payı (X97 #1 eşi) · sıcak yol.
 */
import React from 'react';
import { readFileSync } from 'fs';
import { join } from 'path';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { lfaFazi } from '../faz';
import { AZAMI_PARMAK, KAYDIRMA_ESIGI, ParmakIzci, dokunusTuru } from '../dokunma';
import { LfaOyunEkrani } from '../LfaOyunEkrani';
import { KABUK_DISI_ALT_PAY, kisaBedel } from '../AksiyonRayi';
import { RAKAM_PUNTO, RAKAM_YERI, rakamPuntosu } from '../KomboBlogu';
import { oyunT } from '../dil';
// Blok 563: ekranın lento şeridi mod kartını (gezinme kancası) taşır; testte gezinme kabı yok.
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), dispatch: jest.fn() }),
  useIsFocused: () => true,
}));


const kok = join(__dirname, '..', '..', '..', '..', '..');
const oku = (y: string) => readFileSync(join(kok, y), 'utf8');

const gonder = {
  sendNormal: jest.fn(),
  sendDash: jest.fn(),
  sendUltimate: jest.fn(),
  sendOnegetsu: jest.fn(),
  sendOmegatsu: jest.fn(),
};
const ilk = useLFAStore.getState();

beforeEach(() => {
  Object.values(gonder).forEach(f => f.mockClear());
  act(() => {
    useLFAStore.setState({ ...ilk, ...gonder, rawCombo: '0', canUltimate: false, canOmegatsu: false, isOmegatsuActive: false });
  });
});

const acik: ReactTestRenderer.ReactTestRenderer[] = [];
const ciz = (altPay?: number) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<LfaOyunEkrani altPay={altPay} />); });
  acik.push(r);
  return r;
};
// APS göstergesinin 5 Hz okuması ekranla yaşar: her test kendi ekranını söker.
afterEach(() => acik.splice(0).forEach(r => act(() => r.unmount())));
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type !== 'string')[0] ?? r.root.findAll(n => n.props.testID === id)[0];
const metin = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => typeof n.props.children === 'string').map(n => n.props.children as string);
const dokun = (n: ReactTestRenderer.ReactTestInstance) => act(() => n.props.onPress());
/** Hapın Pressable'ı (dış `Hap` bileşeni değil): `disabled` ve `accessibilityState` onda. */
const hap = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && n.props.accessibilityState !== undefined)[0];

describe('faz (iOS lfaPhase önceliği)', () => {
  it.each([
    [{ isOmegatsuActive: true, canOmegatsu: false, canUltimate: true, kombo: 5 }, 'omegatsu'],
    [{ isOmegatsuActive: false, canOmegatsu: true, canUltimate: true, kombo: 5 }, 'omegatsu'],
    [{ isOmegatsuActive: false, canOmegatsu: false, canUltimate: true, kombo: 5 }, 'ultimate'],
    [{ isOmegatsuActive: false, canOmegatsu: false, canUltimate: false, kombo: 5 }, 'active'],
    [{ isOmegatsuActive: false, canOmegatsu: false, canUltimate: false, kombo: 0 }, 'idle'],
  ] as const)('%p → %s', (g, beklenen) => expect(lfaFazi(g)).toBe(beklenen));
});

describe('dokunma sınıflaması (iOS MultiTouchTapView: 4 parmak, ≥ 30 = kaydırma)', () => {
  it('eşik 30', () => {
    expect(KAYDIRMA_ESIGI).toBe(30);
    expect(dokunusTuru(0, 29.9)).toBe('dokunus');
    expect(dokunusTuru(18, 24)).toBe('kaydirma');
  });
  it('en çok 4 parmak; bilinmeyen parmak sonuç vermez', () => {
    const z = new ParmakIzci();
    for (let i = 0; i < AZAMI_PARMAK; i++) expect(z.basla(String(i), 0, 0)).toBe(true);
    expect(z.basla('5', 0, 0)).toBe(false);
    expect(z.bitir('5', 0, 0)).toBeNull();
    expect(z.bitir('0', 40, 0)).toBe('kaydirma');
    expect(z.bitir('1', 2, 2)).toBe('dokunus');
    expect(z.sayi).toBe(2);
  });
});

describe('kombo bloğu', () => {
  it('Sıfır Yasası: 0 boş ama yer ayrılmış; boşta «◇ BEGIN THE WORK ◇» kutunun ORTASINDA, basamak yok', () => {
    const r = ciz();
    expect(bul(r, 'lfa-oyun-kombo-rakam').props.children).toBe('');
    expect(RAKAM_YERI).toBe(86);
    // iOS X60-E C15: boştaki etiket sayı kutusunun içinde (hale + halkaların merkezi), basamak rozeti yok.
    const bosta = r.root.findAll(n => n.props.testID === 'lfa-oyun-bosta' && typeof n.type === 'string');
    expect(bosta).toHaveLength(1);
    expect(metin(r)).toContain(oyunT('lfa.tier.idle'));
    expect(r.root.findAll(n => n.props.testID === 'lfa-oyun-kademe-basamak')).toHaveLength(0);
  });
  it('oyunda kademe satırı sayı kutusunun 6 pt ALTINA bindirilir (yerleşime girmez, hero zıplamaz)', () => {
    const r = ciz();
    act(() => useLFAStore.setState({ rawCombo: '3' }));
    let ust = r.root.findAll(n => n.props.testID === 'lfa-oyun-kademe' && typeof n.type === 'string')[0].parent!;
    while (!(typeof ust.type === 'string' && ust.props.style?.position)) ust = ust.parent!;
    expect(ust.props.style).toEqual(expect.objectContaining({ position: 'absolute', top: RAKAM_YERI + 6 }));
    expect(r.root.findAll(n => n.props.testID === 'lfa-oyun-bosta')).toHaveLength(0);
  });
  it('kombo sunucu/iyimser değerden; kademe iOS ComboTier merdiveni', () => {
    const r = ciz();
    act(() => useLFAStore.setState({ rawCombo: '12' }));
    expect(bul(r, 'lfa-oyun-kombo-rakam').props.children).toBe('12');
    expect(metin(r)).toEqual(expect.arrayContaining(['◇  COMBO  ◇', '2/10']));
    act(() => useLFAStore.setState({ rawCombo: '1500' }));
    expect(metin(r)).toEqual(expect.arrayContaining(['◇  MASSIVE  ◇', '4/10']));
  });
});

describe('rakam puntosu (sıcak yol: ölçüm yok)', () => {
  it('6 basamağa dek 80; üstünde basamak sayısıyla küçülür, 1B+ sığar', () => {
    expect(rakamPuntosu(0)).toBe(RAKAM_PUNTO);
    expect(rakamPuntosu(999_999)).toBe(80);
    expect(rakamPuntosu(10_000_000)).toBeLessThan(80);
    const en = String(9_999_999_999).length;
    expect(rakamPuntosu(9_999_999_999) * 0.6 * en).toBeLessThanOrEqual(360);
  });
  it('adjustsFontSizeToFit kullanılmaz (D4-0: janky %78–82 → %14–19)', () => {
    expect(oku('src/sk/lfa/oyun/KomboBlogu.tsx')).not.toMatch(/adjustsFontSizeToFit\s*[\n/>]/);
  });
});

describe('aksiyon rayı', () => {
  it('ULTI yalnız canUltimate penceresinde açık', () => {
    const r = ciz();
    expect(hap(r, 'lfa-oyun-ulti').props.disabled).toBe(true);
    act(() => useLFAStore.setState({ canUltimate: true }));
    expect(hap(r, 'lfa-oyun-ulti').props.disabled).toBe(false);
    dokun(hap(r, 'lfa-oyun-ulti'));
    expect(gonder.sendUltimate).toHaveBeenCalledTimes(1);
  });
  it('TAP Normal gönderir', () => {
    const r = ciz();
    dokun(hap(r, 'lfa-oyun-tap'));
    expect(gonder.sendNormal).toHaveBeenCalledTimes(1);
  });
  it('sağ hap: canOmegatsu → OMEG/Omegatsu, değilse ONE/Onegetsu; faz sürerken kapalı', () => {
    const r = ciz();
    expect(metin(r)).toContain('ONE');
    expect(metin(r)).toContain(kisaBedel(1_000_000));
    dokun(hap(r, 'lfa-oyun-sag'));
    expect(gonder.sendOnegetsu).toHaveBeenCalledTimes(1);
    act(() => useLFAStore.setState({ canOmegatsu: true }));
    expect(metin(r)).toContain('OMEG');
    expect(metin(r)).toContain('BOSS · 3.7s');
    dokun(hap(r, 'lfa-oyun-sag'));
    expect(gonder.sendOmegatsu).toHaveBeenCalledTimes(1);
    act(() => useLFAStore.setState({ isOmegatsuActive: true }));
    expect(hap(r, 'lfa-oyun-sag').props.disabled).toBe(true);
  });
  it('Onegetsu bedeli iOS kisaBedel gibi yukarı yuvarlanır (1M P1X → $10K)', () => {
    expect(kisaBedel(1_000_000)).toBe('$10K');
    // Bedel küçük görünmez: $9.999,50 aşağı değil YUKARI kısalır.
    expect(kisaBedel(999_950)).toBe('$10K');
  });
});

describe('SK alt payı (X97 #1 eşi: iOS ortuPayi)', () => {
  const pay = (r: ReactTestRenderer.ReactTestRenderer) => {
    const ray = r.root.findAll(n => n.props.testID === 'lfa-oyun-ray' && n.props.style)[0];
    return Object.assign({}, ...[ray.props.style].flat(3).filter(Boolean)).paddingBottom;
  };
  it('kabukta altPay, kabuk dışında 40', () => {
    expect(pay(ciz(123))).toBe(123);
    expect(pay(ciz())).toBe(KABUK_DISI_ALT_PAY);
    expect(KABUK_DISI_ALT_PAY).toBe(40);
  });
  it('SkKabuk altPay formülü = iOS ortuPayi (yükseklik + max(alt güvenli − 12, 8) + üst pay)', () => {
    // Blok 567: formül tek kaynakta (`kapsulOrtuPayi`); kabuk onu okur.
    expect(oku('src/sk/kabuk/SkAltNavigator.tsx')).toMatch(
      /kapsulOrtuPayi = \(altGuvenliAlan: number\) =>\s*Math\.max\(altGuvenliAlan \+ KAPSUL\.insetAlt, KAPSUL\.insetUst\) \+ KAPSUL\.yukseklik \+ KAPSUL\.insetUst/,
    );
    expect(oku('src/sk/kabuk/SkKabuk.tsx')).toMatch(/altPay = useKapsulOrtuPayi\(\)/);
  });
});

describe('dokunma yüzeyi', () => {
  const olay = (id: number, x: number, y: number) => ({ nativeEvent: { changedTouches: [{ identifier: id, pageX: x, pageY: y }] } });
  it('kısa dokunuş Normal, ≥ 30 dp kaydırma Dash', () => {
    const r = ciz();
    const y = r.root.findAll(n => n.props.testID === 'lfa-oyun-yuzey' && n.props.onTouchStart)[0];
    act(() => { y.props.onTouchStart(olay(1, 100, 100)); y.props.onTouchEnd(olay(1, 104, 103)); });
    expect(gonder.sendNormal).toHaveBeenCalledTimes(1);
    act(() => { y.props.onTouchStart(olay(2, 100, 100)); y.props.onTouchEnd(olay(2, 100, 140)); });
    expect(gonder.sendDash).toHaveBeenCalledTimes(1);
  });
});

describe('sıcak yol ve sınırlar', () => {
  it('ekran kökü store\'a abone değil (dokunuşta kök yeniden çizilmez)', () => {
    expect(oku('src/sk/lfa/oyun/LfaOyunEkrani.tsx')).not.toMatch(/useLFAStore/);
  });
  it('rota bağlı değil, Classic/Mini/Laser dokunulmadı (D4-7 en son)', () => {
    expect(oku('src/sk/kabuk/yol.ts')).toMatch(/lfaPlay:\s*\{ rota: 'LFAMiniScreen' \}/);
    expect(oku('src/sk/kabuk/SkDunyaKoku.tsx')).toMatch(/pilDegeri === 'dojo'\) return <ClassicKok altPay=\{altPay\}><LFAScreen \/><\/ClassicKok>/);
  });
});
