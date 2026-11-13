/**
 * Blok 569 (X137) · kademe çerçevesinin büyük boyları — iOS `TierFrameSize` `.large` (drop kartı) ve `.hero`
 * (Primal drop): ölçü · toplam boy · köşe taşı · taç. Small (raf) davranışı `sk-defterler/kanit` testinde.
 */
import React from 'react';
import { View } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { CERCEVE_BOYLARI, TierCercevesi, type CerceveBoyu } from '../../../ekranlar/defterler/kanit/TierCercevesi';
import type { EsyaKademesi } from '../../../ekranlar/defterler/sicil/envanter';

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const cerceve = () =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/Components/Common/TierFrameView.swift`], { encoding: 'utf8' }).stdout;

kosulluBlok(iosVar, 'IOS')('iOS `TierFrameSize`', () => {
  it('dim · cornerRadius · gemSize: small 40/8/6 · large 60/10/9 · hero 100/12/11; taç ve toplam boy', () => {
    const k = cerceve();
    expect(k).toMatch(/var dim: CGFloat \{\s*switch self \{\s*case \.small: {2}return 40\s*case \.medium: return 44\s*case \.large: {2}return 60\s*case \.hero: {3}return 100/);
    expect(k).toMatch(/var cornerRadius: CGFloat \{\s*switch self \{\s*case \.small: {2}return 8\s*case \.medium: return 8\s*case \.large: {2}return 10\s*case \.hero: {3}return 12/);
    expect(k).toMatch(/var gemSize: CGFloat \{\s*switch self \{\s*case \.small: {2}return 6\s*case \.medium: return 7\s*case \.large: {2}return 9\s*case \.hero: {3}return 11/);
    expect(k).toMatch(/if tier == \.primalAncient && size != \.small \{\s*return size\.dim \+ size\.gemSize \* 2 \+ 4/);
    expect(k).toMatch(/if tier == \.primalAncient \{\s*PrimalBorderOverlay\(size: size\)\s*if size != \.small \{\s*crownIcon/);
    expect(k).toMatch(/Image\(systemName: "crown\.fill"\)\s*\.font\(\.system\(size: size\.gemSize \* 2\)\)[\s\S]{0,200}colors: \[Color\.brandGold, Color\.tierAncient\][\s\S]{0,300}\.offset\(y: -\(size\.dim \/ 2 \+ size\.gemSize \* 0\.5\)\)/);
    expect(CERCEVE_BOYLARI).toEqual({ small: { dim: 40, kose: 8, tas: 6 }, large: { dim: 60, kose: 10, tas: 9 }, hero: { dim: 100, kose: 12, tas: 11 } });
  });
});

const ciz = (tier: EsyaKademesi, boy?: CerceveBoyu) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<TierCercevesi tier={tier} boy={boy}><View testID="ic" /></TierCercevesi>); });
  return r;
};
const kok = (r: ReactTestRenderer.ReactTestRenderer, tier: string) => r.root.findAll(n => n.props.testID === `kanit-cerceve-${tier}` && typeof n.type === 'string')[0];
const tacVar = (r: ReactTestRenderer.ReactTestRenderer) => r.root.findAll(n => n.props.testID === 'kanit-cerceve-tac').length > 0;

describe('boylar', () => {
  it('large: Ancient 64 kare, taç yok; içerik kenar kadar içeride', () => {
    const r = ciz('ANCIENT', 'large');
    expect(kok(r, 'ANCIENT').props.style).toMatchObject({ width: 64, height: 64 });
    expect(tacVar(r)).toBe(false);
    const ic = r.root.findAll(n => n.props.testID === 'ic')[0].parent!.parent!;
    expect(Object.assign({}, ...[ic.props.style].flat())).toMatchObject({ left: 2 + 3, top: 2 + 3, width: 60 - 6, height: 60 - 6 });
  });
  it('hero Primal: genişlik 108, boy 100 + 2·11 + 4 = 126, taç var', () => {
    const r = ciz('PRIMAL_ANCIENT', 'hero');
    expect(kok(r, 'PRIMAL_ANCIENT').props.style).toMatchObject({ width: 108, height: 126 });
    expect(tacVar(r)).toBe(true);
  });
  it('small Primal taçsız ve kare (raf); Standard large 60', () => {
    const r = ciz('PRIMAL_ANCIENT');
    expect(kok(r, 'PRIMAL_ANCIENT').props.style).toMatchObject({ width: 48, height: 48 });
    expect(tacVar(r)).toBe(false);
    expect(kok(ciz('STANDARD', 'large'), 'STANDARD').props.style).toMatchObject({ width: 60, height: 60 });
  });
});
