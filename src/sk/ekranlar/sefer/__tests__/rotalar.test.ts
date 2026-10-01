/**
 * A-22 · rota kaydı (A-13 sözleşmesi). Ortak dosyalara (`yol.ts` ·
 * `SkNavigator.tsx` · `kayit.ts`) dokunulmadan ölçülür: kaydın biçimi, çift
 * kayıt denetimi, tabanın donukluğu ve bindirmenin sonucu.
 */
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));

import { SK_YOLLAR } from '../../../kabuk/sozlesme';
import { YOL_TABANI, bosKok, rnHedefi, yolTablosu } from '../../../kabuk/yol';
import { kayitDenetimi, skGruplari } from '../../kayit';
import { rotalar } from '../rotalar';

test('grup A-13 listesinde `sefer` adıyla; iki yol: sefer · hunt (SKYol sözleşmesinde)', () => {
  expect(skGruplari().sefer).toBe(rotalar);
  expect(Object.keys(rotalar.yollar).sort()).toEqual(['hunt', 'sefer']);
  for (const y of Object.keys(rotalar.yollar)) expect(SK_YOLLAR).toContain(y);
  expect(rotalar.devralir).toBeUndefined();
});

test('çift kayıt denetimi temiz (kabuk adları · öteki gruplar · taban)', () => {
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
  for (const e of rotalar.ekranlar) expect(typeof e.component).toBe('function');
});

test('taban DONUK (ortak satıra dokunulmadı); birleşik tabloda iki yol gerçek ekrana açılır', () => {
  expect('bos' in YOL_TABANI.sefer!).toBe(true);
  expect('bos' in YOL_TABANI.hunt!).toBe(true);
  expect(yolTablosu().sefer).toEqual({ rota: 'SkSefer' });
  expect(yolTablosu().hunt).toEqual({ rota: 'SkHunt' });
  expect(rnHedefi('sefer')).toEqual({ rota: 'SkSefer' });
  expect(bosKok('sefer')).toBeUndefined();
  expect(bosKok('hunt')).toBeUndefined();
});

test('geri alma: grup boşalırsa iki yol dürüst boş köke döner (eksiltme yok)', () => {
  const { tabloyaBindir } = require('../../../kabuk/yol');
  const bos = tabloyaBindir(YOL_TABANI, { ...skGruplari(), sefer: { yollar: {}, ekranlar: [] } });
  expect('bos' in bos.sefer).toBe(true);
  expect('bos' in bos.hunt).toBe(true);
  expect(Object.keys(bos).sort()).toEqual([...SK_YOLLAR].sort());
});
