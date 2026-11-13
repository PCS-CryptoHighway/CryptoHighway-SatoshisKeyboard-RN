/**
 * X114-D4-2 · LFA oyun ekranının dil tablosu.
 * Üreteç iOS'la birebir (`--dogrula`; iOS yoksa ⚪ atlanır) · anahtar kümesi = iOS `LFAPlayView`in
 * metin anahtarları · TR baytı iOS'tan · çoğul kategori · aksiyon rayı EN + TR.
 */
import React from 'react';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { kosullu, kardesKaynak } from '../../../../../tools/jest/kardesDepo';

let mockDil = 'en';
jest.mock('../../../kabuk/dil', () => {
  const gercek = jest.requireActual('../../../kabuk/dil');
  return { ...gercek, skDil: () => mockDil };
});

import { OYUN_DIL_TABLOSU, oyunCogul, oyunT, oyunTf } from '../dil';
import { AksiyonRayi } from '../AksiyonRayi';
import { useLFAStore } from '../../../../store/LFA/LFAStore';

const KLASOR = path.join(__dirname, '..');
const IOS = kardesKaynak('IOS').kok;
const iosVar = spawnSync('git', ['-C', IOS, 'rev-parse', '--git-dir']).status === 0;

/** iOS `LFAPlayView.swift` 3581d767 metin anahtarları: 21 (X114-D4 notu §2) + `Text("SCORE")` cümle-anahtarı. */
const EKRAN_ANAHTARLARI = [
  'SCORE',
  'etiket.aps', 'etiket.tap', 'etiket.ulti',
  'lfa.action.omeg.sub', 'lfa.action.one.sub', 'lfa.action.tap.sub', 'lfa.action.ulti.sub',
  'lfa.dojo.bridge.1', 'lfa.dojo.bridge.2', 'lfa.dojo.bridge.3', 'lfa.dojo.ritualTitle',
  'lfa.hint.omegNow', 'lfa.hint.ultiNow',
  'lfa.mantra.line1', 'lfa.mantra.line2', 'lfa.manual.a11y',
  'lfa.name.aps', 'lfa.name.tier', 'lfa.outbox.dropped', 'lfa.sensei.daysOnWatch', 'lfa.tier.idle',
  // Blok 563 D4-6: Dōjō ritüelinin mantrası — iOS `MantraVault.baseMantra` (üreteç `EK_KAYNAKLAR`).
  'lfa.mantra.base',
  // Blok 568 D4-6: Omegatsu sonuç ekranı — iOS `LFAOmegatsuResultHost` (üreteç `EK_KAYNAKLAR`; `lfa.run.notRanked.\(sebep)` → `ACILIM`).
  'lfa.chainNumber', 'lfa.omegatsu.chamberOpen', 'lfa.omegatsu.eyebrow', 'lfa.omegatsu.newPeak',
  'lfa.omegatsu.stat.peakAps', 'lfa.omegatsu.stat.score',
  'lfa.run.notRanked', 'lfa.run.notRanked.PACE', 'lfa.run.notRanked.CADENCE',
  'omegatsu.result.chainComplete', 'omegatsu.result.dailyStreakBonus', 'omegatsu.result.lfaAgain', 'omegatsu.result.tryAgain',
  'streak.first.keepAlive',
  // Blok 569: eşya düşüşü kartı — iOS `ItemDropPopup` (üreteç `EK_KAYNAKLAR`).
  'celebrate.drop.earned', 'drop.owned.bridge',
].sort();
const COGULLAR = ['lfa.outbox.dropped', 'lfa.sensei.daysOnWatch'];

afterEach(() => { mockDil = 'en'; });

kosullu(iosVar, 'IOS')('üretici --dogrula: tablo iOS Localizable (+ stringsdict) ile birebir', () => {
  const r = spawnSync('node', [path.join(KLASOR, 'dil/uret.mjs'), '--dogrula', '--ios', IOS], { encoding: 'utf8' });
  expect(r.stderr).toBe('');
  expect(r.status).toBe(0);
});

describe('tablo', () => {
  it('anahtar kümesi: ekranın 22 metin anahtarı + ritüel mantrası + sonuç ekranının 14 anahtarı + düşüş kartının 2 anahtarı + iki çoğulun #one/#other satırı; EN = TR', () => {
    const beklenen = [...EKRAN_ANAHTARLARI, ...COGULLAR.flatMap(k => [`${k}#one`, `${k}#other`])].sort();
    expect(Object.keys(OYUN_DIL_TABLOSU.en).sort()).toEqual(beklenen);
    expect(Object.keys(OYUN_DIL_TABLOSU.tr).sort()).toEqual(beklenen);
  });
  it('çapa kimliği (`lfa.game`) metin değil, tabloya girmez', () => {
    expect(OYUN_DIL_TABLOSU.en['lfa.game']).toBeUndefined();
  });
});

describe('oyunT / oyunTf / oyunCogul', () => {
  it('TR iOS baytı; EN yedeği; bilinmeyen anahtar kendisi', () => {
    mockDil = 'tr';
    expect(oyunT('lfa.action.ulti.sub')).toBe('KOMBOYU YAK');
    expect(oyunT('SCORE')).toBe('PUAN');
    expect(oyunT('yok.boyle.anahtar')).toBe('yok.boyle.anahtar');
    mockDil = 'en';
    expect(oyunT('lfa.action.ulti.sub')).toBe('BURN COMBO');
  });
  it('biçim: BOSS · %@ dile göre', () => {
    expect(oyunTf('lfa.action.omeg.sub', '8')).toBe('BOSS · 8s');
    mockDil = 'tr';
    expect(oyunTf('lfa.action.omeg.sub', '8')).toBe('BOSS · 8 sn');
  });
  it('çoğul: n === 1 → one, gerisi other (iOS AppLocale.plural değer sırası)', () => {
    expect(oyunCogul('lfa.sensei.daysOnWatch', 1, '1', 1, 'Ronin')).toBe('1 day on watch, Ronin. Again.');
    expect(oyunCogul('lfa.sensei.daysOnWatch', 3, '3', 3, 'Ronin')).toBe('3 days on watch, Ronin. Again.');
    expect(oyunCogul('lfa.outbox.dropped', 1, 1)).toBe(OYUN_DIL_TABLOSU.en['lfa.outbox.dropped#one'].replace('%d', '1'));
    mockDil = 'tr';
    expect(oyunCogul('lfa.outbox.dropped', 4, 4)).toBe('4 vuruş sayılmadı — bağlantı çok uzun koptu.');
  });
});

describe('aksiyon rayı tablodan okur', () => {
  const metinler = () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<AksiyonRayi />); });
    const m = r.root.findAll(n => typeof n.props.children === 'string').map(n => n.props.children as string);
    act(() => r.unmount());
    return m;
  };
  beforeEach(() => act(() => { useLFAStore.setState({ canUltimate: false, canOmegatsu: true, isOmegatsuActive: false }); }));
  it('TR: DOKUN · SALDIR · KOMBOYU YAK · BOSS · … sn', () => {
    mockDil = 'tr';
    const m = metinler();
    for (const s of ['DOKUN', 'SALDIR', 'ULTI', 'KOMBOYU YAK']) expect(m).toContain(s);
    expect(m.some(s => /^BOSS · .+ sn$/.test(s))).toBe(true);
  });
  it('EN: TAP · ATTACK · BURN COMBO · BOSS · …s', () => {
    const m = metinler();
    for (const s of ['TAP', 'ATTACK', 'ULTI', 'BURN COMBO']) expect(m).toContain(s);
    expect(m.some(s => /^BOSS · .+s$/.test(s))).toBe(true);
  });
});

describe('Blok 569 · eşya düşüşü kartı (iOS `ItemDropPopup`)', () => {
  it('köprü satırı ve toast eki iOS baytıyla', () => {
    expect(oyunT('drop.owned.bridge')).toBe('YOURS · SEE IT IN INVENTORY');
    expect(oyunT('celebrate.drop.earned')).toBe('earned');
    mockDil = 'tr';
    expect(oyunT('drop.owned.bridge')).toBe('SENİN · ENVANTERDE GÖR');
    expect(oyunT('celebrate.drop.earned')).toBe('kazanıldı');
  });
});
