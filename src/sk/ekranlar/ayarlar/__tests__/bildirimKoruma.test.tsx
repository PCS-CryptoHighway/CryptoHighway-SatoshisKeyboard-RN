/**
 * IOS-SIGNAL (iOS 97acf88a) · Bildirim Ayarları EKRANI — konu koruması ve
 * GERÇEKTEN TUTAN hidrasyon kilidi, gerçek ekran üstünde (servis sahte).
 *
 * iOS nöbeti `tools/numbers/bildirim_konu_koruma_guard.py` 17 senaryoyu
 * `BildirimKonuKaydi`nın benzetimiyle koşar; burada aynı senaryolar RN
 * EKRANININ kendisinde koşar (dokunuş = anahtarın `onValueChange`i, zaman =
 * sahte saat, çıkış = unmount). Beklenen POST listeleri iOS tablosuyla
 * (`BEKLENEN`, guard satır 146-163) BİREBİR — sıra ve yazım dahil.
 *
 * RN'de iOS önbelleği (`notificationsPreferencesVM` paylaşılan tercih) YOK:
 * S02 (önbellekli açılış) RN'in ikinci okuma yoluna (uygulamaya dönüş =
 * AppState `active`) çevrildi; S10/S11 (önbellekli hidrasyonsuz çıkış) "okuma
 * yolda, oyuncu dokundu, çıktı" olarak koşar.
 */
import React from 'react';
import { AppState } from 'react-native';

jest.mock('i18next', () => ({ language: 'en', t: (k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? k }));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ goBack: jest.fn(), navigate: jest.fn() }),
}));
jest.mock('../servis', () => ({
  ...jest.requireActual('../servis'),
  tercihleriOku: jest.fn(),
  tercihleriYaz: jest.fn(),
  rizaOku: jest.fn(),
  rizaVer: jest.fn(),
  rizaGeriAl: jest.fn(),
}));
jest.mock('../../../../hook/usePushNotification', () => ({ pushCihaziniKaydet: jest.fn(async () => true) }));
jest.mock('../bildirimIzni', () => ({
  izinDurumu: jest.fn(async () => 'izinli'),
  izinIste: jest.fn(async () => 'izinli'),
  sistemAyarlariniAc: jest.fn(),
}));

import ReactTestRenderer, { act, type ReactTestInstance } from 'react-test-renderer';
import * as servis from '../servis';
import { BildirimAyarlari, EKRAN_KONULARI } from '../BildirimAyarlari';
import { EKRAN_KONU_KODLARI } from '../bildirimKonuKaydi';
import en from '../dil/en.json';

const s = servis as jest.Mocked<typeof servis>;
const RIZA_YOK = { granted: false, grantedAt: null, revokedAt: null, textVersion: null, currentTextVersion: 'v1', needsRenewal: false };
/** iOS guard `VARSAYILAN` (Server `DEFAULT_ALLOWED_TOPICS` + SIGNAL). */
const VARSAYILAN = ['SYSTEM', 'MARKETPLACE', 'TRADE', 'SOCIAL', 'SIGNAL'];
const tercih = (push: boolean, konular: string[]) => ({
  userId: 'u1',
  pushEnabled: push,
  locale: 'en-US',
  timezone: 'Europe/Istanbul',
  allowedTopics: konular,
});
const ertele = <T,>() => {
  let coz!: (v: T) => void;
  let dus!: (e: unknown) => void;
  const p = new Promise<T>((a, b) => {
    coz = a;
    dus = b;
  });
  return { p, coz, dus };
};

let r: ReactTestRenderer.ReactTestRenderer | null = null;
let donus: ((d: string) => void) | null = null;

const kur = async () => {
  await act(async () => {
    r = ReactTestRenderer.create(<BildirimAyarlari />);
  });
  await act(async () => undefined);
};
const hepsi = (id: string) => r!.root.findAll(n => n.props.testID === id);
const sw = (id: string): ReactTestInstance => {
  const l = hepsi(id).filter(n => 'onValueChange' in n.props);
  if (!l.length) throw new Error(`anahtar yok: ${id}`);
  return l[0];
};
const var_ = (id: string) => hepsi(id).some(n => typeof n.type === 'string');
const metin = (n: ReactTestInstance | string): string =>
  typeof n === 'string' ? n : n.children.map(c => metin(c as ReactTestInstance | string)).join('');
/** Dokunuş: kilit kapalıyken de `onValueChange` doğrudan çağrılır — kapı ekranın İÇİNDE tutmalı, yalnız `disabled`da değil. */
const dokun = (kod: string, v: boolean) => act(async () => sw(`ayar-bildirim-konu-${kod}`).props.onValueChange(v));
const push = (v: boolean) => act(async () => sw('ayar-bildirim-push').props.onValueChange(v));
const zaman = (ms = 1200) => act(async () => jest.advanceTimersByTime(ms));
const cik = async () => {
  await act(async () => r!.unmount());
  r = null;
};
const yazilar = () => s.tercihleriYaz.mock.calls.map(c => [c[0].pushEnabled ? 1 : 0, c[0].allowedTopics] as const);

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  donus = null;
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, f: (d: string) => void) => {
    donus = f;
    return { remove: jest.fn() };
  }) as never);
  s.rizaOku.mockResolvedValue(RIZA_YOK);
  s.tercihleriOku.mockResolvedValue(tercih(true, VARSAYILAN));
  s.tercihleriYaz.mockImplementation(async g => ({ userId: 'u1', timezone: 'Europe/Istanbul', ...g }));
});
afterEach(async () => {
  if (r) await cik();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('iOS bildirim_konu_koruma_guard senaryoları — RN ekranında', () => {
  it('S01 açılış, dokunuş yok → POST 0 (SIGNAL silinmez)', async () => {
    await kur();
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('S02 ikinci taze okuma (uygulamaya dönüş) ekranı yeniden çizer, YAZMAZ', async () => {
    s.tercihleriOku.mockResolvedValueOnce(tercih(true, ['SYSTEM'])).mockResolvedValueOnce(tercih(true, ['SYSTEM', 'SIGNAL', 'TRADE']));
    await kur();
    expect(donus).not.toBeNull();
    await act(async () => donus!('active'));
    await act(async () => undefined);
    expect(s.tercihleriOku).toHaveBeenCalledTimes(2);
    expect(sw('ayar-bildirim-konu-TRADE').props.value).toBe(true);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('S03 tek konu kapat → sunucu listesi AYNEN − TRADE (SIGNAL yerinde)', async () => {
    await kur();
    await dokun('TRADE', false);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]);
  });

  it('S04 tek konu aç → sunucu sırası korunur, yeni konu sona eklenir', async () => {
    s.tercihleriOku.mockResolvedValue(tercih(true, ['SIGNAL', 'SYSTEM']));
    await kur();
    await dokun('SOCIAL', true);
    await zaman();
    expect(yazilar()).toEqual([[1, ['SIGNAL', 'SYSTEM', 'SOCIAL']]]);
  });

  it('S05 rızasız MARKETING korunur (anahtar kapalı görünse de sunucudaki gibi geri yazılır)', async () => {
    s.tercihleriOku.mockResolvedValue(tercih(true, ['MARKETING', 'SIGNAL', 'TRADE']));
    await kur();
    expect(sw('ayar-bildirim-konu-MARKETING').props.value).toBe(false);
    await dokun('TRADE', false);
    await zaman();
    expect(yazilar()).toEqual([[1, ['MARKETING', 'SIGNAL']]]);
  });

  it('S06 MARKETING kendiliğinden EKLENMEZ', async () => {
    s.tercihleriOku.mockResolvedValue(tercih(true, ['SYSTEM', 'SIGNAL']));
    await kur();
    await dokun('SYSTEM', false);
    await zaman();
    expect(yazilar()).toEqual([[1, ['SIGNAL']]]);
  });

  it('S07 bilinmeyen konu ve küçük harfli kod AYNEN korunur', async () => {
    s.tercihleriOku.mockResolvedValue(tercih(true, ['SYSTEM', 'YENI_KONU', 'signal']));
    await kur();
    await dokun('TRADE', true);
    await zaman();
    expect(yazilar()).toEqual([[1, ['SYSTEM', 'YENI_KONU', 'signal', 'TRADE']]]);
  });

  it('S08 ana anahtarı kapat → push 0, konular dokunulmadan', async () => {
    s.tercihleriOku.mockResolvedValue(tercih(true, ['SYSTEM', 'SIGNAL']));
    await kur();
    await push(false);
    await zaman();
    expect(yazilar()).toEqual([[0, ['SYSTEM', 'SIGNAL']]]);
  });

  it('S09 GET düştü → çıkış POST 0; dürüst hata satırı + tekrar dene; kontroller kapalı', async () => {
    s.tercihleriOku.mockRejectedValue({ message: 'Network down' });
    await kur();
    const h = metin(hepsi('ayar-bildirim-hata').find(n => typeof n.type === 'string')!);
    expect(h).toContain(en['notif.prefs.loadFailTitle']);
    expect(h).toContain('Network down');
    expect(var_('ayar-bildirim-tekrar')).toBe(true);
    expect(sw('ayar-bildirim-push').props.disabled).toBe(true);
    for (const k of ['SYSTEM', 'MARKETPLACE', 'TRADE', 'MARKETING', 'SOCIAL']) {
      expect(sw(`ayar-bildirim-konu-${k}`).props.disabled).toBe(true);
    }
    await dokun('TRADE', true);
    await push(true);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('S10 GET düştü, oyuncu dokundu, zaman geçti, çıktı → POST 0', async () => {
    s.tercihleriOku.mockRejectedValue({ message: 'down' });
    await kur();
    await dokun('SYSTEM', true);
    await dokun('TRADE', true);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('S11 okuma yolda (hidrasyon yok), dokunuş + çıkış → POST 0; kontroller kapalı', async () => {
    s.tercihleriOku.mockReturnValue(ertele<never>().p);
    await kur();
    expect(sw('ayar-bildirim-push').props.disabled).toBe(true);
    expect(sw('ayar-bildirim-konu-SYSTEM').props.disabled).toBe(true);
    await dokun('SYSTEM', true);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('S12 okuma yolda, hiç dokunuş yok, çıkış → POST 0', async () => {
    s.tercihleriOku.mockReturnValue(ertele<never>().p);
    await kur();
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('S13 aç-kapa (fark yok) → POST 0, çıkışta da 0', async () => {
    s.tercihleriOku.mockResolvedValue(tercih(true, ['SYSTEM', 'SIGNAL']));
    await kur();
    await dokun('TRADE', true);
    await dokun('TRADE', false);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('S14 debounce yazdı, çıkış aynı farkı İKİNCİ kez yazmaz', async () => {
    await kur();
    await dokun('TRADE', false);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]);
  });

  it('S15 POST düştü → kilit kapanır, YENİDEN OKUNUR; okuma gelene dek dokunuş + çıkış yazmaz; "Saved" yok', async () => {
    const yeniden = ertele<ReturnType<typeof tercih>>();
    s.tercihleriOku.mockResolvedValueOnce(tercih(true, VARSAYILAN)).mockReturnValueOnce(yeniden.p);
    s.tercihleriYaz.mockRejectedValueOnce({ message: 'boom' });
    await kur();
    await dokun('TRADE', false);
    await zaman();
    expect(s.tercihleriOku).toHaveBeenCalledTimes(2);
    expect(var_('ayar-kayit-teyidi')).toBe(false);
    expect(metin(hepsi('ayar-bildirim-hata').find(n => typeof n.type === 'string')!)).toContain(en['notif.prefs.saveFailTitle']);
    expect(sw('ayar-bildirim-push').props.disabled).toBe(true);
    await dokun('SOCIAL', false);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]);
  });

  it('S16 POST düştü → yeniden okuma sunucu gerçeğini çizer, kilit açılır, fark yok → yazma yok', async () => {
    s.tercihleriOku
      .mockResolvedValueOnce(tercih(true, VARSAYILAN))
      .mockResolvedValueOnce(tercih(true, ['SYSTEM', 'TRADE', 'SIGNAL']));
    s.tercihleriYaz.mockRejectedValueOnce({ message: 'boom' });
    await kur();
    await dokun('TRADE', false);
    await zaman();
    await act(async () => undefined);
    expect(sw('ayar-bildirim-konu-TRADE').props.value).toBe(true); // sunucu neyse o
    expect(sw('ayar-bildirim-push').props.disabled).toBe(false);
    await zaman();
    expect(var_('ayar-kayit-teyidi')).toBe(false);
    await cik();
    expect(yazilar()).toEqual([[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]);
  });

  it('S17 harf duyarsız silme: sunucu "trade" yazdıysa TRADE kapatmak onu siler', async () => {
    s.tercihleriOku.mockResolvedValue(tercih(true, ['trade', 'SIGNAL']));
    await kur();
    expect(sw('ayar-bildirim-konu-TRADE').props.value).toBe(true);
    await dokun('TRADE', false);
    await zaman();
    expect(yazilar()).toEqual([[1, ['SIGNAL']]]);
  });
});

describe('kilit, teyit ve çıkış — iOS NotificationsSettingsView (97acf88a)', () => {
  it('ekran satırlarının kod sırası kapının konu listesiyle aynı', () => {
    expect(EKRAN_KONULARI.map(k => k.kod)).toEqual([...EKRAN_KONU_KODLARI]);
  });

  it('"Saved" yalnız sunucu KABUL EDİNCE; 2 sn sonra kaybolur', async () => {
    const yazma = ertele<ReturnType<typeof tercih>>();
    s.tercihleriYaz.mockReturnValueOnce(yazma.p);
    await kur();
    await dokun('TRADE', false);
    await zaman(1199);
    expect(s.tercihleriYaz).not.toHaveBeenCalled();
    await zaman(1);
    expect(s.tercihleriYaz).toHaveBeenCalledTimes(1);
    expect(var_('ayar-kayit-teyidi')).toBe(false);
    await act(async () => yazma.coz(tercih(true, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL'])));
    expect(var_('ayar-kayit-teyidi')).toBe(true);
    await zaman(2000);
    expect(var_('ayar-kayit-teyidi')).toBe(false);
  });

  it('çıkışta bekleyen: fark varsa TEK yazma (zaman dolmadan çıkıldı)', async () => {
    await kur();
    await dokun('TRADE', false);
    await zaman(500);
    await cik();
    expect(yazilar()).toEqual([[1, ['SYSTEM', 'MARKETPLACE', 'SOCIAL', 'SIGNAL']]]);
    await zaman(2000);
    expect(s.tercihleriYaz).toHaveBeenCalledTimes(1);
  });

  it('çıkışta bekleyen: aç-kapa sonrası fark yoksa yazma yok', async () => {
    await kur();
    await dokun('SOCIAL', false);
    await dokun('SOCIAL', true);
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('GET düştü → "Retry" taze okuma yapar, kilit açılır, hata satırı gider, dokunuş yazar', async () => {
    s.tercihleriOku.mockRejectedValueOnce({ message: 'down' }).mockResolvedValueOnce(tercih(true, ['SYSTEM', 'SIGNAL']));
    await kur();
    const tekrar = hepsi('ayar-bildirim-tekrar').find(n => 'onPress' in n.props)!;
    expect(metin(hepsi('ayar-bildirim-tekrar').find(n => typeof n.type === 'string')!)).toContain(en['common.retry'].toUpperCase());
    await act(async () => tekrar.props.onPress());
    await act(async () => undefined);
    expect(s.tercihleriOku).toHaveBeenCalledTimes(2);
    expect(var_('ayar-bildirim-hata')).toBe(false);
    expect(sw('ayar-bildirim-push').props.disabled).toBe(false);
    await dokun('TRADE', true);
    await zaman();
    expect(yazilar()).toEqual([[1, ['SYSTEM', 'SIGNAL', 'TRADE']]]);
  });

  it('dolu ekranda (push açık) sonraki GET düşerse: kilit kapanır, BÜTÜN anahtarlar kapalı, hata satırı + Retry', async () => {
    s.tercihleriOku.mockResolvedValueOnce(tercih(true, VARSAYILAN)).mockRejectedValueOnce({ message: 'down' });
    await kur();
    expect(sw('ayar-bildirim-konu-TRADE').props.disabled).toBe(false);
    await act(async () => donus!('active'));
    await act(async () => undefined);
    expect(sw('ayar-bildirim-push').props.value).toBe(true); // son bilinen hâl çizili kalır
    expect(sw('ayar-bildirim-push').props.disabled).toBe(true);
    for (const k of ['SYSTEM', 'MARKETPLACE', 'TRADE', 'MARKETING', 'SOCIAL']) {
      expect(sw(`ayar-bildirim-konu-${k}`).props.disabled).toBe(true);
    }
    expect(var_('ayar-bildirim-tekrar')).toBe(true);
    // Kilit kapalı: dokunuş (disabled atlanarak) + zaman + çıkış hiçbir şey yazmaz.
    await dokun('TRADE', false);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });

  it('bekleyen kayıt varken GET düşerse kayıt İPTAL (uygulamaya dönüş okuması)', async () => {
    s.tercihleriOku.mockResolvedValueOnce(tercih(true, VARSAYILAN)).mockRejectedValueOnce({ message: 'down' });
    await kur();
    await dokun('TRADE', false);
    await act(async () => donus!('active'));
    await act(async () => undefined);
    await zaman();
    await cik();
    expect(yazilar()).toEqual([]);
  });
});
