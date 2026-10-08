/**
 * Daily Return (a) — servis çözümleyicisi + durum (iOS 4189979e `DailyReturnService`
 * + `DailyReturnViewModel`). Uçlar gerçek yol adıyla taklit edilir; örnek veri yalnız
 * testte, Server DTO şeklinde (`daily-return.types.ts`).
 */
type Yanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } };
const mockYanitlar: Record<string, Yanit> = {};
const mockIstekler: string[] = [];
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => {
      mockIstekler.push(`GET ${yol}`);
      return Promise.resolve(mockYanitlar[`GET ${yol}`] ?? { error: { status: 404, message: 'yok' } });
    },
    post: (yol: string, govde?: unknown) => {
      mockIstekler.push(`POST ${yol}${govde === undefined ? '' : ' +govde'}`);
      return Promise.resolve(mockYanitlar[`POST ${yol}`] ?? { error: { status: 404, message: 'yok' } });
    },
  },
}));
jest.mock('../../src/providers/QueryProvider', () => ({ queryClient: { invalidateQueries: jest.fn() } }));

import {
  donusBaglamaGerekli,
  donusToplanabilir,
  gunlukDonusEvCoz,
  gunlukDonusTahsilCoz,
  type GunlukDonusBugun,
} from '../../src/services/gunlukDonus/gunlukDonus.service';
import { useGunlukDonus } from '../../src/store/gunlukDonusStore';
import { fx } from '../../src/sk/fx/fx';
import { queryClient } from '../../src/providers/QueryProvider';

const BUGUN = { dateKey: '2026-10-08', cycleDay: 3, claimable: true, claimed: false, nextClaimAt: null, rewardEligible: true };
const IZ = (day: number, state: string) => ({ day, gold: 5 + day, items: [], milestone: day % 7 === 0, state });
const EV = {
  available: true,
  serverNow: '2026-10-08T10:00:00.000Z',
  today: BUGUN,
  streak: { current: 2, longest: 4 },
  track: [IZ(1, 'claimed'), IZ(2, 'claimed'), IZ(3, 'next'), IZ(4, 'upcoming')],
};
const TAHSIL = {
  claimed: true,
  alreadyClaimed: false,
  day: 3,
  milestone: false,
  reward: { gold: 8, items: [{ itemCode: 'KEY_X', quantity: 1, level: 1 }] },
  streak: { current: 3, longest: 4 },
  nextCycleDay: 4,
  nextClaimAt: '2026-10-09T00:00:00.000Z',
  serverNow: '2026-10-08T10:00:05.000Z',
};

const sifirla = () =>
  useGunlukDonus.setState({
    home: undefined,
    sahneAcik: false,
    tahsilEdiliyor: false,
    hataMesaji: undefined,
    justClaimedDay: undefined,
    hesapBaglaAcik: false,
    sonOkuma: undefined,
  });

beforeEach(() => {
  for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
  mockIstekler.length = 0;
  sifirla();
  jest.restoreAllMocks();
  (queryClient.invalidateQueries as jest.Mock).mockClear();
});

describe('çözümleyici (iOS Decodable)', () => {
  it('Server şeklini okur; nextClaimAt null → yok', () => {
    const ev = gunlukDonusEvCoz(EV);
    expect(ev?.today?.cycleDay).toBe(3);
    expect(ev?.today && 'nextClaimAt' in ev.today).toBe(false);
    expect(ev?.track).toHaveLength(4);
    expect(gunlukDonusEvCoz({ available: false, serverNow: EV.serverNow })).toEqual({ available: false, serverNow: EV.serverNow });
  });
  it('zorunlu alan eksikse ya da tipi yanlışsa yanıt DÜŞER', () => {
    expect(gunlukDonusEvCoz({ ...EV, today: { ...BUGUN, claimed: undefined } })).toBeUndefined();
    expect(gunlukDonusEvCoz({ ...EV, today: { ...BUGUN, rewardEligible: 'evet' } })).toBeUndefined();
    expect(gunlukDonusEvCoz({ ...EV, track: [{ ...IZ(1, 'next'), items: [{ itemCode: 'A', quantity: 1 }] }] })).toBeUndefined();
    expect(gunlukDonusEvCoz({ serverNow: EV.serverNow })).toBeUndefined();
    expect(gunlukDonusTahsilCoz({ ...TAHSIL, nextCycleDay: undefined })).toBeUndefined();
    expect(gunlukDonusTahsilCoz(TAHSIL)?.reward.items[0].level).toBe(1);
  });
  it('rewardEligible yok (eski sunucu) → kapı açık', () => {
    const eski: Partial<typeof BUGUN> = { ...BUGUN };
    delete eski.rewardEligible;
    expect(gunlukDonusEvCoz({ ...EV, today: eski })?.today?.rewardEligible).toBeUndefined();
  });
});

describe('yüklemler (iOS toplanabilir / baglamaGerekli)', () => {
  const b = (o: Partial<GunlukDonusBugun>): GunlukDonusBugun => ({ dateKey: 'd', cycleDay: 1, claimable: true, claimed: false, ...o });
  it.each([
    [{ claimable: true }, true, false],
    [{ claimable: true, rewardEligible: true }, true, false],
    [{ claimable: true, rewardEligible: false }, false, true],
    [{ claimable: false, rewardEligible: false }, false, false],
    [{ claimable: false, rewardEligible: true }, false, false],
  ])('%j → toplanabilir %s · bağlama %s', (o, t, g) => {
    expect(donusToplanabilir(b(o))).toBe(t);
    expect(donusBaglamaGerekli(b(o))).toBe(g);
  });
  it('bugün yok → ikisi de false', () => {
    expect(donusToplanabilir(undefined)).toBe(false);
    expect(donusBaglamaGerekli(undefined)).toBe(false);
  });
});

describe('durum', () => {
  it('ev okunur; okuma hatası son okunanı EZMEZ; 60 sn bayatlık', async () => {
    mockYanitlar['GET /daily-return/home'] = { data: EV };
    await useGunlukDonus.getState().fetch();
    expect(useGunlukDonus.getState().home?.today?.cycleDay).toBe(3);
    mockYanitlar['GET /daily-return/home'] = { error: { status: 500, message: 'x' } };
    await useGunlukDonus.getState().fetch();
    expect(useGunlukDonus.getState().home?.today?.cycleDay).toBe(3);
    mockIstekler.length = 0;
    useGunlukDonus.getState().fetchIfStale();
    expect(mockIstekler).toEqual([]);
  });

  it('toplanamayan hesapta POST GİTMEZ (iOS claim kapısı)', async () => {
    useGunlukDonus.setState({ home: gunlukDonusEvCoz({ ...EV, today: { ...BUGUN, rewardEligible: false } }) });
    await useGunlukDonus.getState().claim();
    useGunlukDonus.setState({ home: gunlukDonusEvCoz({ ...EV, today: { ...BUGUN, claimable: false, claimed: true } }) });
    await useGunlukDonus.getState().claim();
    expect(mockIstekler).toEqual([]);
  });

  it('toplama: gövdesiz POST · win + success · ev yerinde güncellenir · cüzdan tazelenir', async () => {
    const eylem = jest.spyOn(fx, 'eylem');
    useGunlukDonus.setState({ home: gunlukDonusEvCoz(EV) });
    mockYanitlar['POST /daily-return/claim'] = { data: TAHSIL };
    await useGunlukDonus.getState().claim();
    expect(mockIstekler).toEqual(['POST /daily-return/claim']);
    expect(eylem).toHaveBeenCalledWith('win', 'success');
    const s = useGunlukDonus.getState();
    expect(s.justClaimedDay).toBe(3);
    expect(s.home?.today).toMatchObject({ claimable: false, claimed: true, cycleDay: 3, nextClaimAt: TAHSIL.nextClaimAt, rewardEligible: true });
    expect(s.home?.streak).toEqual({ current: 3, longest: 4 });
    expect(s.home?.track?.find(t => t.day === 3)?.state).toBe('claimed');
    expect(s.home?.serverNow).toBe(TAHSIL.serverNow);
    expect(s.tahsilEdiliyor).toBe(false);
    expect(queryClient.invalidateQueries).not.toHaveBeenCalled(); // iOS: cüzdan sahne KAPANINCA tazelenir
  });

  it('kilometre taşı merdiveni (iOS playClaimCeremony)', async () => {
    jest.useFakeTimers();
    const eylem = jest.spyOn(fx, 'eylem');
    const his = jest.spyOn(fx, 'his');
    useGunlukDonus.setState({ home: gunlukDonusEvCoz(EV) });
    mockYanitlar['POST /daily-return/claim'] = { data: { ...TAHSIL, day: 28, milestone: true } };
    await useGunlukDonus.getState().claim();
    jest.advanceTimersByTime(1000);
    expect(eylem.mock.calls).toEqual([['win', 'success'], ['equipPrimal', 'heavy']]);
    expect(his.mock.calls).toEqual([['success'], ['heavy']]);
    eylem.mockClear();
    useGunlukDonus.setState({ home: gunlukDonusEvCoz(EV), tahsilEdiliyor: false });
    mockYanitlar['POST /daily-return/claim'] = { data: { ...TAHSIL, day: 7, milestone: true } };
    await useGunlukDonus.getState().claim();
    jest.advanceTimersByTime(1000);
    expect(eylem.mock.calls).toEqual([['win', 'success'], ['equipParagon', 'medium']]);
    jest.useRealTimers();
  });

  it('zaten alındı → step + light, hata değil', async () => {
    const eylem = jest.spyOn(fx, 'eylem');
    useGunlukDonus.setState({ home: gunlukDonusEvCoz(EV) });
    mockYanitlar['POST /daily-return/claim'] = { data: { ...TAHSIL, claimed: false, alreadyClaimed: true } };
    await useGunlukDonus.getState().claim();
    expect(eylem.mock.calls).toEqual([['step', 'light']]);
    expect(useGunlukDonus.getState().hataMesaji).toBeUndefined();
    expect(useGunlukDonus.getState().justClaimedDay).toBeUndefined();
  });

  it('403 ACCOUNT_LINK_REQUIRED → error + uyarı, hata satırı, bağlama sheet\'i', async () => {
    const eylem = jest.spyOn(fx, 'eylem');
    useGunlukDonus.setState({ home: gunlukDonusEvCoz(EV) });
    mockYanitlar['POST /daily-return/claim'] = { error: { status: 403, code: 'ACCOUNT_LINK_REQUIRED', message: 'link' } };
    await useGunlukDonus.getState().claim();
    expect(eylem.mock.calls).toEqual([['error', 'uyari']]);
    expect(useGunlukDonus.getState().hesapBaglaAcik).toBe(true);
    expect(useGunlukDonus.getState().hataMesaji).toBeTruthy();
  });

  it('sahne: available değilse açılmaz; açılış login + light; kapanış light + cüzdan', async () => {
    const eylem = jest.spyOn(fx, 'eylem');
    const his = jest.spyOn(fx, 'his');
    useGunlukDonus.setState({ home: gunlukDonusEvCoz({ available: false, serverNow: EV.serverNow }) });
    useGunlukDonus.getState().sunumIste('activity_card');
    expect(useGunlukDonus.getState().sahneAcik).toBe(false);
    useGunlukDonus.setState({ home: gunlukDonusEvCoz(EV), hataMesaji: 'eski' });
    useGunlukDonus.getState().sunumIste('activity_card');
    expect(useGunlukDonus.getState().sahneAcik).toBe(true);
    expect(useGunlukDonus.getState().hataMesaji).toBeUndefined();
    expect(eylem.mock.calls).toEqual([['login', 'light']]);
    useGunlukDonus.getState().sahneyiKapat();
    expect(useGunlukDonus.getState().sahneAcik).toBe(false);
    expect(his.mock.calls).toEqual([['light']]);
    expect(queryClient.invalidateQueries).toHaveBeenCalled();
  });
});
