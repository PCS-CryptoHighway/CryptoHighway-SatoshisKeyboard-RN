/**
 * A-14 · rota kaydı — A-13 kancasının sözleşmesi (`ANDROID-PARITE.md` §2)
 * bugünden sayılır: grup `{ yollar, ekranlar }`; yollar gerçek `SKYol`,
 * her rota bir ekrana bağlı, adlar SK yığınındaki adlarla çakışmaz.
 * A-13 birleşmeden `yol.ts` bu iki yolu boş köke götürür — bu test o hâli de
 * görür (kayıt bağlanınca beklenen tek değişiklik `bos` → `rota`).
 */
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import fs from 'fs';
import path from 'path';
import sosyal, { ekranlar, yollar } from '../../src/sk/ekranlar/sosyal/rotalar';
import { SOSYAL_ROTA } from '../../src/sk/ekranlar/sosyal/rotaAdlari';
import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import { YOL_TABLOSU, BOS_KOK_ROTASI } from '../../src/sk/kabuk/yol';
import serverSozlesmesi from '../../src/sk/ekranlar/sosyal/sozlesme/server-sohbet.json';

test('grup biçimi: varsayılan dışa aktarım = { yollar, ekranlar }', () => {
  expect(sosyal.yollar).toBe(yollar);
  expect(sosyal.ekranlar).toBe(ekranlar);
});

test('yollar: yalnız bu dilimin iki SKYol\'u (worldChat · dmInbox) ve ikisi de gerçek vaka', () => {
  expect(Object.keys(yollar).sort()).toEqual(['dmInbox', 'worldChat']);
  for (const y of Object.keys(yollar)) expect(SK_YOLLAR).toContain(y);
});

test('her rota bir ekrana bağlı; ekran adları tekil; DM ekranı yol değil (argümanlı)', () => {
  const adlar = ekranlar.map(e => e.ad);
  expect(new Set(adlar).size).toBe(adlar.length);
  for (const h of Object.values(yollar)) expect(adlar).toContain(h!.rota);
  expect(adlar).toContain(SOSYAL_ROTA.direktMesaj);
  for (const e of ekranlar) expect(typeof e.component).toBe('function');
});

test('adlar SK yığınındaki kayıtlı adlarla çakışmaz (SkNavigator kaynağından)', () => {
  const nav = fs.readFileSync(path.resolve(__dirname, '../../src/navigations/SkNavigator.tsx'), 'utf8');
  const kayitli = [...nav.matchAll(/name="([^"]+)"/g)].map(m => m[1]).concat([BOS_KOK_ROTASI]);
  expect(kayitli.length).toBeGreaterThan(15);
  for (const e of ekranlar) expect(kayitli).not.toContain(e.ad);
});

test('A-13 öncesi hâl: yol tablosunda iki yol hâlâ dürüst boş kök (kayıt bağlanınca rota olur)', () => {
  for (const y of Object.keys(yollar) as (keyof typeof YOL_TABLOSU)[]) {
    const h = YOL_TABLOSU[y];
    // A-13 birleşince bu satır `{ rota: SOSYAL_ROTA.* }` görmeli; ikisinden biri olmalı, üçüncü hâl yok.
    const bos = !!h && 'bos' in h;
    const bagli = !!h && 'rota' in h && h.rota === yollar[y]!.rota;
    expect(bos || bagli).toBe(true);
  }
});

/** Yol ↔ Server: her yolun ekranı Server'daki hangi uçlara dayanıyor (ANDROID-PARITE §1.3 #38–39). */
const EKRAN_UCLARI: Record<string, { rest: string[]; ws: string[] }> = {
  worldChat: { rest: ['POST /chat/blocks', 'POST /chat/reports'], ws: ['chat:subscribe', 'chat:history', 'chat:send', 'chat:unsubscribe'] },
  dmInbox: { rest: ['GET /chat/threads', 'POST /chat/read'], ws: [] },
};

test('yol ↔ Server: her yolun dayandığı REST ve WS uçları Server\'da var', () => {
  expect(Object.keys(EKRAN_UCLARI).sort()).toEqual(Object.keys(yollar).sort());
  for (const { rest, ws } of Object.values(EKRAN_UCLARI)) {
    for (const r of rest) expect(serverSozlesmesi.rest).toContain(r);
    for (const w of ws) expect(serverSozlesmesi.ws.kabulEdilen).toContain(w);
  }
});
