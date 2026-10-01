/**
 * A-14 · rota kaydı — A-13 kancası (`src/sk/ekranlar/kayit.ts`): grup
 * `rotalar: SkGrupRotalari`; yollar gerçek `SKYol` ve tabanda boş kök, her
 * rota kayıtlı bir ekrana gider, adlar bütün gruplarda ve kabukta tek.
 * Bağlandıktan sonra `worldChat`/`dmInbox` gerçek ekrana açılır.
 */
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import { rotalar } from '../../src/sk/ekranlar/sosyal/rotalar';
import { SOSYAL_ROTA } from '../../src/sk/ekranlar/sosyal/rotaAdlari';
import { kayitDenetimi, skGruplari, SK_KABUK_ROTALARI } from '../../src/sk/ekranlar/kayit';
import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import { YOL_TABANI, BOS_KOK_ROTASI, rnHedefi, yolTablosu, yolYurut } from '../../src/sk/kabuk/yol';
import serverSozlesmesi from '../../src/sk/ekranlar/sosyal/sozlesme/server-sohbet.json';

test('kayıt temiz: kayitDenetimi(skGruplari(), YOL_TABANI) boş; sosyal grubu kancada', () => {
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
  expect(skGruplari().sosyal).toBe(rotalar);
});

test('yollar: yalnız bu dilimin iki SKYol\'u, tabanda boş kök (devralir gerekmez)', () => {
  expect(Object.keys(rotalar.yollar).sort()).toEqual(['dmInbox', 'worldChat']);
  for (const y of Object.keys(rotalar.yollar)) {
    expect(SK_YOLLAR).toContain(y);
    expect(YOL_TABANI[y as keyof typeof YOL_TABANI]).toHaveProperty('bos');
  }
  expect(rotalar.devralir).toBeUndefined();
});

test('her rota bir ekrana bağlı; adlar `SkSosyal*`, tekil, kabuk adı değil; DM ekranı yol değil', () => {
  const adlar = rotalar.ekranlar.map(e => e.ad);
  expect(new Set(adlar).size).toBe(adlar.length);
  for (const h of Object.values(rotalar.yollar)) expect(adlar).toContain(h!.rota);
  expect(adlar).toContain(SOSYAL_ROTA.direktMesaj);
  for (const e of rotalar.ekranlar) {
    expect(e.ad.startsWith('SkSosyal')).toBe(true);
    expect(SK_KABUK_ROTALARI).not.toContain(e.ad);
    expect(typeof e.component).toBe('function');
  }
});

test('bağlı: birleşik tabloda iki yol gerçek ekran; yolYurut oraya gider (boş köke değil)', () => {
  const navigate = jest.fn();
  expect(yolTablosu().worldChat).toEqual({ rota: SOSYAL_ROTA.dunyaSohbeti });
  expect(yolTablosu().dmInbox).toEqual({ rota: SOSYAL_ROTA.gelenKutusu });
  expect(yolYurut('worldChat', { navigate } as never)).toBe(true);
  expect(navigate).toHaveBeenLastCalledWith(SOSYAL_ROTA.dunyaSohbeti, undefined);
  expect(yolYurut('dmInbox', { navigate } as never)).toBe(true);
  expect(navigate).toHaveBeenLastCalledWith(SOSYAL_ROTA.gelenKutusu, undefined);
  expect(navigate).not.toHaveBeenCalledWith(BOS_KOK_ROTASI, expect.anything());
  expect(rnHedefi('worldChat')).not.toBeNull();
});

/** Yol ↔ Server: her yolun ekranı Server'daki hangi uçlara dayanıyor (ANDROID-PARITE §1.3 #38–39). */
const EKRAN_UCLARI: Record<string, { rest: string[]; ws: string[] }> = {
  worldChat: { rest: ['POST /chat/blocks', 'POST /chat/reports'], ws: ['chat:subscribe', 'chat:history', 'chat:send', 'chat:unsubscribe'] },
  dmInbox: { rest: ['GET /chat/threads', 'POST /chat/read'], ws: [] },
};

test('yol ↔ Server: her yolun dayandığı REST ve WS uçları Server\'da var', () => {
  expect(Object.keys(EKRAN_UCLARI).sort()).toEqual(Object.keys(rotalar.yollar).sort());
  for (const { rest, ws } of Object.values(EKRAN_UCLARI)) {
    for (const r of rest) expect(serverSozlesmesi.rest).toContain(r);
    for (const w of ws) expect(serverSozlesmesi.ws.kabulEdilen).toContain(w);
  }
});
