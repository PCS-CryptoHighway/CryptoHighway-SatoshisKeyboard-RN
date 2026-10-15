/**
 * Uyanış sonuç kartı — "kazandı ∧ alan yok" rolü (RN Blok 303, onay 29 E-1; iOS 302 ikizi).
 *
 * Kazanan oyuncunun sonucu sunucu alanı (öteki oyuncuların strike'ları) olmadan geldiğinde
 * kart kaybeden satırını («Sanal para — gerçek para hareket etmedi.») basıyordu. Web aynı dalda
 * onaylı `strike:result.noField` der (`StrikeStage.tsx` `standing()`, rengi `text-amber-dim`).
 * Karar ağacı web ile aynı: kazanmadı → düz ? düz : sanal · kazandı ∧ alan yok → alan.yok ·
 * alan var → yüzdelik / ilk sensin. Web'in `result.ranking` dalı yok: alan sonuçla aynı
 * cevapta gelir (Server `strike.service.ts` SETTLED ⇒ field), sonradan gelmez.
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import { StyleSheet } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { UyanisAkisi, type AkisBagimliliklari } from '../../src/sk/uyanis/akis';
import { StrikeSonucKarti } from '../../src/sk/uyanis/ekran/Strike';
import { r } from '../../src/sk/uyanis/ekran/parcalar';
import { STRIKE_ALAN_PENCERE_SAAT } from '../../src/sk/uyanis/cekirdek/kurallar';
import type { StrikeAlan, StrikeSonucu } from '../../src/sk/uyanis/servis/tipler';
import { kardes, olcumlu } from '../../tools/jest/kardesDepo';
import en from '../../src/sk/uyanis/dil/en.json';
import tr from '../../src/sk/uyanis/dil/tr.json';

jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }) }));

// Web `CryptoHighwayApp` (w-beat-247 6ab3b7c) `src/i18n/{en,tr}/strike.json` › `result.noField`
// — TR onay 29 W33 ONAY (bayt bayt; `{{h}}` ↔ `%@`).
const WEB_EN = 'No ranking for the last {{h}} h yet: other strikers come from the game server.';
const WEB_TR = "Son {{h}} saatin sıralaması henüz yok: diğer oyuncuların strike'ları oyun sunucusundan gelir.";
const DIL = { en: en as Record<string, string>, tr: tr as Record<string, string> };

// skDil() i18next.language'i okur; dil seçimi için yalnız dil kodu gerekir (uyanış tablosu kendi JSON'u).
beforeAll(async () => {
  await i18next.init({ lng: 'en', fallbackLng: false, resources: { en: { translation: {} }, tr: { translation: {} } } });
});

jest.useFakeTimers();
const acik: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => {
  await act(async () => acik.splice(0).forEach(t => t.unmount()));
  await i18next.changeLanguage('en');
});

const akisKur = () => {
  const b = {
    saat: { simdi: () => 0, kur: () => 0, sil: () => {} },
    uyku: () => new Promise<void>(() => {}),
    servis: {
      yukle: () => {}, strikeAcik: () => true, strikeAc: jest.fn(), strikeDurumu: jest.fn(), strikeKapat: jest.fn(),
      cuzdanBagliMi: () => false, cuzdanErtele: () => {}, cuzdanBagla: jest.fn(), arcadeAcik: () => false,
      arcadeTur: jest.fn(), arcadeGir: jest.fn(), arcadeDurum: jest.fn(), goldYukle: () => {},
    },
    besleme: () => 'cevrimdisi',
    metin: (k: string) => (en as Record<string, string>)[k] ?? k,
    ses: () => {}, yay: () => {}, vurusYaz: () => {}, tamamla: () => 'skFunTerminal',
  } as unknown as AkisBagimliliklari;
  return new UyanisAkisi(b, true, () => {}, 'strike-result');
};

const sonuc = (o: Partial<StrikeSonucu>): StrikeSonucu => ({
  strikeId: 's', status: 'SETTLED', side: 'long', entryPrice: 100, exitPrice: 101, pnlNet: 1.5, pnlPct: 3, won: true, gold: 0,
  gross: null, costs: null, movePct: null, breakEvenMovePct: null, field: null, ...o,
});
const alan = (o: Partial<StrikeAlan>): StrikeAlan => ({
  strikers: 0, windowHours: 12, percentile: null, rankAfter: 1, rankAtZero: 1, top: [], playersLive: null, ...o,
});

/** Sonuç satırı: ⓘ düğmesinin yanındaki `satirMetni` (metin + rengi). */
const ciz = async (s: StrikeSonucu, dil: 'en' | 'tr' = 'en') => {
  await i18next.changeLanguage(dil);
  let t!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    t = ReactTestRenderer.create(<StrikeSonucKarti akis={akisKur()} goldCercevesi={() => {}} sonuc={s} />);
  });
  acik.push(t);
  const metinler = t.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => ({ m: Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children ?? ''), renk: StyleSheet.flatten(n.props.style)?.color }));
  return metinler;
};
const bul = (ms: { m: string; renk: unknown }[], metin: string) => ms.find(x => x.m === metin);
const yok = (d: 'en' | 'tr', h: string) => DIL[d]['uyanis.sonuc.alan.yok']?.replace('%@', h);

describe('sonuç kartı · kazandı ∧ alan yok (onay 29 E-1)', () => {
  it('A1 EN: kazanan, alan yok → web noField sözü (24 h), kaybeden satırı DEĞİL', async () => {
    const ms = await ciz(sonuc({ field: null }));
    expect(bul(ms, WEB_EN.replace('{{h}}', '24'))).toBeTruthy();
    expect(bul(ms, en['uyanis.sonuc.sanal'])).toBeUndefined();
  });

  it('A2 TR: aynı dal TR onaylı sözü basar', async () => {
    const ms = await ciz(sonuc({ field: null }), 'tr');
    expect(bul(ms, WEB_TR.replace('{{h}}', '24'))).toBeTruthy();
    expect(bul(ms, tr['uyanis.sonuc.sanal'])).toBeUndefined();
  });

  it('A3 renk: alan-yok satırı soluk (web text-amber-dim), kazanan metni değil', async () => {
    const ms = await ciz(sonuc({ field: null }));
    const s = bul(ms, yok('en', '24') ?? '∅');
    expect(s?.renk).toBe(r().soluk);
    expect(r().soluk).not.toBe(r().metin);
  });

  it('A4 kaybeden ve düz dalları aynen', async () => {
    const kayip = await ciz(sonuc({ won: false, pnlNet: -1.2, pnlPct: -2.4 }));
    expect(bul(kayip, en['uyanis.sonuc.sanal'])?.renk).toBe(r().vurgu);
    expect(bul(kayip, yok('en', '24') ?? '∅')).toBeUndefined();
    const duz = await ciz(sonuc({ won: false, pnlNet: 0.001, pnlPct: 0.002 }));
    expect(bul(duz, en['uyanis.sonuc.duz'])).toBeTruthy();
  });

  it('A5 alan varken dallar aynen ve saat sunucunun windowHours\'u', async () => {
    const ilk = await ciz(sonuc({ field: alan({ windowHours: 12 }) }));
    expect(bul(ilk, en['uyanis.sonuc.alan.bos'].replace('%@', '12'))?.renk).toBe(r().metin);
    const yuzde = await ciz(sonuc({ field: alan({ strikers: 5, percentile: 60 }) }));
    expect(yuzde.some(x => x.m.startsWith('You beat') && x.m.includes('(last 12 h)'))).toBe(true);
  });

  it('A6 metin: EN/TR tablo web onaylı metniyle bayt bayt', () => {
    expect(DIL.en['uyanis.sonuc.alan.yok']).toBe(WEB_EN.replace('{{h}}', '%@'));
    expect(DIL.tr['uyanis.sonuc.alan.yok']).toBe(WEB_TR.replace('{{h}}', '%@'));
  });
});

const server = kardes('Server');
describe('pencere aynası', () => {
  olcumlu(server)('A7 STRIKE_ALAN_PENCERE_SAAT = Server ALAN_PENCERE_MS / 3 600 000', () => {
    const yol = server.dosya('src/features/sk-onboarding/strike.rules.ts');
    expect(yol).toBeDefined();
    const m = fs.readFileSync(path.resolve(yol as string), 'utf8').match(/export\s+const\s+ALAN_PENCERE_MS\s*=\s*([0-9_\s*]+?)\s*;?\s*$/m);
    expect(m).not.toBeNull();
    const ms = (m as RegExpMatchArray)[1].replace(/_/g, '').split('*').reduce((a, p) => a * Number(p.trim()), 1);
    expect(STRIKE_ALAN_PENCERE_SAAT).toBe(ms / 3_600_000);
  });
});
