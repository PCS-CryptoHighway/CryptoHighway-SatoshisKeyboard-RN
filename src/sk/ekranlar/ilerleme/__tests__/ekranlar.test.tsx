/**
 * A-18 · dört ekran — gerçek NavigationContainer + native-stack; sahte olan
 * YALNIZ ağ (`apiClient`) ile cüzdan/envanter kancaları. Ölçülen: iOS
 * kurallarının ekranda görünür sonucu (ZERO LAW, kırık seri, vaat yok,
 * claim akışı, THE ROAD töreni + ack, Tally sessiz/çekim, Rewards kapısı,
 * okunamadı ≠ boş) ve `rotalar.ts`in A-13 biçimi.
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));

type Yanit = { data?: unknown; error?: { status?: number; message: string } };
const mockYanitlar: Record<string, Yanit | ((govde?: unknown) => Yanit)> = {};
const mockCagrilar: Array<{ m: string; yol: string; govde?: unknown }> = [];
const mockCevap = (m: string, yol: string, govde?: unknown): Promise<Yanit> => {
  mockCagrilar.push({ m, yol, govde });
  const y = mockYanitlar[`${m} ${yol}`];
  return Promise.resolve(typeof y === 'function' ? y(govde) : y ?? { error: { status: 404, message: 'yok' } });
};
// RN-2: `kayit.ts` 12 grubu yükler → mağaza › `caravan.service` açılışta `new ApiClient`; sahte yalnız sınıfı yüklenebilir kılar (davranış yok).
jest.mock('../../../../services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => mockCevap('GET', yol),
    post: (yol: string, govde?: unknown) => mockCevap('POST', yol, govde),
  },
}));
const mockCuzdan = { data: undefined as undefined | { usdBalance: string }, refetch: jest.fn() };
const mockKalemler = { data: undefined as undefined | { pages: Array<{ data: unknown[] }> }, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: jest.fn(), refetch: jest.fn() };
jest.mock('../../../../hook/profile/profile.hook', () => ({ useWallet: () => mockCuzdan }));
jest.mock('../../../../hook/inventory/inventory.hook', () => ({ useUserItems: () => mockKalemler }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../../../../store/authStore';
import { TallySeridi } from '../TallySeridi';
import { rotalar, ILERLEME_ROTALARI } from '../rotalar';
import { useGunlukDurumu, useOdulDurumu, useSeriDurumu, useSezonDurumu, useTallyDurumu, useTorenKuyrugu } from '../durum';
import { YOL_TABANI, BOS_KOK_ROTASI, rnHedefi } from '../../../kabuk/yol';
import { SK_YOLLAR } from '../../../kabuk/sozlesme';
import { kayitDenetimi, skGruplari } from '../../kayit';
import * as kabukHis from '../../../kabuk/his';

const Yigin = createNativeStackNavigator();
const bos = (id: string) => () => <View testID={id} />;

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const kur = async (ilk: string) => {
  const qc = new QueryClient();
  await act(async () => {
    son = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <NavigationContainer>
          <Yigin.Navigator initialRouteName={ilk} screenOptions={{ headerShown: false }}>
            {rotalar.ekranlar.map(e => (
              <Yigin.Screen key={e.ad} name={e.ad} component={e.component} />
            ))}
            <Yigin.Screen name="LFAMiniScreen" component={bos('hedef-lfa')} />
            <Yigin.Screen name={BOS_KOK_ROTASI} component={bos('hedef-bos-kok')} />
            {/* RN-2 birleşimi: `highwayPass` A-19 sezon grubunun ekranına açıldı. */}
            <Yigin.Screen name="SkSezonHighwayPass" component={bos('hedef-sezon-highway-pass')} />
          </Yigin.Navigator>
        </NavigationContainer>
      </QueryClientProvider>,
    );
  });
  await act(async () => {
    await new Promise(r => setTimeout(r, 0));
  });
  return son!;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type !== 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const metin = (r: ReactTestRenderer.ReactTestRenderer, id?: string): string => {
  const kok = id ? bul(r, id)[0] : r.root;
  if (!kok) return '';
  return kok
    // Yalnız HOST `Text` (bileşen + host çifti iki kez saymasın).
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(5).filter(c => typeof c === 'string' || typeof c === 'number').join(''))
    .join(' | ');
};
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  // testID'yi taşıyan ilk BASILABİLİR düğüm (sarmalayan bileşen değil).
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPress === 'function')[0];
  await act(async () => {
    n.props.onPress();
  });
  await act(async () => {
    await new Promise(res => setTimeout(res, 0));
  });
};

const BUGUN = new Date().toISOString();
// Server `getProgress` zincir/efor alanlarını HER ZAMAN yollar (mission.progress.service.ts); yokluk = söylenmedi (—).
const ILERLEME = { currentStreak: 0, longestStreak: 0, totalExecutions: 0, signalLevel: 1, signalXp: 0, paidTier: 0, currentChainCount: 0, longestChainCount: 0, bestPeakAps: 0, lastActiveDate: null };

beforeEach(async () => {
  for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
  mockCagrilar.length = 0;
  mockCuzdan.data = undefined;
  mockKalemler.data = undefined;
  useSeriDurumu.getState().sifirla();
  useGunlukDurumu.getState().sifirla();
  useOdulDurumu.setState({ kampanyalar: [], yukleniyor: false, hata: undefined });
  useSezonDurumu.setState({ acik: undefined, sonOkuma: undefined });
  useTallyDurumu.setState({ defter: undefined, okunuyor: false });
  useTorenKuyrugu.setState({ kuyruk: [] });
  useAuthStore.setState({ user: { uid: 'u-test' } as never });
  await AsyncStorage.clear();
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

describe('STREAK HUB', () => {
  it('yeni oyuncu: DAY ONE · rozet YOK · vaat YOK · ZERO LAW · BEGIN', async () => {
    mockYanitlar['GET /intel/progress'] = { data: ILERLEME };
    const r = await kur(ILERLEME_ROTALARI.streakHub);
    expect(metin(r, 'streak-sayi')).toBe('DAY ONE');
    expect(var_(r, 'streak-rozet-bos')).toBe(true);
    expect(metin(r, 'streak-faz')).toBe('Day one — begin today');
    expect(metin(r, 'streak-yarin')).toContain('Virtual $ waits for a verified account'); // iOS 8b18c89e: P1X → Virtual $
    expect(metin(r, 'streak-yarin')).not.toMatch(/\+\d+K (P1X|Virtual \$)/);
    expect(metin(r, 'streak-yarin')).not.toMatch(/\+\$\d/); // vaat yok: tutar da yok
    expect(metin(r, 'streak-zincir')).toContain('NOT YET');
    expect(metin(r, 'streak-efor')).toContain('UNMEASURED');
    expect(metin(r, 'streak-en-uzun')).toContain('UNMARKED');
    expect(metin(r, 'streak-rekora')).toContain('NOT YET');
    expect(metin(r, 'streak-oyna')).toBe('PLAY TO BEGIN THE CHAIN');
    for (let k = 1; k <= 7; k++) expect(var_(r, `streak-basamak-${k}-kilitli`)).toBe(true);
    expect(metin(r, 'streak-drop')).toContain('0.0999%');
    expect(metin(r, 'streak-drop')).toContain('0.00009%');
  });

  it('TR: ZERO LAW durum sözleri Türkçe — İLK GÜN · HENÜZ DEĞİL · ÖLÇÜLMEDİ · İŞARETSİZ (R-durum, KARAR 58 b · 61 a)', async () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    i18n.language = 'tr';
    try {
      mockYanitlar['GET /intel/progress'] = { data: ILERLEME };
      const r = await kur(ILERLEME_ROTALARI.streakHub);
      expect(metin(r, 'streak-sayi')).toBe('İLK GÜN');
      expect(metin(r, 'streak-zincir')).toContain('HENÜZ DEĞİL');
      expect(metin(r, 'streak-efor')).toContain('ÖLÇÜLMEDİ');
      expect(metin(r, 'streak-en-uzun')).toContain('İŞARETSİZ');
      expect(metin(r, 'streak-rekora')).toContain('HENÜZ DEĞİL');
      expect(metin(r)).not.toMatch(/DAY ONE|NOT YET|UNMEASURED|UNMARKED/);
    } finally {
      i18n.language = 'en';
    }
  });
  it('kırık seri: bayat sayaç BASILMAZ · THE ROAD kartı (düğmesiz) · rekora longest+1', async () => {
    const ucGunOnce = new Date(Date.now() - 3 * 86_400_000).toISOString();
    mockYanitlar['GET /intel/progress'] = {
      data: { ...ILERLEME, currentStreak: 5, longestStreak: 12, totalExecutions: 40, lastActiveDate: ucGunOnce, dailyRewardEligible: true, streakBroken: true, brokenFrom: 5, brokenAt: '2026-09-29T00:00:00.000Z', sealedMilestoneCount: 1 },
    };
    const r = await kur(ILERLEME_ROTALARI.streakHub);
    expect(metin(r, 'streak-sayi')).toBe('DAY ONE');
    expect(metin(r, 'streak-faz')).toBe('Streak broken — restart today');
    expect(metin(r, 'streak-yarin')).toContain('+$10.00'); // kırıkta (5+1) değil 1 · 1K P1X = $10 (h.34)
    expect(metin(r, 'streak-yarin')).not.toContain('P1X');
    const yol = metin(r, 'streak-yol-kirilmasi');
    expect(yol).toContain('5 days.');
    expect(yol).toContain('Your longest walk is still 12 days');
    expect(yol).toContain('Your marks stay sealed.');
    expect(bul(r, 'streak-yol-kirilmasi')[0].findAll(n => typeof n.props.onPress === 'function')).toHaveLength(0);
    expect(metin(r, 'streak-rekora')).toContain('13');
    expect(metin(r, 'streak-oyna')).toBe('PLAY TO BEGIN THE CHAIN');
  });

  it('canlı seri: sayı + T5 rozeti · merdiven · yarın +K · THE ROAD töreni gösterilince ack', async () => {
    mockYanitlar['GET /intel/progress'] = {
      data: { ...ILERLEME, currentStreak: 31, longestStreak: 31, totalExecutions: 200, currentChainCount: 4, longestChainCount: 9, bestPeakAps: 21.4, lastActiveDate: BUGUN, dailyRewardEligible: true, pendingCeremony: [{ day: 7, code: 'WEEK', markAsset: 'StreakBadgeT6', titleEn: 'The Week', titleTr: 'Hafta', retro: true }, { day: 30, code: 'MONTH', markAsset: 'StreakBadgeT5', titleEn: 'The Month', titleTr: 'Ay', retro: false }] },
    };
    mockYanitlar['POST /intel/streak/ceremony-ack'] = { data: { acked: 2 } };
    const r = await kur(ILERLEME_ROTALARI.streakHub);
    expect(metin(r, 'streak-sayi')).toBe('31');
    expect(var_(r, 'streak-rozet')).toBe(true);
    expect(metin(r, 'streak-faz')).toBe('Active today');
    expect(metin(r, 'streak-yarin')).toContain('+$320.00'); // 32K P1X
    expect(metin(r, 'streak-zincir')).toContain('4');
    expect(metin(r, 'streak-zincir')).toContain('best 9');
    expect(metin(r, 'streak-efor')).toContain('21');
    expect(metin(r, 'streak-rekora')).toContain('31');
    expect(var_(r, 'streak-basamak-5-mevcut')).toBe(true);
    expect(var_(r, 'streak-basamak-6-kazanildi')).toBe(true);
    expect(var_(r, 'streak-basamak-7-kazanildi')).toBe(true);
    expect(var_(r, 'streak-basamak-4-kilitli')).toBe(true);
    expect(metin(r, 'streak-oyna')).toBe('PLAY TO CONTINUE STREAK');
    // Retro kaskadında EN YÜKSEK basamak tören olur; ikisi birlikte ack'lenir.
    expect(metin(r, 'ilerleme-toren-baslik')).toContain('The Month');
    expect(mockCagrilar.filter(c => c.yol === '/intel/streak/ceremony-ack')).toEqual([
      { m: 'POST', yol: '/intel/streak/ceremony-ack', govde: { days: [7, 30] } },
    ]);
  });

  it('okunamadı: sıfır uydurulmaz — kahraman ve karolar "—", DAY ONE/NOT YET/UNMARKED yok, faz/vaat yok, ses CONNECTING', async () => {
    mockYanitlar['GET /intel/progress'] = { error: { status: 500, message: 'x' } };
    const r = await kur(ILERLEME_ROTALARI.streakHub);
    expect(useSeriDurumu.getState().ilerleme).toBeUndefined();
    expect(metin(r, 'streak-sayi')).toBe('—');
    expect(var_(r, 'streak-rozet-bos')).toBe(true);
    expect(bul(r, 'streak-kahraman')[0].findAll(n => n.props.accessibilityLabel === 'CONNECTING…').length).toBeGreaterThan(0);
    expect(var_(r, 'streak-faz')).toBe(false);
    expect(var_(r, 'streak-yarin')).toBe(false);
    expect(metin(r, 'streak-kahraman')).not.toContain('the chain starts here');
    for (const id of ['streak-zincir', 'streak-efor', 'streak-en-uzun', 'streak-oyun', 'streak-rekora']) expect(metin(r, id)).toContain('—');
    expect(metin(r)).not.toMatch(/DAY ONE|NOT YET|UNMEASURED|UNMARKED/);
    for (let k = 1; k <= 7; k++) expect(var_(r, `streak-basamak-${k}-kilitli`)).toBe(true);
  });

  it('sunucu zincir/efor alanını SÖYLEMEDİ → o karo "—" (NOT YET / UNMEASURED uydurulmaz)', async () => {
    const eksik: Record<string, unknown> = { ...ILERLEME };
    delete eksik.currentChainCount;
    delete eksik.longestChainCount;
    delete eksik.bestPeakAps;
    mockYanitlar['GET /intel/progress'] = { data: eksik };
    const r = await kur(ILERLEME_ROTALARI.streakHub);
    expect(metin(r, 'streak-sayi')).toBe('DAY ONE');
    expect(metin(r, 'streak-zincir')).toContain('—');
    expect(metin(r, 'streak-zincir')).not.toMatch(/NOT YET|UNMARKED/);
    expect(metin(r, 'streak-efor')).toContain('—');
    expect(metin(r, 'streak-efor')).not.toMatch(/UNMEASURED|UNMARKED/);
    expect(metin(r, 'streak-en-uzun')).toContain('UNMARKED');
  });

  it('OYNA → LFA Core (yol tablosundan)', async () => {
    mockYanitlar['GET /intel/progress'] = { data: ILERLEME };
    const r = await kur(ILERLEME_ROTALARI.streakHub);
    await bas(r, 'streak-oyna');
    expect(var_(r, 'hedef-lfa')).toBe(true);
  });
});

const MOD = { id: 'FIRE_ONLY', title: 'Fire Only', description: 'Only fire counts.', bonusMultiplier: 0.5, targetScore: 12 };
const GOREV = { date: '2026-10-01', modifier: MOD, resetsAt: new Date(Date.now() + 3600_000 * 5).toISOString(), serverTime: BUGUN };
const DURUM = { date: '2026-10-01', modifier: MOD, currentChain: 0, targetChain: 12, hasMet: false, claimed: false, rewardP1x: 50 };

describe('DAILY CHALLENGE', () => {
  it('TR: çarpan virgülle ve sonda x (KARAR 52 i, 62 c; R-K6b)', async () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    i18n.language = 'tr';
    try {
      mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
      mockYanitlar['GET /daily-challenge/status'] = { data: DURUM };
      const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
      expect(metin(r, 'gunluk-carpan')).toBe('0,5x');
    } finally {
      i18n.language = 'en';
    }
  });
  it('holo çerçeve etiketi ekranın dilinde: PROGRESS/TIMER · İLERLEME/SAYAÇ (iOS `daily.ch.frame.*`, Blok 138)', async () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    const beklenen = { en: ['PROGRESS', 'TIMER'], tr: ['İLERLEME', 'SAYAÇ'] } as const;
    for (const dil of ['en', 'tr'] as const) {
      i18n.language = dil;
      try {
        mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
        mockYanitlar['GET /daily-challenge/status'] = { data: DURUM };
        const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
        const parca = (id: string) => metin(r, id).split(' | ');
        expect([dil, parca('gunluk-ilerleme').includes(beklenen[dil][0]), parca('gunluk-sayac').includes(beklenen[dil][1])]).toEqual([dil, true, true]);
      } finally {
        i18n.language = 'en';
      }
    }
  });
  it('TR: hedefsiz ilerleme "HENÜZ DEĞİL / 12" (R-durum)', async () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    i18n.language = 'tr';
    try {
      mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
      mockYanitlar['GET /daily-challenge/status'] = { data: DURUM };
      const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
      expect(metin(r, 'gunluk-ilerleme-sayi')).toBe('HENÜZ DEĞİL / 12');
    } finally {
      i18n.language = 'en';
    }
  });
  it('çarpan ÇARPANDIR (0.5x, altın değil) · NOT YET / 12 · ray yok · teklif yok → oyna', async () => {
    mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
    mockYanitlar['GET /daily-challenge/status'] = { data: DURUM };
    const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    expect(metin(r, 'gunluk-carpan')).toBe('0.5x'); // KARAR 62 c: sonda x
    expect(metin(r, 'gunluk-modifier')).not.toContain('FIRE_ONLY');
    expect(metin(r, 'gunluk-modifier')).toContain('DAILY OP');
    expect(metin(r, 'gunluk-ilerleme-sayi')).toBe('NOT YET / 12');
    expect(metin(r, 'gunluk-hedefe-ulas')).toContain('Reach 12 chains today');
    expect(metin(r, 'gunluk-geri-sayim')).toMatch(/^0[45]:\d\d:\d\d$/);
    expect(var_(r, 'gunluk-hafta')).toBe(false);
    expect(var_(r, 'gunluk-oyna')).toBe(true);
    expect(var_(r, 'gunluk-pozisyon')).toBe(false);
  });

  it('×1 rozet basmaz · hedef 0 satır basmaz · ray + teklif sunucudan gelince', async () => {
    const mod1 = { ...MOD, bonusMultiplier: 1, targetScore: 0 };
    mockYanitlar['GET /daily-challenge/today'] = {
      data: { ...GOREV, modifier: mod1, upcoming: [{ date: '2026-10-02', modifier: { ...MOD, id: 'NO_DASH', title: 'No Dash' } }], marketOffer: { coin: 'ETH', side: 'ATTACK', direction: 'LONG', sizeP1x: 100, leverage: 3 } },
    };
    mockYanitlar['GET /daily-challenge/status'] = { data: { ...DURUM, modifier: mod1 } };
    const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    expect(var_(r, 'gunluk-carpan')).toBe(false);
    expect(var_(r, 'gunluk-hedef')).toBe(false);
    expect(metin(r, 'gunluk-hafta')).toContain('No Dash');
    expect(metin(r, 'gunluk-hafta')).toContain('THU');
    expect(var_(r, 'gunluk-pozisyon')).toBe(true);
    expect(var_(r, 'gunluk-oyna-baglanti')).toBe(true);
  });

  it('claim akışı: POST → tören (ilk tahsil, hesap kapsamlı) → durum yeniden okunur → alındı', async () => {
    mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
    let tahsil = false;
    mockYanitlar['GET /daily-challenge/status'] = () => ({ data: { ...DURUM, currentChain: 12, hasMet: true, claimed: tahsil } });
    mockYanitlar['POST /daily-challenge/claim'] = () => {
      tahsil = true;
      return { data: { success: true, alreadyClaimed: false, rewardP1x: 50, newP1xBalance: '1050' } };
    };
    const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    expect(metin(r, 'gunluk-tahsil')).toBe('CLAIM $0.50'); // iOS dalga-8: 50 P1X ÷100 (h.34), şablon `CLAIM %@`
    await bas(r, 'gunluk-tahsil');
    expect(mockCagrilar.filter(c => c.yol === '/daily-challenge/claim')).toHaveLength(1);
    expect(metin(r, 'ilerleme-toren-baslik')).toBe('Daily Champion');
    expect(await AsyncStorage.getItem('hk.u-test.dailyChallengeFirstClaimEver')).toBe('true');
    expect(metin(r, 'gunluk-alindi')).toContain('+$0.50');
    expect(metin(r, 'gunluk-alindi')).not.toContain('P1X');
  });

  it('claim HATASI düğmenin dibinde (ölü kod değil)', async () => {
    mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
    mockYanitlar['GET /daily-challenge/status'] = { data: { ...DURUM, currentChain: 12, hasMet: true } };
    mockYanitlar['POST /daily-challenge/claim'] = { error: { status: 500, message: 'down' } };
    const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    await bas(r, 'gunluk-tahsil');
    expect(var_(r, 'gunluk-tahsil-hata')).toBe(true);
    expect(useTorenKuyrugu.getState().kuyruk).toHaveLength(0);
  });

  // KARAR 53 (d/e) · iOS `DailyChallengeView` (eee94bd6) `SKOdulDuvari(kaynak: "daily_challenge")`:
  // hedef tuttu ama sunucu toplamayı reddedecek → CLAIM çizilmez, duvar; dokunuş light his → bağlama sheet'i.
  it('ödül duvarı: hedef tuttu + rewardEligible false → CLAIM yok, duvar → light his + bağlama sheet, POST yok', async () => {
    const hisCasusu = jest.spyOn(kabukHis, 'his');
    mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
    mockYanitlar['GET /daily-challenge/status'] = { data: { ...DURUM, currentChain: 12, hasMet: true, rewardEligible: false } };
    const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    expect(var_(r, 'gunluk-tahsil')).toBe(false);
    expect(metin(r, 'sk-odul-duvari-daily_challenge')).toBe('You can keep playing. Connect your account with Apple or Google to collect.');
    expect(var_(r, 'sk-hesap-bagla')).toBe(false);
    hisCasusu.mockClear();
    await bas(r, 'sk-odul-duvari-daily_challenge');
    expect(hisCasusu.mock.calls).toEqual([['light']]);
    expect(var_(r, 'sk-hesap-bagla')).toBe(true);
    expect(mockCagrilar.filter(c => c.yol === '/daily-challenge/claim')).toHaveLength(0);
    hisCasusu.mockRestore();
  });

  it('ödül duvarı şart emekten ÖNCE: hedefe ulaşılmadı + rewardEligible false → hedef satırı + duvar', async () => {
    mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
    mockYanitlar['GET /daily-challenge/status'] = { data: { ...DURUM, rewardEligible: false } };
    const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    expect(metin(r, 'gunluk-hedefe-ulas')).toContain('Reach 12 chains today');
    expect(var_(r, 'sk-odul-duvari-daily_challenge')).toBe(true);
  });

  it('ödül duvarı yalnız açık false: alan yok (eski sunucu) ya da true → duvar yok, CLAIM var; alındıysa duvar yok', async () => {
    mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
    mockYanitlar['GET /daily-challenge/status'] = { data: { ...DURUM, currentChain: 12, hasMet: true, rewardEligible: true } };
    let r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    expect(var_(r, 'sk-odul-duvari-daily_challenge')).toBe(false);
    expect(var_(r, 'gunluk-tahsil')).toBe(true);
    act(() => r.unmount());
    useGunlukDurumu.getState().sifirla();
    mockYanitlar['GET /daily-challenge/status'] = { data: { ...DURUM, currentChain: 12, hasMet: true, claimed: true, rewardEligible: false } };
    r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    expect(var_(r, 'sk-odul-duvari-daily_challenge')).toBe(false);
    expect(var_(r, 'gunluk-alindi')).toBe(true);
  });

  it('görev okunamadı → hata kartı + yeniden dene (uydurma modifier yok)', async () => {
    mockYanitlar['GET /daily-challenge/today'] = { error: { status: 503, message: 'x' } };
    const r = await kur(ILERLEME_ROTALARI.dailyChallenge);
    expect(var_(r, 'gunluk-hata')).toBe(true);
    expect(var_(r, 'gunluk-modifier')).toBe(false);
    mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
    await bas(r, 'gunluk-yeniden');
    expect(var_(r, 'gunluk-modifier')).toBe(true);
  });
});

const TALLY = {
  strokes: 70,
  events: [
    { family: 'chain', subject: '1', strokes: 10 },
    { family: 'chain', subject: '10', strokes: 20 },
    { family: 'gild', subject: 'X', strokes: 30 },
    { family: 'relic', subject: 'R', strokes: 10 },
  ],
  drawn: [{ knot: 1, sigilId: 'one-stroke', drawnAt: '2026-09-30T00:00:00Z' }],
  ceiling: 1000,
  knots: [10, 30, 60, 100, 200, 350, 600, 1000],
};

describe('ACHIEVEMENTS + THE TALLY', () => {
  it('veri yok: — / 22 (açık sayısı bilinmiyor) · kasa cevap vermezse "DID NOT ANSWER" (sıfır yok) · taban KURULMAZ', async () => {
    mockYanitlar['GET /intel/progress'] = { error: { status: 500, message: 'x' } };
    const r = await kur(ILERLEME_ROTALARI.achievements);
    // Hiçbir kaynak okunmadı: açık sayısı BİLİNMİYOR → "—" (NOT YET bir sıfır iddiasıdır).
    expect(metin(r, 'basarim-sayac')).toBe('— / 22 unlocked');
    expect(metin(r, 'basarim-cip-hepsi')).toContain('—');
    expect(metin(r, 'basarim-cip-hepsi')).not.toContain('TO 22');
    expect(metin(r, 'basarim-izgara')).not.toMatch(/TO \d/);
    expect(metin(r, 'basarim-izgara')).toContain('—');
    expect(metin(r, 'tally-kayit')).toBe('THE COUNT DID NOT ANSWER');
    expect(var_(r, 'tally-sayi')).toBe(false);
    expect(var_(r, 'basarim-streak-3-kilitli')).toBe(true);
    expect(await AsyncStorage.getItem('hk.u-test.achievement.baseline.v1')).toBeNull();
  });

  it('veri: rozetler longestStreak/longestChainCount/envanterden · tally çekim → POST + yeniden okuma', async () => {
    mockYanitlar['GET /intel/progress'] = { data: { ...ILERLEME, currentStreak: 0, longestStreak: 31, longestChainCount: 9, bestPeakAps: 29.5, lastActiveDate: BUGUN } };
    mockYanitlar['GET /tally'] = { data: TALLY };
    mockYanitlar['POST /tally/draw'] = { data: { drawn: true, replayed: false, knot: 2, sigilId: 'the-gate' } };
    mockKalemler.data = { pages: [{ data: [{ itemCode: 'GOLD', availableQuantity: 999, level: 0 }] }] };
    mockCuzdan.data = { usdBalance: '0' };
    const r = await kur(ILERLEME_ROTALARI.achievements);
    expect(var_(r, 'basarim-streak-30-acik')).toBe(true);
    expect(var_(r, 'basarim-streak-100-kilitli')).toBe(true);
    expect(var_(r, 'basarim-combat-chains-10-yakin')).toBe(true); // 9/10 → %90
    expect(var_(r, 'basarim-combat-aps-30-yakin')).toBe(true); // 29,5 AŞAĞI → 29
    expect(var_(r, 'basarim-wealth-gold-1k-yakin')).toBe(true);
    // streak-3/7/30 · ilk Omegatsu · collector-100 (999 kalem)
    expect(metin(r, 'basarim-sayac')).toBe('5 / 22 unlocked');
    expect(metin(r, 'tally-sayi')).toBe('TALLY 70');
    expect(var_(r, 'tally-dugum-1-cekildi')).toBe(true);
    expect(var_(r, 'tally-dugum-2-bekliyor')).toBe(true);
    expect(var_(r, 'tally-dugum-4-kilitli')).toBe(true);
    expect(var_(r, 'tally-toplam-notu')).toBe(false);
    await bas(r, 'tally-cek-2');
    expect(mockCagrilar.filter(c => c.yol === '/tally/draw')).toEqual([{ m: 'POST', yol: '/tally/draw', govde: { knot: 2 } }]);
    expect(mockCagrilar.filter(c => c.yol === '/tally').length).toBeGreaterThanOrEqual(2);
    // İlk hesap SESSİZ taban: zaten açık rozetler tören patlatmaz; tally çekimi patlatır.
    expect(useTorenKuyrugu.getState().kuyruk.map(x => x.id)).toEqual(['tally-knot-2']);
    expect(await AsyncStorage.getItem('hk.u-test.achievement.baseline.v1')).toBe('true');
  });

  it('tally a11y: her düğüm iOS `dugumSesi` etiketi + çekim ipucu, EN + TR (Blok 130)', async () => {
    const etiket = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id)[0]?.props.accessibilityLabel;
    // İpucu HOST düğümde ölçülür (Bas'ın Pressable'a geçirdiği; sarmalayıcının prop'u değil).
    const ipucu = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
      r.root.findAll(n => n.props.testID === id && typeof n.type === 'string')[0]?.props.accessibilityHint;
    const i18n = jest.requireMock('i18next') as { language: string };
    const beklenen = {
      en: {
        'tally-dugum-1-cekildi': 'ONE STROKE, in the cabinet',
        'tally-dugum-2-bekliyor': 'THE GATE, waiting to be drawn',
        'tally-dugum-3-bekliyor': 'GILT STROKE, waiting to be drawn',
        'tally-dugum-6-kilitli': 'THE PATIENT HAND, locked, at 350',
        'tally-dugum-4-kilitli': 'THE SHELF, locked, at 100',
        'tally-dugum-8-kilitli': 'THE FULL TALLY, locked, at 1000',
        ipucu: 'Draws THE GATE into the cabinet',
      },
      tr: {
        'tally-dugum-1-cekildi': 'ONE STROKE, dolapta',
        'tally-dugum-2-bekliyor': 'THE GATE, çekilmeyi bekliyor',
        'tally-dugum-3-bekliyor': 'GILT STROKE, çekilmeyi bekliyor',
        'tally-dugum-6-kilitli': "THE PATIENT HAND, kilitli, 350'de",
        'tally-dugum-4-kilitli': "THE SHELF, kilitli, 100'de",
        'tally-dugum-8-kilitli': "THE FULL TALLY, kilitli, 1000'de",
        ipucu: 'THE GATE nişanını dolaba çeker',
      },
    } as const;
    for (const dil of ['en', 'tr'] as const) {
      i18n.language = dil;
      try {
        mockYanitlar['GET /intel/progress'] = { data: ILERLEME };
        mockYanitlar['GET /tally'] = { data: TALLY };
        const r = await kur(ILERLEME_ROTALARI.achievements);
        const { ipucu: beklenenIpucu, ...dugumler } = beklenen[dil];
        for (const [id, metinBeklenen] of Object.entries(dugumler)) {
          expect([dil, id, etiket(r, id)]).toEqual([dil, id, metinBeklenen]);
          expect(bul(r, id)[0]?.props.accessible).toBe(true);
          expect(bul(r, id)[0]?.props.accessibilityRole).toBe('text');
        }
        expect(ipucu(r, 'tally-cek-2')).toBe(beklenenIpucu);
      } finally {
        i18n.language = 'en';
      }
    }
  });

  it('tally a11y: önce özet, ayrıntı istenince — hat kap, özet üst satır, "düğüm N / 8" gizli, EN + TR (KARAR 87, Blok 138)', async () => {
    // iOS 132 `hatBlogu`: kap `.contain` · üst satır `.ignore` + `sesliCumle` · düğümler ayrı · tekrar satırı gizli.
    const host = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
      r.root.findAll(n => n.props.testID === id && typeof n.type === 'string')[0]?.props;
    const i18n = jest.requireMock('i18next') as { language: string };
    // KARAR 87 (e) (iOS 143 `sesliCumle`): yalnız karar bilgisi — çetele · sonraki düğüm · bekleyen nişan;
    // "düğüm N / 8" düşer, kanal cümlesi özetin ipucudur.
    const ozet = {
      en: 'Tally 70, next knot at 100, 2 sigils waiting',
      tr: 'Çetele 70, sonraki düğüm 100, 2 nişan bekliyor',
    } as const;
    const kanal = {
      en: 'Everything on this wall comes from the chamber: chains, gilt pieces, earned relics, finished lines. Nothing else writes here.',
      tr: 'Bu duvardaki her şey odadan gelir: zincirler, yaldızlı parçalar, kazanılmış her relic, tamamlanmış hatlar. Başka hiçbir şey buraya yazmaz.',
    } as const;
    for (const dil of ['en', 'tr'] as const) {
      i18n.language = dil;
      try {
        mockYanitlar['GET /intel/progress'] = { data: ILERLEME };
        mockYanitlar['GET /tally'] = { data: TALLY };
        const r = await kur(ILERLEME_ROTALARI.achievements);
        // Kap: kendisi odak DEĞİL (Android'de `accessible` ebeveyn çocukları yutar).
        const hat = host(r, 'tally-hat');
        expect([dil, hat?.accessible, hat?.accessibilityLabel]).toEqual([dil, undefined, undefined]);
        // İlk odak özet: üst satır tek öğe.
        const ust = host(r, 'tally-ozet');
        expect([dil, ust?.accessible, ust?.accessibilityLabel]).toEqual([dil, true, ozet[dil]]);
        // Kanal cümlesi özetin İPUCU (iOS `.accessibilityHint(tally.channel)`; TalkBack duraklamadan sonra okur).
        expect([dil, ust?.accessibilityHint]).toEqual([dil, kanal[dil]]);
        // Özet hatta TEK kez (kap ya da başka bir öğe tekrarlamaz).
        expect(r.root.findAll(n => typeof n.type === 'string' && n.props.accessibilityLabel === ozet[dil])).toHaveLength(1);
        // Sekiz düğüm ayrı odak, özetten SONRA (ağaç sırası).
        const sira = r.root
          .findAll(n => typeof n.type === 'string' && typeof n.props.testID === 'string' && /^tally-(ozet|dugum-\d)/.test(n.props.testID))
          .map(n => n.props.testID as string);
        expect(sira[0]).toBe('tally-ozet');
        expect(sira.filter(id => id.startsWith('tally-dugum-'))).toHaveLength(8);
        // "DÜĞÜM N / 8" satırı özetin tekrarı → TalkBack ve VoiceOver'dan gizli.
        const tekrar = host(r, 'tally-dugum-satiri');
        expect([dil, tekrar?.accessibilityElementsHidden, tekrar?.importantForAccessibility]).toEqual([dil, true, 'no-hide-descendants']);
      } finally {
        i18n.language = 'en';
      }
    }
  });

  it('tally özeti (KARAR 87 e, iOS 143): EN tekil/çoğul nişan · 0 nişanda yan cümle YOK · tavanda "hat biter", EN + TR', () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    const defter = (strokes: number, cekilen: number[]) => ({
      strokes,
      events: [{ family: 'chain', subject: '1', strokes }],
      drawn: cekilen.map(knot => ({ knot, sigilId: 'one-stroke', drawnAt: '2026-09-30T00:00:00Z' })),
      ceiling: 1000,
      knots: [10, 30, 60, 100, 200, 350, 600, 1000],
    });
    const durumlar = [
      { d: defter(70, [1]), en: 'Tally 70, next knot at 100, 2 sigils waiting', tr: 'Çetele 70, sonraki düğüm 100, 2 nişan bekliyor' },
      { d: defter(30, [1]), en: 'Tally 30, next knot at 60, 1 sigil waiting', tr: 'Çetele 30, sonraki düğüm 60, 1 nişan bekliyor' },
      { d: defter(10, [1]), en: 'Tally 10, next knot at 30', tr: 'Çetele 10, sonraki düğüm 30' },
      { d: defter(1200, [1, 2, 3, 4, 5, 6, 7, 8]), en: 'Tally 1200, the line ends at 1000, the count does not', tr: "Çetele 1200, hat 1000'de biter, sayım bitmez" },
    ];
    for (const dil of ['en', 'tr'] as const) {
      i18n.language = dil;
      try {
        for (const x of durumlar) {
          let r!: ReactTestRenderer.ReactTestRenderer;
          ReactTestRenderer.act(() => {
            r = ReactTestRenderer.create(<TallySeridi defter={x.d as never} okunuyor={false} cek={() => {}} />);
          });
          const ust = r.root.findAll(n => n.props.testID === 'tally-ozet' && typeof n.type === 'string')[0]?.props;
          expect([dil, x.d.strokes, ust?.accessibilityLabel]).toEqual([dil, x.d.strokes, x[dil]]);
          r.unmount();
        }
      } finally {
        i18n.language = 'en';
      }
    }
  });

  it('a11y sayaç: zincir + başarım rozeti TalkBack\'te ekranın dilinde (iOS 132 `a11y.*`, Blok 138)', async () => {
    const etiket = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
      r.root.findAll(n => n.props.testID === id && typeof n.type === 'string')[0]?.props.accessibilityLabel;
    // Rozet kartının içindeki ilerleme sözü (kartın host çocukları).
    const rozet = (r: ReactTestRenderer.ReactTestRenderer, id: string): string[] =>
      bul(r, id)[0]?.findAll(n => typeof n.type === 'string' && typeof n.props.accessibilityLabel === 'string').map(n => n.props.accessibilityLabel) ?? [];
    const i18n = jest.requireMock('i18next') as { language: string };
    const beklenen = {
      en: { zincirSifir: 'No chains yet, target 12', zincir: '3 of 12 chains', rozet: '9 of 10', rozetSifir: 'Not started, target 1' },
      tr: { zincirSifir: 'Henüz zincir yok, hedef 12', zincir: "12 zincirin 3'ü", rozet: '9, hedef 10', rozetSifir: 'Başlamadı, hedef 1' },
    } as const;
    for (const dil of ['en', 'tr'] as const) {
      i18n.language = dil;
      try {
        mockYanitlar['GET /daily-challenge/today'] = { data: GOREV };
        mockYanitlar['GET /daily-challenge/status'] = { data: DURUM };
        let r = await kur(ILERLEME_ROTALARI.dailyChallenge);
        expect([dil, etiket(r, 'gunluk-ilerleme-sayi')]).toEqual([dil, beklenen[dil].zincirSifir]);
        mockYanitlar['GET /daily-challenge/status'] = { data: { ...DURUM, currentChain: 3 } };
        r = await kur(ILERLEME_ROTALARI.dailyChallenge);
        expect([dil, etiket(r, 'gunluk-ilerleme-sayi')]).toEqual([dil, beklenen[dil].zincir]);

        mockYanitlar['GET /intel/progress'] = { data: { ...ILERLEME, currentStreak: 0, longestStreak: 31, longestChainCount: 9, bestPeakAps: 29.5, lastActiveDate: BUGUN } };
        mockYanitlar['GET /tally'] = { data: TALLY };
        mockKalemler.data = { pages: [{ data: [{ itemCode: 'GOLD', availableQuantity: 999, level: 0 }] }] };
        mockCuzdan.data = { usdBalance: '0' };
        r = await kur(ILERLEME_ROTALARI.achievements);
        expect([dil, rozet(r, 'basarim-combat-chains-10-yakin')]).toEqual([dil, [beklenen[dil].rozet]]);
        expect([dil, rozet(r, 'basarim-forge-first-kilitli')]).toEqual([dil, [beklenen[dil].rozetSifir]]);
      } finally {
        i18n.language = 'en';
      }
    }
  });

  it('kategori çipi süzer', async () => {
    mockYanitlar['GET /intel/progress'] = { data: ILERLEME };
    const r = await kur(ILERLEME_ROTALARI.achievements);
    await bas(r, 'basarim-cip-wealth');
    for (const id of ['wealth-p1x-1m', 'wealth-p1x-1b', 'wealth-gold-1k']) expect(var_(r, `basarim-${id}-kilitli`)).toBe(true);
    for (const id of ['streak-3', 'combat-chains-10', 'forge-first', 'collector-100']) expect(var_(r, `basarim-${id}-kilitli`)).toBe(false);
  });
});

describe('REWARDS', () => {
  it('boş + sezon KAPALI → kapı LFA', async () => {
    mockYanitlar['GET /rewards/campaigns/active'] = { data: [] };
    mockYanitlar['GET /season/home'] = { data: { available: false } };
    const r = await kur(ILERLEME_ROTALARI.rewards);
    expect(var_(r, 'oduller-bos')).toBe(true);
    expect(var_(r, 'oduller-kapi-lfa')).toBe(true);
    await bas(r, 'oduller-kapi-lfa');
    expect(var_(r, 'hedef-lfa')).toBe(true);
  });
  it('boş + sezon AÇIK → kapı Highway Pass: A-19 SkSezonHighwayPass (RN-2; boş kök değil)', async () => {
    mockYanitlar['GET /rewards/campaigns/active'] = { data: [] };
    mockYanitlar['GET /season/home'] = { data: { available: true } };
    const r = await kur(ILERLEME_ROTALARI.rewards);
    expect(var_(r, 'oduller-kapi-sezon')).toBe(true);
    await bas(r, 'oduller-kapi-sezon');
    expect(var_(r, 'hedef-bos-kok')).toBe(false);
    expect(var_(r, 'hedef-sezon-highway-pass')).toBe(true);
  });
  it('kampanya: tutar kısaltılmaz · "TO 500" · bitti etiketi', async () => {
    mockYanitlar['GET /rewards/campaigns/active'] = {
      data: [{ id: 'k1', name: 'First Riders', type: 'FIRST_N_USERS', isActive: true, totalPotentialRewardUsd: '1500.00', maxParticipants: 500, currentParticipants: 0, durationDays: 0 }],
    };
    const r = await kur(ILERLEME_ROTALARI.rewards);
    expect(metin(r, 'kampanya-k1-odul')).toBe('$15.00'); // 1.500 P1X, kısaltılmaz
    expect(metin(r, 'kampanya-k1-katilim')).toBe('TO 500');
    expect(metin(r, 'kampanya-k1')).not.toContain('DURATION');
    expect(metin(r, 'kampanya-k1')).toContain('ACTIVE');
  });
  it('okunamadı ≠ boş: hata varken "No Active Rewards" iddiası çizilmez', async () => {
    mockYanitlar['GET /rewards/campaigns/active'] = { error: { status: 403, message: 'forbidden' } };
    const r = await kur(ILERLEME_ROTALARI.rewards);
    expect(var_(r, 'oduller-hata')).toBe(true);
    expect(var_(r, 'oduller-bos')).toBe(false);
  });
});

describe('rotalar.ts — A-13 sözleşmesi', () => {
  // sk-rn-sk-streak (iOS 9a1a34fe): beşinci yol `skStreak` — SK › STREAK sayfası (SK 🔥 + çekmece).
  it('beş yol, hepsi sözleşmede ve TABANDA boş kök (devralma yok)', () => {
    expect(Object.keys(rotalar.yollar).sort()).toEqual(['achievements', 'dailyChallenge', 'rewards', 'skStreak', 'streakHub']);
    expect(rotalar.devralir).toBeUndefined();
    for (const y of Object.keys(rotalar.yollar)) {
      expect(SK_YOLLAR).toContain(y);
      expect('bos' in (YOL_TABANI as Record<string, object>)[y]).toBe(true);
    }
  });
  it('kayıt denetimi temiz (çift yol/ekran yok, kabuk adı alınmadı, kopuk rota yok)', () => {
    expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
    expect(skGruplari().ilerleme).toBe(rotalar);
  });
  it('bindirilmiş tablo beş yolu gerçek ekrana açar', () => {
    expect(rnHedefi('streakHub')).toEqual({ rota: ILERLEME_ROTALARI.streakHub });
    expect(rnHedefi('dailyChallenge')).toEqual({ rota: ILERLEME_ROTALARI.dailyChallenge });
    expect(rnHedefi('achievements')).toEqual({ rota: ILERLEME_ROTALARI.achievements });
    expect(rnHedefi('rewards')).toEqual({ rota: ILERLEME_ROTALARI.rewards });
    expect(rnHedefi('skStreak')).toEqual({ rota: ILERLEME_ROTALARI.skStreak });
  });
});

describe('StarfieldBackdrop tohumu', () => {
  it('iOS `Star.init(index:)` karıştırıcısıyla aynı (bağımsız UInt64 hesabı)', () => {
    // Python ile ayrıca hesaplandı: ((h>>33)&0x7FFFFFFF)/0x7FFFFFFF, 64 bit sarma.
    const { yildizTohumu } = require('../ortak');
    expect([1, 2, 3, 4].map(s => yildizTohumu(0, s))).toEqual([0.6115191856452818, 0.37297336867683256, 0.02834316903182453, 0.7459467378193264]);
    expect([1, 2, 3, 4].map(s => yildizTohumu(69, s))).toEqual([0.18420063293734595, 0.5169448594175954, 0.9178291079205596, 0.19675131989491698]);
    expect(yildizTohumu(7, 3)).toBe(0.14856865915868833);
  });
});
