/**
 * X114-D4-3 · LFA koçu ve okunurluk halesi (iOS `LFAPlayView` Mind Coach · X97 #13 · X107).
 * iOS baytları ve sabitleri · motor (bekleme, zar, sensei, eşik kuyruğu, 28. dokunuş, karşılama,
 * kombo kaybı, pencereler) · sensei satırları · koç payı · hale · ekran bağlantısı · sıcak yol.
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { kosullu, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as H from '../koc/havuz';
import { KocMotoru, type KocOrtami } from '../koc/motor';
import { senseiSatirlari } from '../koc/sensei';
import { KOC_KUTU_BOYU, KOC_TABAN_PAY, kocUstPay } from '../koc/kocPayi';
import { HALE_DIKEY_OLCEK, HALE_MERKEZ_OPAKLIK, KOC_HALE_YARICAP, KOMBO_HALE_YARICAP } from '../koc/OkunurlukHalesi';
import { LfaOyunEkrani } from '../LfaOyunEkrani';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
// Blok 563: ekranın lento şeridi mod kartını (gezinme kancası) taşır; testte gezinme kabı yok.
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), dispatch: jest.fn() }),
  useIsFocused: () => true,
}));


const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = () =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/View/Main/Game/LFAPlayView.swift`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).stdout;

// ── iOS kaynağı ─────────────────────────────────────────────────────────────

kosullu(iosVar, 'IOS')('havuzlar iOS baytıyla birebir, sabitler iOS kaynağında', () => {
  const swift = iosOku();
  const havuz = (ad: string) => {
    const m = swift.match(new RegExp(`private let ${ad}: \\[String\\] = \\[([\\s\\S]*?)\\n\\s*\\]`));
    expect(m).not.toBeNull();
    return [...m![1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(x => x[1]);
  };
  expect(havuz('coachIdlePrompts')).toEqual([...H.KOC_BOSTA]);
  expect(havuz('coachActivePrompts')).toEqual([...H.KOC_AKTIF]);
  expect(havuz('coachHardPrompts')).toEqual([...H.KOC_SERT]);
  expect(havuz('coachUltimatePrompts')).toEqual([...H.KOC_ULTI]);
  expect(havuz('coachOmegatsuPrompts')).toEqual([...H.KOC_OMEG]);
  expect(havuz('coachOmegatsuConsumedPrompts')).toEqual([...H.KOC_OMEG_KAPANDI]);
  // Zamanlama ve oranlar
  expect(swift).toMatch(/timeIntervalSince\(coachLastShown\) >= 4\.5/);
  expect(swift).toMatch(/Double\.random\(in: 0\.\.\.1\) < 0\.18/);
  expect(swift).toMatch(/Double\.random\(in: 0\.\.\.1\) < 0\.14/);
  expect(swift).toMatch(/coachTapCounter % 28 == 0 && lfaStore\.rawCombo != "0"/);
  expect(swift).toMatch(/now\(\) \+ 1\.0\) \{\s*showCoachPrompt\("ask\. how\?", intensity: \.medium, holdSec: 3\.0\)/);
  expect(swift).toMatch(/showCoachPrompt\("again\. how\?", intensity: \.soft, holdSec: 3\.0\)/);
  expect(swift).toMatch(/holdSec: Double = 2\.6/);
  expect(swift).toMatch(/now\(\) \+ 0\.5\) \{\s*showCoachPrompt\(bekleyen/);
  expect(swift).toMatch(/ultimateHintCount >= 3/);
  // X107 koç payı + X97 #13 hale
  expect(swift).toMatch(/let taban = normalizeHeight\(20\)/);
  expect(swift).toMatch(/koni \+ normalizeHeight\(4\) - ust/);
  expect(swift).toMatch(/coachKutuBoyu: CGFloat \{ normalizeHeight\(28\) \}/);
  expect(swift).toMatch(/okunurlukHalesi\(yaricap: 130\)/);
  expect(swift).toMatch(/okunurlukHalesi\(yaricap: 90\)/);
  expect(swift).toMatch(/\.scaleEffect\(x: 1, y: 0\.32\)/);
  expect(swift).toMatch(/rdlDerinlik\.opacity\(0\.85\)/);
});

test('iOS koc_dili yasası: «RULE 1:» öneki ve «LISTEN TO ME.» havuzda yok', () => {
  const hepsi = [...H.KOC_BOSTA, ...H.KOC_AKTIF, ...H.KOC_SERT, ...H.KOC_ULTI, ...H.KOC_OMEG, ...H.KOC_OMEG_KAPANDI];
  expect(hepsi.filter(s => /^RULE \d/i.test(s) || /LISTEN TO ME/i.test(s))).toEqual([]);
});

// ── Motor ───────────────────────────────────────────────────────────────────

const sahteOrtam = () => {
  let saat = 0;
  let zarlar: number[] = [];
  const isler: { ne: number; is: () => void; id: number }[] = [];
  let sira = 0;
  const o: KocOrtami = {
    simdi: () => saat,
    zar: () => (zarlar.length ? zarlar.shift()! : 0.5),
    zamanla: (is, ms) => {
      const id = ++sira;
      isler.push({ ne: saat + ms, is, id });
      return id;
    },
    iptal: t => {
      const i = isler.findIndex(x => x.id === t);
      if (i >= 0) isler.splice(i, 1);
    },
  };
  const ilerle = (ms: number) => {
    const hedef = saat + ms;
    for (;;) {
      isler.sort((a, b) => a.ne - b.ne || a.id - b.id);
      const s = isler[0];
      if (!s || s.ne > hedef) break;
      isler.shift();
      saat = s.ne;
      s.is();
    }
    saat = hedef;
  };
  return { o, ilerle, zar: (...z: number[]) => { zarlar = z; }, bekleyenIs: () => isler.length };
};

const kur = () => {
  const s = sahteOrtam();
  const m = new KocMotoru(s.o);
  return { ...s, m };
};
const BOS = { kombo: 0, sensei: null };
const AKTIF = { kombo: 12, sensei: null };
const SENSEI = { unvan: 'STILL HAND', doktrin: 'Stillness is speed. — The Reader', sonSeriGun: 0, oncekiZirve: 0 };

describe('motor', () => {
  it('karşılama: 1 sn sonra medium «ask. how?», 3 sn tutar', () => {
    const { m, ilerle } = kur();
    m.basla();
    ilerle(999);
    expect(m.oku().gorunur).toBe(false);
    ilerle(1);
    expect(m.oku()).toEqual({ metin: 'ask. how?', yogunluk: 'medium', gorunur: true });
    ilerle(2999);
    expect(m.oku().gorunur).toBe(true);
    ilerle(1);
    expect(m.oku().gorunur).toBe(false);
  });

  it('bekleme 4,5 sn: son gösterimden 4,49 sn sonra susar, 4,5 sn sonra konuşur', () => {
    const { m, ilerle, zar } = kur();
    m.goster('x', 'soft', 1);
    ilerle(4490);
    zar(0.5, 0);
    m.tik(BOS);
    expect(m.oku().metin).toBe('x');
    ilerle(10);
    zar(0.5, 0);
    m.tik(BOS);
    expect(m.oku()).toMatchObject({ metin: H.KOC_BOSTA[0], yogunluk: 'soft', gorunur: true });
  });

  it('%18 sert zar: hard doktrin, 2,8 sn', () => {
    const { m, ilerle, zar } = kur();
    zar(0.179, 0.99);
    m.tik(AKTIF);
    expect(m.oku()).toMatchObject({ metin: H.KOC_SERT[H.KOC_SERT.length - 1], yogunluk: 'hard', gorunur: true });
    ilerle(2799);
    expect(m.oku().gorunur).toBe(true);
    ilerle(1);
    expect(m.oku().gorunur).toBe(false);
  });

  it('zar 0,18 → sert değil; kombo > 0 medium aktif, kombo 0 soft boşta', () => {
    const a = kur();
    a.zar(0.18, 0);
    a.m.tik(AKTIF);
    expect(a.m.oku()).toMatchObject({ metin: H.KOC_AKTIF[0], yogunluk: 'medium' });
    const b = kur();
    b.zar(0.18, 0);
    b.m.tik(BOS);
    expect(b.m.oku()).toMatchObject({ metin: H.KOC_BOSTA[0], yogunluk: 'soft' });
  });

  it('sensei: kuşanılmış + kombo > 0 + zar < 0,14 → unvanlı hard satır 3,2 sn; kombo 0\'da sensei yok', () => {
    const { m, ilerle, zar } = kur();
    zar(0.5, 0.139, 0);
    m.tik({ kombo: 12, sensei: SENSEI });
    expect(m.oku()).toMatchObject({ metin: 'STILL HAND. The path is yours.', yogunluk: 'hard' });
    ilerle(3199);
    expect(m.oku().gorunur).toBe(true);
    ilerle(1);
    expect(m.oku().gorunur).toBe(false);
    const b = kur();
    b.zar(0.5, 0.14, 0);
    b.m.tik({ kombo: 12, sensei: SENSEI });
    expect(b.m.oku().yogunluk).toBe('medium');
    const c = kur();
    c.zar(0.5, 0);
    c.m.tik({ kombo: 0, sensei: SENSEI });
    expect(c.m.oku()).toMatchObject({ metin: H.KOC_BOSTA[0], yogunluk: 'soft' });
  });

  it('yuva doluyken tık hiçbir şey göstermez', () => {
    const { m, zar } = kur();
    m.goster('dolu', 'soft', 10);
    zar(0);
    m.tik(AKTIF);
    expect(m.oku().metin).toBe('dolu');
  });

  it('EŞİK KUYRUĞU: dolu yuvada eşik bekler (en yenisi kazanır), ortam düşer; bitince 0,5 sn sonra konuşur', () => {
    const { m, ilerle, zar } = kur();
    m.goster('ortam', 'soft', 2);
    zar(0);
    m.ultiDegisti(true, 3); // eşik 1
    zar(0);
    m.omegDegisti(false, true); // eşik 2 — en yeni
    m.goster('ikinci ortam', 'medium'); // düşer
    expect(m.oku().metin).toBe('ortam');
    ilerle(2000);
    expect(m.oku().gorunur).toBe(false);
    ilerle(499);
    expect(m.oku().gorunur).toBe(false);
    ilerle(1);
    expect(m.oku()).toEqual({ metin: H.KOC_OMEG[0], yogunluk: 'hard', gorunur: true });
    ilerle(3000);
    expect(m.oku().gorunur).toBe(false);
    ilerle(5000);
    expect(m.oku().gorunur).toBe(false); // ULTI kaybolmadı mı? en yenisi kazanır: iOS ile aynı
  });

  it('28. dokunuş: kombo > 0 iken aktif havuz; kombo 0 iken sessiz; ara dokunuşlar dinleyiciyi uyandırmaz', () => {
    const { m, zar } = kur();
    let cagri = 0;
    m.abone(() => { cagri++; });
    for (let i = 0; i < 27; i++) m.dokunus(5);
    expect(cagri).toBe(0);
    zar(0);
    m.dokunus(5);
    expect(m.oku()).toMatchObject({ metin: H.KOC_AKTIF[0], yogunluk: 'medium', gorunur: true });
    const b = kur();
    for (let i = 0; i < 28; i++) b.m.dokunus(0);
    expect(b.m.oku().gorunur).toBe(false);
  });

  it('kombo eridi: soft «again. how?» 3 sn (bekleme sürse bile)', () => {
    const { m, ilerle } = kur();
    m.goster('x', 'medium', 0.1);
    ilerle(200);
    m.tik(AKTIF); // bekleme sürüyor, ortam yok
    expect(m.oku().gorunur).toBe(false);
    m.tik(BOS);
    expect(m.oku()).toEqual({ metin: 'again. how?', yogunluk: 'soft', gorunur: true });
    ilerle(2999);
    expect(m.oku().gorunur).toBe(true);
    ilerle(1);
    expect(m.oku().gorunur).toBe(false);
  });

  it('ULTI: ilk 3 açılışta (kapsül dönemi) sessiz, sonra hard eşik 3 sn; kapanış sessiz', () => {
    const { m, zar } = kur();
    m.ultiDegisti(true, 2);
    expect(m.oku().gorunur).toBe(false);
    m.ultiDegisti(false, 3);
    expect(m.oku().gorunur).toBe(false);
    zar(0.99);
    m.ultiDegisti(true, 3);
    expect(m.oku()).toMatchObject({ metin: H.KOC_ULTI[H.KOC_ULTI.length - 1], yogunluk: 'hard' });
  });

  it('Omegatsu: açılış hard 3 sn; kapanış (önce açıksa) hard 3,4 sn; hiç açılmamışsa kapanış sessiz', () => {
    const { m, ilerle, zar } = kur();
    m.omegDegisti(false, false);
    expect(m.oku().gorunur).toBe(false);
    zar(0);
    m.omegDegisti(true, false);
    expect(m.oku()).toMatchObject({ metin: H.KOC_OMEG_KAPANDI[0], yogunluk: 'hard' });
    ilerle(3399);
    expect(m.oku().gorunur).toBe(true);
    ilerle(1);
    expect(m.oku().gorunur).toBe(false);
  });

  it('bitir yuva doluyken: yuva boşalır, abone kalır; yeniden başlayınca konuşur (effect yeniden koşusu)', () => {
    const { m, ilerle } = kur();
    let cagri = 0;
    m.abone(() => { cagri++; });
    m.goster('dolu', 'medium', 10);
    m.bitir();
    expect(m.oku().gorunur).toBe(false);
    const once = cagri;
    m.basla();
    ilerle(1000);
    expect(m.oku()).toMatchObject({ metin: 'ask. how?', gorunur: true });
    expect(cagri).toBeGreaterThan(once);
  });

  it('bitir: bekleyen zamanlayıcılar iptal, dinleyici çağrılmaz', () => {
    const { m, ilerle, bekleyenIs } = kur();
    let cagri = 0;
    m.abone(() => { cagri++; });
    m.basla();
    m.bitir();
    expect(bekleyenIs()).toBe(0);
    ilerle(5000);
    expect(cagri).toBe(0);
  });
});

// ── Sensei ──────────────────────────────────────────────────────────────────

describe('sensei satırları (yalnız gerçek veri)', () => {
  it('temel dört satır; SPARK/COMBO kademesi eklenmez', () => {
    expect(senseiSatirlari({ ...SENSEI, kombo: 50 })).toEqual([
      'STILL HAND. The path is yours.',
      'Stillness is speed. — The Reader',
      'Again, STILL HAND. Always again.',
      'The master sees you, STILL HAND.',
    ]);
  });
  it('HIGH COMBO (≥ 100) kademe adıyla iki satır', () => {
    const s = senseiSatirlari({ ...SENSEI, kombo: 100 });
    expect(s).toContain('Again, STILL HAND — the chain reached HIGH COMBO.');
    expect(s).toContain('HIGH COMBO. The master saw that, STILL HAND.');
  });
  it('zincir günü 0 ise gün satırı YOK; 1 → tekil, 3 → çoğul', () => {
    expect(senseiSatirlari({ ...SENSEI, kombo: 5 }).some(x => /day/i.test(x))).toBe(false);
    expect(senseiSatirlari({ ...SENSEI, kombo: 5, sonSeriGun: 1 })).toContain('1 day on watch, STILL HAND. Again.');
    const uc = senseiSatirlari({ ...SENSEI, kombo: 5, sonSeriGun: 3 });
    expect(uc).toContain('3 days on watch, STILL HAND. Again.');
    expect(uc).toContain('Day 3, STILL HAND. The master remembers.');
  });
  it('önceki zirve ≥ 100 ve geçilmemişse iki satır; geçilince ya da < 100 ise yok', () => {
    expect(senseiSatirlari({ ...SENSEI, kombo: 150, oncekiZirve: 1200 })).toContain(
      'Last time the chain reached 1,200. Surpass it, STILL HAND.',
    );
    expect(senseiSatirlari({ ...SENSEI, kombo: 1201, oncekiZirve: 1200 }).some(x => x.includes('1,200'))).toBe(false);
    expect(senseiSatirlari({ ...SENSEI, kombo: 5, oncekiZirve: 99 }).some(x => x.includes('99'))).toBe(false);
  });
});

// ── X107 koç payı ───────────────────────────────────────────────────────────

describe('X107 koç payı (iOS coachUstPay)', () => {
  it('usta ölçülmediyse 20', () => {
    expect(KOC_TABAN_PAY).toBe(20);
    expect(kocUstPay({})).toBe(20);
    expect(kocUstPay({ oyunUstY: 100 })).toBe(20);
    expect(kocUstPay({ koniSonuY: 300 })).toBe(20);
  });
  it('koninin 4 altı, sayı bloğunun tepesini (kutu 28) geçmez, en az 0', () => {
    expect(KOC_KUTU_BOYU).toBe(28);
    expect(kocUstPay({ koniSonuY: 150, oyunUstY: 100 })).toBe(54);
    expect(kocUstPay({ koniSonuY: 150, oyunUstY: 100, komboUstY: 170 })).toBe(42);
    expect(kocUstPay({ koniSonuY: 150, oyunUstY: 100, komboUstY: 200 })).toBe(54);
    expect(kocUstPay({ koniSonuY: 80, oyunUstY: 100 })).toBe(0);
  });
});

// ── Ekran ───────────────────────────────────────────────────────────────────

describe('ekran: koç katmanı, hale, dokunuş', () => {
  const ilk = useLFAStore.getState();
  const gonder = { sendNormal: jest.fn(), sendDash: jest.fn(), sendUltimate: jest.fn(), sendOnegetsu: jest.fn(), sendOmegatsu: jest.fn() };
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    act(() => {
      useLFAStore.setState({ ...ilk, ...gonder, rawCombo: '0', canUltimate: false, canOmegatsu: false, isOmegatsuActive: false });
    });
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });
  const ciz = () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<LfaOyunEkrani />); });
    return r;
  };
  const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id);
  const metin = (r: ReactTestRenderer.ReactTestRenderer) => {
    const n = r.root.findAll(x => x.props.testID === 'lfa-koc-metin' && typeof x.props.children === 'string');
    return n.length ? (n[0].props.children as string) : null;
  };
  const stil = (n: ReactTestRenderer.ReactTestInstance) => Object.assign({}, ...[n.props.style].flat(5).filter(Boolean));

  it('koç katmanı 20 pt payla, dokunuşu delmez; 1 sn sonra karşılama', () => {
    const r = ciz();
    const k = bul(r, 'lfa-koc').find(n => typeof n.type === 'string')!;
    expect(k.props.pointerEvents).toBe('none');
    // D4-4: pay artık dönüşüm (faz değişince yayla kayar); oda boyu ölçülmeden 20 (ölçüsüz dal).
    expect(stil(k).transform).toEqual([{ translateY: 20 }]);
    expect(metin(r)).toBeNull();
    act(() => { jest.advanceTimersByTime(1000); });
    expect(metin(r)).toBe('ask. how?');
    const kutu = bul(r, 'lfa-koc-kutu').find(n => typeof n.type === 'string')!;
    expect(stil(kutu).height).toBe(28);
    act(() => r.unmount());
  });

  it('hale: koç 130 (260 kutu, dikey 0,32), kombo kademesi 90 (kombo > 0)', () => {
    act(() => { useLFAStore.setState({ rawCombo: '12' }); });
    const r = ciz();
    act(() => { jest.advanceTimersByTime(1000); });
    const kh = stil(bul(r, 'lfa-koc-hale').find(n => typeof n.type === 'string')!);
    expect([kh.width, kh.height]).toEqual([2 * KOC_HALE_YARICAP, 2 * KOC_HALE_YARICAP]);
    expect(kh.transform).toEqual([{ scaleY: HALE_DIKEY_OLCEK }]);
    const mh = stil(bul(r, 'lfa-oyun-kademe-hale').find(n => typeof n.type === 'string')!);
    expect(mh.width).toBe(2 * KOMBO_HALE_YARICAP);
    expect([KOC_HALE_YARICAP, KOMBO_HALE_YARICAP, HALE_DIKEY_OLCEK, HALE_MERKEZ_OPAKLIK]).toEqual([130, 90, 0.32, 0.85]);
    // Ortalama yüzdesiz (Android'de `left: '50%'` + eksi kenar boşluğu haleyi metnin sağına kaydırdı):
    // kap tam kaplar ve ortalar; hiçbir hale kutusunda yüzde konum yok.
    for (const id of ['lfa-koc-hale', 'lfa-oyun-kademe-hale']) {
      const ic = bul(r, id).find(n => typeof n.type === 'string')!;
      let ust = ic.parent;
      while (ust && (typeof ust.type !== 'string' || ust.props.testID === id)) ust = ust.parent;
      const kap = stil(ust!);
      expect(kap).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' });
      expect(JSON.stringify([kap, stil(ic)])).not.toMatch(/%/);
    }
    act(() => r.unmount());
  });

  it('yüzeyde 28 dokunuş (kombo > 0) koçu konuşturur; kök yeniden çizilmez', () => {
    act(() => { useLFAStore.setState({ rawCombo: '40' }); });
    const r = ciz();
    act(() => { jest.advanceTimersByTime(1000 + 3000 + 10); }); // karşılama geçti
    expect(metin(r)).toBe('ask. how?'); // metin kalır, görünürlük düşer
    const yuzey = bul(r, 'lfa-oyun-yuzey').find(n => typeof n.type === 'string')!;
    const dokun = (i: number) => {
      const t = { identifier: i, pageX: 100, pageY: 300 };
      yuzey.props.onTouchStart({ nativeEvent: { changedTouches: [t] } });
      yuzey.props.onTouchEnd({ nativeEvent: { changedTouches: [t] } });
    };
    const kokOnce = bul(r, 'lfa-oyun-ekrani')[0].props;
    act(() => { for (let i = 0; i < 27; i++) dokun(i); });
    expect(gonder.sendNormal).toHaveBeenCalledTimes(27);
    act(() => { dokun(27); });
    expect(H.KOC_AKTIF).toContain(metin(r));
    expect(bul(r, 'lfa-oyun-ekrani')[0].props).toBe(kokOnce);
    act(() => r.unmount());
  });

  it('pencere açılışı anında eşik cümlesi (abonelik)', () => {
    const r = ciz();
    act(() => { jest.advanceTimersByTime(4100); });
    act(() => { useLFAStore.setState({ canOmegatsu: true }); });
    expect(H.KOC_OMEG).toContain(metin(r));
    act(() => r.unmount());
  });
});
