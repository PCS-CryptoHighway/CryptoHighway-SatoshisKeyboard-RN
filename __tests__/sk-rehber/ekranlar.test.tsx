/**
 * A-23 · Rehber ekranları gerçek native-stack içinde: `rotalar.tsx`in kaydettiği
 * iki ekran (A-13 biçimi) + hedef ekranların yer tutucuları.
 * Ölçülen: Hub'ın beş rehberi açıp kapaması · LFA mod kartının yolları
 * (`yolYurut`: ekran ya da dürüst boş kök) · LFA rehberinin sayfa karoları
 * (0,3 sn sonra yol) · Combo merdiveni sicili · Onboarding akışı + huni olayları ·
 * dokuz temanın hepsinde çizim · TR metin · A-13 bindirmesinin sayımı.
 */
import React from 'react';
import { Text, View } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
const mockDil = { language: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));
const mockHuni = jest.fn();
jest.mock('../../src/sk/ekranlar/rehber/huni', () => ({ huni: (...a: unknown[]) => mockHuni(...a) }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer, createNavigationContainerRef, useRoute } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { rotalar, REHBER_ROTASI, ONBOARDING_ROTASI } from '../../src/sk/ekranlar/rehber/rotalar';
import { KomboMerdiveni, SAYFA_GECIKMESI_MS } from '../../src/sk/ekranlar/rehber/LfaRehberi';
import { RehberHub } from '../../src/sk/ekranlar/rehber/RehberHub';
import { Onboarding } from '../../src/sk/ekranlar/rehber/Onboarding';
import { SkTemaKapsami, TEMA_ADLARI, temaKur, type SkTemaAdi } from '../../src/sk/tema';
import { YOL_TABANI, BOS_KOK_ROTASI, yolTablosu, yolYurut } from '../../src/sk/kabuk/yol';
import { kayitDenetimi, skGruplari } from '../../src/sk/ekranlar/kayit';
import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';

// Makine yükü (09-30/10-01 load 600–960): çok ekranlı testler 5 sn varsayılanını aşıyor.
jest.setTimeout(180_000);

type R = ReactTestRenderer.ReactTestRenderer;
const Yigin = createNativeStackNavigator();
const nav = createNavigationContainerRef<Record<string, object | undefined>>();

const Hedef = ({ id }: { id: string }) => {
  const p = useRoute().params as { yol?: string } | undefined;
  return <View testID={id}>{p?.yol ? <Text>{p.yol}</Text> : null}</View>;
};
const hedef = (id: string) => () => <Hedef id={id} />;
const HEDEFLER: [string, string][] = [
  ['LFAMiniScreen', 'h-lfaPlay'],
  ['LFALaserScreen', 'h-lfaLaser'],
  ['LfaEquipment', 'h-lfaEquipment'],
  ['Leaderboard', 'h-leaderboards'],
  ['Profile', 'h-profile'],
  [BOS_KOK_ROTASI, 'h-bos-kok'],
  // RN-2 birleşimi: `streakHub` A-18 ilerleme grubunun ekranına açıldı.
  ['SkIlerlemeStreakHub', 'h-streakHub'],
];
const HEDEF_EKRANLARI = Object.fromEntries(HEDEFLER.map(([ad, id]) => [ad, hedef(id)]));

let son: R | undefined;
const kur = async (baslangic: string) => {
  let r!: R;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer ref={nav}>
        <Yigin.Navigator initialRouteName="Kok" screenOptions={{ headerShown: false, animation: 'none' }}>
          <Yigin.Screen name="Kok" component={hedef('kok')} />
          {rotalar.ekranlar.map(e => (
            <Yigin.Screen key={e.ad} name={e.ad} component={e.component} />
          ))}
          {HEDEFLER.map(([ad]) => (
            <Yigin.Screen key={ad} name={ad} component={HEDEF_EKRANLARI[ad]} />
          ))}
        </Yigin.Navigator>
      </NavigationContainer>,
    );
  });
  await act(async () => nav.navigate(baslangic));
  son = r;
  return r;
};
const bul = (r: R, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (r: R, id: string) => bul(r, id).length > 0;
const bas = async (r: R, id: string) => {
  const n = bul(r, id)[0];
  expect({ id, bulundu: !!n }).toEqual({ id, bulundu: true });
  await act(async () => {
    n.props.onClick ? n.props.onClick() : n.props.onPress?.();
  });
};
const metinler = (r: R) =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text' || (n.type as { displayName?: string })?.displayName === 'Text')
    .flatMap(n => (Array.isArray(n.props.children) ? n.props.children : [n.props.children]))
    .filter((c: unknown) => typeof c === 'string') as string[];
const aktifRota = () => nav.getCurrentRoute()?.name;

afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
  mockDil.language = 'en';
  mockHuni.mockClear();
  jest.useRealTimers();
});

test('Hub: beş rehber sırayla açılır ve kapanır; Tier rehberinde ölü "Forge\'u aç" yok', async () => {
  const r = await kur(REHBER_ROTASI);
  expect(var_(r, 'rehber-hub')).toBe(true);
  expect(metinler(r)).toEqual(expect.arrayContaining(['How to Play', 'Laser Focus Again', 'Tier System']));
  const beklenen: [string, string][] = [
    ['lfa', 'rehber-lfa'],
    ['streak', 'rehber-seri'],
    ['forge', 'rehber-forge'],
    ['tier', 'rehber-kademe'],
    ['subscription', 'rehber-abonelik'],
  ];
  for (const [hedefAdi, sayfa] of beklenen) {
    await bas(r, `rehber-hub-${hedefAdi}`);
    expect({ hedefAdi, acik: var_(r, sayfa) }).toEqual({ hedefAdi, acik: true });
    if (hedefAdi === 'tier') expect(var_(r, 'rehber-kademe-forge')).toBe(false);
    if (hedefAdi === 'streak') {
      // iOS: kapatma tuşsuz sayfa → sistem geri (Modal onRequestClose)
      const modal = r.root.findAll(n => typeof n.props.onRequestClose === 'function' && n.props.visible === true);
      await act(async () => modal[modal.length - 1].props.onRequestClose());
    } else {
      await bas(r, hedefAdi === 'forge' ? 'rehber-forge-don' : 'rehber-kapat');
    }
    expect({ hedefAdi, acik: var_(r, sayfa) }).toEqual({ hedefAdi, acik: false });
  }
  await bas(r, 'rehber-hub-geri');
  expect(aktifRota()).toBe('Kok');
});

test('LFA mod kartı: her mod kendi yoluna; Information (bu sayfa) gezinmez; hub → A-18 SkIlerlemeStreakHub (RN-2)', async () => {
  const durumlar: [string, string, string | null][] = [
    ['core', 'LFAMiniScreen', null],
    ['laser', 'LFALaserScreen', null],
    ['equipment', 'LfaEquipment', null],
    ['rank', 'Leaderboard', null],
    ['hub', 'SkIlerlemeStreakHub', null],
    ['information', REHBER_ROTASI, null],
  ];
  for (const [mod, rota, bosYol] of durumlar) {
    const r = await kur(REHBER_ROTASI);
    await bas(r, 'rehber-lfa-mod-karti');
    expect(var_(r, 'rehber-lfa-mod-secimi')).toBe(true);
    await bas(r, `rehber-lfa-mod-${mod}`);
    expect({ mod, rota: aktifRota() }).toEqual({ mod, rota });
    expect(var_(r, 'rehber-lfa-mod-secimi')).toBe(false);
    if (bosYol) expect(metinler(r)).toContain(bosYol);
    act(() => r.unmount());
  }
});

test('LFA rehberi: sayfa karosu rehberi kapatır, 0,3 sn SONRA yola gider', async () => {
  jest.useFakeTimers();
  const r = await kur(REHBER_ROTASI);
  await bas(r, 'rehber-hub-lfa');
  await bas(r, 'rehber-lfa-sayfa-lfaEquipment');
  expect(var_(r, 'rehber-lfa')).toBe(false);
  expect(aktifRota()).toBe(REHBER_ROTASI);
  await act(async () => jest.advanceTimersByTime(SAYFA_GECIKMESI_MS - 1));
  expect(aktifRota()).toBe(REHBER_ROTASI);
  await act(async () => jest.advanceTimersByTime(1));
  expect(aktifRota()).toBe('LfaEquipment');
});

test('LFA rehberi: antrenman köprüsü YALNIZ kapatır (ikinci LFAPlay yığılmaz)', async () => {
  const r = await kur(REHBER_ROTASI);
  await bas(r, 'rehber-hub-lfa');
  await bas(r, 'rehber-lfa-antrenman');
  expect(var_(r, 'rehber-lfa')).toBe(false);
  expect(aktifRota()).toBe(REHBER_ROTASI);
});

test('Combo merdiveni: zirve yoksa hiçbir basamak işaretsiz (ZeroLaw); 150 → 3/10 zirve, üç ✓', async () => {
  const t = temaKur('default');
  let r!: R;
  await act(async () => {
    r = ReactTestRenderer.create(<KomboMerdiveni t={t} zirveKombo={0} />);
  });
  expect(var_(r, 'rehber-zirve')).toBe(false);
  expect(bul(r, 'ikon-checkmark')).toHaveLength(0);
  await act(async () => r.update(<KomboMerdiveni t={t} zirveKombo={150} />));
  const zirve = r.root.findAll(n => n.props.testID === 'rehber-basamak-3' && typeof n.type === 'string')[0];
  expect(zirve.findAll(n => n.props.testID === 'rehber-zirve' && typeof n.type === 'string')).toHaveLength(1);
  expect(bul(r, 'ikon-checkmark')).toHaveLength(3);
  act(() => r.unmount());
});

test('Onboarding: beş sayfa, her sayfa bir kez sayılır, "Get Started" bitirir ve geri döner', async () => {
  const r = await kur(ONBOARDING_ROTASI);
  expect(var_(r, 'onboarding')).toBe(true);
  expect(mockHuni).toHaveBeenCalledWith('onboarding_page_view', { ix: '0' }, 'onboarding_page:0');
  expect(metinler(r)).toContain('Next');
  for (let i = 1; i <= 4; i++) {
    await bas(r, 'onboarding-cta');
    expect(mockHuni).toHaveBeenCalledWith('onboarding_page_view', { ix: `${i}` }, `onboarding_page:${i}`);
  }
  expect(var_(r, 'onboarding-atla')).toBe(false); // son sayfada atla yok
  expect(metinler(r)).toContain('Get Started');
  for (const k of ['bushido', 'tempest', 'tetsu']) expect(var_(r, `onboarding-doktrin-${k}`)).toBe(true);
  expect(metinler(r)).toEqual(expect.arrayContaining(['STILL HAND', 'STORMBORN', 'UNBROKEN']));
  await bas(r, 'onboarding-cta');
  expect(mockHuni).toHaveBeenLastCalledWith('onboarding_done', { how: 'finish', ix: '4' }, 'onboarding_done');
  expect(aktifRota()).toBe('Kok');
});

test('Onboarding: Atla ilk sayfadan çıkar ve "skip" olarak sayılır', async () => {
  const r = await kur(ONBOARDING_ROTASI);
  await bas(r, 'onboarding-atla');
  expect(mockHuni).toHaveBeenLastCalledWith('onboarding_done', { how: 'skip', ix: '0' }, 'onboarding_done');
  expect(aktifRota()).toBe('Kok');
});

test('TR Onboarding: ileri düğmesi etiket.next → İleri (iOS d4cba18f; anahtarsız "Next" basılmaz)', async () => {
  mockDil.language = 'tr';
  const r = await kur(ONBOARDING_ROTASI);
  expect(metinler(r)).toContain('İleri');
  expect(metinler(r)).not.toContain('Next');
  act(() => r.unmount());
});

test('TR: metin oyun dilinde; bölüm başlığı yerele duyarlı büyür', async () => {
  mockDil.language = 'tr';
  const r = await kur(REHBER_ROTASI);
  expect(metinler(r)).toEqual(expect.arrayContaining(['REHBERLER', 'Nasıl Oynanır']));
  await bas(r, 'rehber-hub-subscription');
  expect(metinler(r)).toContain('1.500 Gold');
});

test('dokuz temanın hepsinde Hub, beş rehber ve Onboarding çizilir; zemin temanın derinliği', async () => {
  const temalar = Object.keys(TEMA_ADLARI) as SkTemaAdi[];
  expect(temalar).toHaveLength(9);
  for (const tema of temalar) {
    let r!: R;
    await act(async () => {
      r = ReactTestRenderer.create(
        <SkTemaKapsami tema={tema}>
          <NavigationContainer>
            <Yigin.Navigator screenOptions={{ headerShown: false }}>
              <Yigin.Screen name="H" component={RehberHub} />
            </Yigin.Navigator>
          </NavigationContainer>
        </SkTemaKapsami>,
      );
    });
    const zemin = bul(r, 'rehber-atmosfer')[0].props.style.flat?.() ?? bul(r, 'rehber-atmosfer')[0].props.style;
    expect({ tema, zemin: [zemin].flat(9).find((s: { backgroundColor?: string }) => s?.backgroundColor)?.backgroundColor }).toEqual({
      tema,
      zemin: temaKur(tema).renk.derinlik,
    });
    for (const h of ['lfa', 'streak', 'forge', 'tier', 'subscription']) {
      await bas(r, `rehber-hub-${h}`);
      const modal = r.root.findAll(n => typeof n.props.onRequestClose === 'function' && n.props.visible === true);
      await act(async () => modal[modal.length - 1].props.onRequestClose());
    }
    act(() => r.unmount());
    await act(async () => {
      r = ReactTestRenderer.create(
        <SkTemaKapsami tema={tema}>
          <NavigationContainer>
            <Onboarding bitti={() => {}} />
          </NavigationContainer>
        </SkTemaKapsami>,
      );
    });
    expect(var_(r, 'onboarding')).toBe(true);
    act(() => r.unmount());
  }
});

test('A-13 kaydı: iki yol tabanda boş kök, kayıtla gerçek ekran; çift kayıt 0', () => {
  expect(Object.keys(rotalar.yollar).sort()).toEqual(['onboarding', 'tutorials']);
  for (const y of Object.keys(rotalar.yollar)) {
    expect(SK_YOLLAR).toContain(y);
    expect('bos' in (YOL_TABANI[y] ?? {})).toBe(true); // tabanda boştu: devralma yok
  }
  expect(skGruplari().rehber).toBe(rotalar);
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
  const tablo = yolTablosu();
  expect(tablo.tutorials).toEqual({ rota: REHBER_ROTASI });
  expect(tablo.onboarding).toEqual({ rota: ONBOARDING_ROTASI });
  const navigate = jest.fn();
  expect(yolYurut('tutorials', { navigate } as never)).toBe(true);
  expect(yolYurut('onboarding', { navigate } as never)).toBe(true);
  expect(navigate.mock.calls).toEqual([[REHBER_ROTASI, undefined], [ONBOARDING_ROTASI, undefined]]);
});
