/**
 * DAILY QUESTS şeridi (kuyruk a8; iOS 9c31896f `QuestStripView` + `QuestHomeViewModel`).
 * Sahte olan YALNIZ ağ katmanı (`apiClient`) ve yan kanallar (notice sheet, sorgu
 * önbelleği, bağlama sheet'i, gezinme). Ölçülen: üç hâl (sıfır iz · boş pano · görevler),
 * ZERO LAW, satır sağının beş dalı, GO yalnız bilinen metric, ödül duvarı, claim akışı
 * (POST → kutlama → yeniden okuma), hata dalları, EN + TR metinleri, DAILY QUESTS yolu.
 */
import React from 'react';
import { Text } from 'react-native';

type Yanit = { data?: unknown; error?: { status?: number; message: string; code?: string } };
const mockYanitlar: Record<string, Yanit | ((govde?: unknown) => Yanit)> = {};
const mockCagrilar: Array<{ m: string; yol: string; govde?: unknown }> = [];
const mockCevap = (m: string, yol: string, govde?: unknown): Promise<Yanit> => {
  mockCagrilar.push({ m, yol, govde });
  const y = mockYanitlar[`${m} ${yol}`];
  return Promise.resolve(typeof y === 'function' ? y(govde) : y ?? { error: { status: 404, message: 'yok' } });
};
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => mockCevap('GET', yol),
    post: (yol: string, govde?: unknown) => mockCevap('POST', yol, govde),
  },
}));
const mockNotice = jest.fn();
jest.mock('../../src/store/sheetStore', () => ({ SheetAPI: { open: (...a: unknown[]) => mockNotice(...a) } }));
const mockBayat = jest.fn();
jest.mock('../../src/providers/QueryProvider', () => ({ queryClient: { invalidateQueries: (...a: unknown[]) => mockBayat(...a) } }));
const mockGit = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockGit }),
}));
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));
jest.mock('../../src/sk/hesap/SkHesapBaglaSheet', () => {
  const { View: V } = require('react-native');
  return { SkHesapBaglaSheet: ({ acik }: { acik: boolean }) => (acik ? <V testID="hesap-bagla-sheet" /> : null) };
});

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import QuestStrip, { GO_HEDEFI } from '../../src/screens/ActivityScreen/components/QuestStrip';
import { useQuestDurumu, gorevlerAcik, QUEST_CIPASI, QUEST_KUTLAMA_MS } from '../../src/store/questStore';
import { questHomeCoz } from '../../src/services/quest/quest.service';
import { SifirYasasi } from '../../src/sk/sifir/sifir';
import { rotalar } from '../../src/sk/ekranlar/gorev/rotalar';
import { BOS_KOK_ROTASI, kayitDenetimi, skGruplari } from '../../src/sk/ekranlar/kayit';
import { YOL_TABANI, rnHedefi, yolTablosu } from '../../src/sk/kabuk/yol';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const GOREV = (o: Record<string, unknown>) => ({
  code: 'Q1',
  title: 'Close a trade',
  metric: 'TRADE_COMPLETE',
  target: 5,
  progress: 0,
  completed: false,
  claimed: false,
  rewardGold: 50,
  rewardItems: [],
  ...o,
});
const EV = (o: Record<string, unknown> = {}) => ({ available: true, serverNow: '2026-10-08T10:00:00.000Z', dayKey: '2026-10-08', ...o });

const agaclar: ReactTestRenderer.ReactTestRenderer[] = [];
beforeEach(() => {
  for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
  mockCagrilar.length = 0;
  mockNotice.mockReset();
  mockBayat.mockReset();
  mockGit.mockReset();
  useQuestDurumu.setState({ home: undefined, claimingCode: undefined, justClaimedCode: undefined, hesapBaglaAcik: false, sonOkuma: undefined });
});
afterEach(async () => {
  act(() => agaclar.splice(0).forEach(a => a.unmount()));
  await i18next.changeLanguage('en');
});

const bekle = async (n = 4) => {
  for (let i = 0; i < n; i++) await act(async () => { await Promise.resolve(); });
};
const kur = async () => {
  let a!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    a = ReactTestRenderer.create(<QuestStrip />);
  });
  agaclar.push(a);
  await bekle();
  return a;
};
const metinler = (a: ReactTestRenderer.ReactTestRenderer): string[] =>
  a.root.findAllByType(Text).map(t => [t.props.children].flat(5).filter(x => typeof x === 'string' || typeof x === 'number').join(''));
const var_ = (a: ReactTestRenderer.ReactTestRenderer, id: string) => a.root.findAll(n => n.props.testID === id).length > 0;
const bas = async (a: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const d = a.root.findAll(n => n.props.testID === id && typeof n.props.onPress === 'function')[0];
  await act(async () => { d.props.onPress(); });
  await bekle();
};

describe('sıfır iz (dark-launch, KARAR 61)', () => {
  it('available:false → hiçbir şey çizilmez, yalnız /quests/home okunur', async () => {
    mockYanitlar['GET /quests/home'] = { data: { available: false, serverNow: '2026-10-08T10:00:00.000Z' } };
    const a = await kur();
    expect(a.toJSON()).toBeNull();
    expect(mockCagrilar.map(c => `${c.m} ${c.yol}`)).toEqual(['GET /quests/home']);
    expect(useQuestDurumu.getState().home?.available).toBe(false);
  });
  it('okunamadı (HTTP hata / bozuk gövde) → yine sıfır iz; boş liste uydurulmaz', async () => {
    mockYanitlar['GET /quests/home'] = { error: { status: 500, message: 'x' } };
    expect((await kur()).toJSON()).toBeNull();
    expect(useQuestDurumu.getState().home).toBeUndefined();
    useQuestDurumu.setState({ sonOkuma: undefined });
    mockYanitlar['GET /quests/home'] = { data: { available: true, serverNow: 'x', quests: [{ code: 'Q1' }] } };
    expect((await kur()).toJSON()).toBeNull();
    expect(useQuestDurumu.getState().home).toBeUndefined();
  });
  it('gorevlerAcik: yalnız açık true', () => {
    expect(gorevlerAcik(undefined)).toBe(false);
    expect(gorevlerAcik({ available: false, serverNow: 'x' })).toBe(false);
    expect(gorevlerAcik({ available: true, serverNow: 'x' })).toBe(true);
  });
  it('fetchIfStale 60 sn içinde ikinci okuma yapmaz', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: [] }) };
    await kur();
    await kur();
    expect(mockCagrilar.filter(c => c.yol === '/quests/home')).toHaveLength(1);
  });
});

describe('boş pano (açık, bugün görev yok)', () => {
  it('eyebrow + ZERO LAW sözü + sebep satırı + sayaç (sıfır izle aynı görünmez)', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: [] }) };
    const a = await kur();
    expect(var_(a, 'quest-serit-bos')).toBe(true);
    const m = metinler(a);
    expect(m).toContain('DAILY QUESTS');
    expect(m).toContain(SifirYasasi.notYet);
    expect(m).toContain('No ops today — the board reopens 00:00 UTC.');
    expect(m).toContain('NEXT BOARD');
    expect(var_(a, 'quest-kadans-sure')).toBe(true);
    expect(m.join(' ')).not.toMatch(/\b0\s*\//);
  });
  it('quests alanı hiç yoksa da boş pano (iOS `quests == nil` dalı)', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV() };
    expect(var_(await kur(), 'quest-serit-bos')).toBe(true);
  });
});

describe('görevler', () => {
  const UC = [
    GOREV({}),
    GOREV({ code: 'Q2', title: 'Drop in LFA', metric: 'LFA_DROP', target: 3, progress: 3, completed: true, rewardGold: 30, line: 'Any tier' }),
    GOREV({ code: 'Q3', title: 'Mystery', metric: 'SOMETHING_NEW', target: 10, progress: 4, rewardGold: 20 }),
  ];

  it('satırlar, NOT YET sayaç, TO N halka, n/N halka, CLAIM yalnız tamam olanda, GO yalnız bilinen metric', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: UC }) };
    const a = await kur();
    const m = metinler(a);
    expect(m).toContain('DAILY QUESTS');
    expect(m).toContain(SifirYasasi.notYet); // hiç alınmamış: rakam değil söz
    expect(m.join(' ')).not.toMatch(/(^|\s)0\/3/);
    expect(m).toContain(SifirYasasi.toTarget(5));
    expect(m).toContain('4/10');
    expect(m).toContain('Any tier');
    expect(m).toContain('CLAIM +30g');
    expect(var_(a, 'quest-claim-Q2')).toBe(true);
    expect(var_(a, 'quest-claim-Q1')).toBe(false);
    expect(var_(a, 'quest-go-Q1')).toBe(true);
    expect(var_(a, 'quest-go-Q3')).toBe(false); // bilinmeyen metric → tuş çizilmez
    expect(m).toContain('+50g'); // ödül etiketi GO'yla birlikte durur
    expect(m).toContain('+20g'); // GO'suz satırda da ödül görünür
    expect(var_(a, 'sk-odul-duvari-quests')).toBe(false);
  });

  it('GO: OMEGATSU_COMPLETE/LFA_DROP → LFA play · TRADE_COMPLETE → trade (tek yol tablosu)', async () => {
    expect(GO_HEDEFI).toEqual({ OMEGATSU_COMPLETE: 'lfaPlay', LFA_DROP: 'lfaPlay', TRADE_COMPLETE: 'trade' });
    mockYanitlar['GET /quests/home'] = {
      data: EV({ quests: [GOREV({}), GOREV({ code: 'Q4', metric: 'OMEGATSU_COMPLETE' })] }),
    };
    const a = await kur();
    await bas(a, 'quest-go-Q1');
    await bas(a, 'quest-go-Q4');
    expect(mockGit.mock.calls.map(c => c[0])).toEqual([
      (rnHedefi('trade') as { rota: string }).rota,
      (rnHedefi('lfaPlay') as { rota: string }).rota,
    ]);
    expect(mockGit.mock.calls.map(c => c[0])).toEqual(['ModulePro', 'LFAMiniScreen']);
  });

  it('biri alındıysa sayaç n/N + DONE; hepsi alındıysa ✓ CLEARED + NEXT BOARD, sayaç yok', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: [GOREV({ claimed: true, completed: true, progress: 5 }), UC[1], UC[2]] }) };
    let a = await kur();
    expect(metinler(a)).toContain('1/3');
    expect(metinler(a)).toContain('DONE');
    expect(var_(a, 'quest-bitti-Q1')).toBe(true);

    act(() => useQuestDurumu.setState({ home: undefined, sonOkuma: undefined }));
    mockYanitlar['GET /quests/home'] = {
      data: EV({ quests: [GOREV({ claimed: true, completed: true, progress: 5 }), GOREV({ code: 'Q2', claimed: true, completed: true })] }),
    };
    a = await kur();
    const m = metinler(a);
    expect(m).toContain('✓ CLEARED');
    expect(m).toContain('NEXT BOARD');
    expect(var_(a, 'quest-sayac')).toBe(false);
    expect(var_(a, 'quest-temiz')).toBe(true);
  });

  it('rewardEligible:false → CLAIM yok, soluk +Ng + uyarı, listenin altında ödül duvarı → bağlama sheet\'i', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV({ rewardEligible: false, quests: UC }) };
    const a = await kur();
    expect(var_(a, 'quest-claim-Q2')).toBe(false);
    expect(var_(a, 'quest-duvar-Q2')).toBe(true);
    expect(var_(a, 'sk-odul-duvari-quests')).toBe(true);
    expect(metinler(a)).toContain('You can keep playing. Connect your account with Apple or Google to collect.');
    expect(var_(a, 'hesap-bagla-sheet')).toBe(false);
    await bas(a, 'sk-odul-duvari-quests');
    expect(var_(a, 'hesap-bagla-sheet')).toBe(true);
  });

  it('rewardEligible yoksa (eski sunucu) açık sayılır; hepsi alındıysa duvar çizilmez', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: UC }) };
    expect(var_(await kur(), 'quest-claim-Q2')).toBe(true);
    act(() => useQuestDurumu.setState({ home: undefined, sonOkuma: undefined }));
    mockYanitlar['GET /quests/home'] = { data: EV({ rewardEligible: false, quests: [GOREV({ claimed: true, completed: true })] }) };
    expect(var_(await kur(), 'sk-odul-duvari-quests')).toBe(false);
  });
});

describe('claim akışı', () => {
  const TAMAM = GOREV({ code: 'Q2', metric: 'LFA_DROP', target: 3, progress: 3, completed: true, rewardGold: 30 });

  it('başarı: POST /quests/claim {code} → satır-içi kutlama +Ng (1,6 sn) → /quests/home yeniden okunur + cüzdan bayatlar', async () => {
    jest.useFakeTimers();
    try {
      let sayac = 0;
      mockYanitlar['GET /quests/home'] = () => {
        sayac += 1;
        return { data: EV({ quests: [sayac === 1 ? TAMAM : { ...TAMAM, claimed: true }] }) };
      };
      mockYanitlar['POST /quests/claim'] = { data: { claimed: true, reward: { gold: 30, items: [] } } };
      const a = await kur();
      await bas(a, 'quest-claim-Q2');
      expect(mockCagrilar.map(c => `${c.m} ${c.yol}`)).toEqual(['GET /quests/home', 'POST /quests/claim', 'GET /quests/home']);
      expect(mockCagrilar[1].govde).toEqual({ code: 'Q2' });
      expect(var_(a, 'quest-kutlama-Q2')).toBe(true);
      expect(metinler(a)).toContain('+30g');
      expect(mockBayat).toHaveBeenCalledWith({ queryKey: ['wallet'] });
      // iOS `asyncAfter(deadline: .now() + 1.6)` — süre literal: sabit kayarsa test de kayıp yeşil kalmasın.
      expect(QUEST_KUTLAMA_MS).toBe(1600);
      await act(async () => { jest.advanceTimersByTime(1610); });
      expect(var_(a, 'quest-kutlama-Q2')).toBe(false);
      expect(var_(a, 'quest-bitti-Q2')).toBe(true);
      expect(mockNotice).not.toHaveBeenCalled();
    } finally {
      jest.useRealTimers();
    }
  });

  it('bekleme: istek sürerken spinner, ikinci basış istek atmaz', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: [TAMAM] }) };
    let coz!: (y: Yanit) => void;
    const bekleyen = new Promise<Yanit>(r => { coz = r; });
    // `mockCevap` `Promise.resolve(...)` ile sarar: dönen söz benimsenir, istek açık kalır.
    mockYanitlar['POST /quests/claim'] = () => bekleyen as unknown as Yanit;
    const a = await kur();
    const d = a.root.findAll(n => n.props.testID === 'quest-claim-Q2' && typeof n.props.onPress === 'function')[0];
    await act(async () => { d.props.onPress(); });
    expect(var_(a, 'quest-claim-bekliyor-Q2')).toBe(true);
    await act(async () => { await useQuestDurumu.getState().claim('Q2'); });
    expect(mockCagrilar.filter(c => c.m === 'POST')).toHaveLength(1);
    await act(async () => { coz({ data: { claimed: false, alreadyClaimed: true } }); });
    await bekle();
    expect(var_(a, 'quest-claim-bekliyor-Q2')).toBe(false);
    expect(var_(a, 'quest-kutlama-Q2')).toBe(false); // alreadyClaimed: kutlama yok, yine tazelenir
    expect(mockCagrilar.filter(c => c.yol === '/quests/home')).toHaveLength(2);
  });

  it('hata: dürüst notice (ledger didn\'t answer), ödül yerinde; 403 ACCOUNT_LINK_REQUIRED → gate başlığı + bağlama sheet\'i', async () => {
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: [TAMAM] }) };
    mockYanitlar['POST /quests/claim'] = { error: { status: 500, message: 'boom' } };
    const a = await kur();
    await bas(a, 'quest-claim-Q2');
    expect(mockNotice).toHaveBeenCalledTimes(1);
    expect(mockNotice.mock.calls[0][1]).toMatchObject({
      title: "The ledger didn't answer",
      message: 'Your reward stands untouched — the claim holds. Try again in a moment.',
    });
    expect(var_(a, 'quest-claim-Q2')).toBe(true);
    expect(mockCagrilar.filter(c => c.yol === '/quests/home')).toHaveLength(1); // hata yenilemez

    mockYanitlar['POST /quests/claim'] = { error: { status: 403, message: 'link', code: 'ACCOUNT_LINK_REQUIRED' } };
    await bas(a, 'quest-claim-Q2');
    expect(mockNotice.mock.calls[1][1]).toMatchObject({
      title: 'The record must carry a name',
      message: 'Guest records can play, not collect. Link your account to claim.',
    });
    expect(var_(a, 'hesap-bagla-sheet')).toBe(true);
  });
});

describe('TR', () => {
  it('iOS TR metinleri: GÜNLÜK GÖREVLER · +Ng TOPLA · GİT · HENÜZ DEĞİL · SONRAKİ', async () => {
    await i18next.changeLanguage('tr');
    mockYanitlar['GET /quests/home'] = {
      data: EV({ quests: [GOREV({}), GOREV({ code: 'Q2', metric: 'LFA_DROP', progress: 3, target: 3, completed: true, rewardGold: 30 })] }),
    };
    const a = await kur();
    const m = metinler(a);
    expect(m).toContain('GÜNLÜK GÖREVLER');
    expect(m).toContain('+30g TOPLA');
    expect(m).toContain('GİT');
    expect(m).toContain(SifirYasasi.notYet);
    expect(SifirYasasi.notYet).toBe('HENÜZ DEĞİL');
    expect(m).toContain('HEDEF 5');
  });
  it('a11y: halka + sayaç TalkBack\'te ekranın dilinde (iOS 132 `a11y.target/quests.*`, Blok 138)', async () => {
    const etiket = (a: ReactTestRenderer.ReactTestRenderer, id: string) =>
      a.root.findAll(n => n.props.testID === id && typeof n.type === 'string')[0]?.props.accessibilityLabel;
    const beklenen = {
      en: { sifir: 'Not started, target 5', halka: '4 of 10', sayacSifir: 'No quests claimed yet, not started', sayac: '1 of 3 quests claimed' },
      tr: { sifir: 'Başlamadı, hedef 5', halka: '4, hedef 10', sayacSifir: 'Henüz görev toplanmadı, başlamadı', sayac: "3 görevin 1'i toplandı" },
    } as const;
    const UC = [
      GOREV({}),
      GOREV({ code: 'Q2', metric: 'LFA_DROP', target: 3, progress: 3, completed: true, rewardGold: 30 }),
      GOREV({ code: 'Q3', metric: 'SOMETHING_NEW', target: 10, progress: 4, rewardGold: 20 }),
    ];
    for (const dil of ['en', 'tr'] as const) {
      await i18next.changeLanguage(dil);
      act(() => useQuestDurumu.setState({ home: undefined, sonOkuma: undefined }));
      mockYanitlar['GET /quests/home'] = { data: EV({ quests: UC }) };
      let a = await kur();
      expect([dil, etiket(a, 'quest-halka-Q1'), etiket(a, 'quest-halka-Q3'), etiket(a, 'quest-sayac')]).toEqual([
        dil, beklenen[dil].sifir, beklenen[dil].halka, beklenen[dil].sayacSifir,
      ]);
      act(() => useQuestDurumu.setState({ home: undefined, sonOkuma: undefined }));
      mockYanitlar['GET /quests/home'] = { data: EV({ quests: [GOREV({ claimed: true, completed: true, progress: 5 }), UC[1], UC[2]] }) };
      a = await kur();
      expect([dil, etiket(a, 'quest-sayac')]).toEqual([dil, beklenen[dil].sayac]);
    }
  });
  it('TR boş pano + temiz pano', async () => {
    await i18next.changeLanguage('tr');
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: [] }) };
    const m = metinler(await kur());
    expect(m).toContain("Bugün görev yok — pano 00:00 UTC'de yeniden açılır.");
    expect(m).toContain('SONRAKİ');
    act(() => useQuestDurumu.setState({ home: undefined, sonOkuma: undefined }));
    mockYanitlar['GET /quests/home'] = { data: EV({ quests: [GOREV({ claimed: true, completed: true })] }) };
    const m2 = metinler(await kur());
    expect(m2).toContain('✓ TAMAMLANDI');
    expect(m2).toContain('BİTTİ');
  });
});

describe('çözümleyici (okunamadı ≠ boş)', () => {
  it('zorunlu alan eksik/tipi yanlış → yanıtın tamamı okunamadı', () => {
    expect(questHomeCoz({ available: true })).toBeUndefined();
    expect(questHomeCoz({ available: 'yes', serverNow: 'x' })).toBeUndefined();
    expect(questHomeCoz(EV({ quests: [GOREV({ target: '5' })] }))).toBeUndefined();
    expect(questHomeCoz(EV({ rewardEligible: 'no' }))).toBeUndefined();
    expect(questHomeCoz(EV({ quests: [GOREV({ line: null })] }))?.quests?.[0].line).toBeUndefined();
    expect(questHomeCoz(EV({ quests: [GOREV({})] }))?.quests).toHaveLength(1);
  });
});

describe('DAILY QUESTS yolu (iOS SKYol.dailyQuests + KARAR 61 kapısı)', () => {
  it('okunmamış / kapalı → itilen boş kök KAPALI; açık → Activity "quests" çıpası', () => {
    const h = rotalar.yollar.dailyQuests!;
    expect(h.rota).toBe(BOS_KOK_ROTASI);
    expect(h.params).toEqual({ yol: 'dailyQuests', durum: 'kapali' });
    useQuestDurumu.setState({ home: { available: false, serverNow: 'x' } });
    expect(h.rota).toBe(BOS_KOK_ROTASI);
    useQuestDurumu.setState({ home: { available: true, serverNow: 'x', quests: [] } });
    expect(h.rota).toBe('Activity');
    expect(h.params).toEqual({ cipa: QUEST_CIPASI });
    expect(QUEST_CIPASI).toBe('quests');
  });
  it('kayıt: taban boş kökü yerinde (eksiltme yok), birleşik tabloda yol gerçek, çift kayıt 0', () => {
    expect('bos' in YOL_TABANI.dailyQuests!).toBe(true);
    expect('bos' in yolTablosu().dailyQuests!).toBe(false);
    expect(Object.keys(skGruplari())).toContain('gorev');
    expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
  });
});

