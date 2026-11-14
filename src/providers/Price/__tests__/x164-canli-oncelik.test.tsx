/**
 * X164 — iOS X157'nin RN ölçümü: REST fiyatı taze WS fiyatını eziyor mu? Hüküm: **gerek yok** (yapısal).
 * iOS hatası: `/market/tickers` (CoinGecko, 30 sn önbellek) taze soket fiyatının üstüne yazıyordu. RN'de:
 *
 *  Ç1 fiyat deposuna (`fiyatDeposu`) yazan TEK yol `fiyatlariAl` ve onu çağıran TEK yer `WebSocketProvider`ın
 *     `market:price_update` dalı (kaynak taraması). REST yanıtı depoya hiç girmez.
 *  Ç2 `/market/tickers` okuyan her dosya depoya yazmaz; ticker `currentPrice` yalnız 24 sa referansında okunur
 *     (`useSymbolStats`: referans = ticker fiyatı − 24 sa değişim), ekrana basılan fiyat olarak değil.
 *  Ç3 gösterilen fiyat WS'ten: ticker 30 sn bayat başka bir fiyat taşırken `useLiveTicker` ve `useSymbolStats`
 *     WS fiyatını verir; WS yokken (OFFLINE) ticker fiyatına DÜŞMEZ (eski REST sayısı gösterilmez).
 * Terminal grafiği (X231, `sk-x231-rn-mum`) ayrı: yeni dakikada REST geçmişi tikin açtığı mumu silmez (`mumBirlestir`,
 * Train X148); o dalın `x231-mum.test` B3/B4'ü çiviler.
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { sinirliSpawnSync as spawnSync } from '../../../../tools/jest/altSurec';

const mockAni = { fiyat: 83_160 as number | null, durum: 'LIVE' as string, zaman: 0 as number | null };
const mockTicker = { symbol: 'BTC', currentPrice: 81_000, priceChange24h: -1_000, priceChangePercentage24h: -1.2 };
jest.mock('../hooks', () => ({
  useCanliFiyat: () => mockAni,
  usePazarTickeri: () => mockTicker,
}));

import { useLiveTicker } from '../../../hook/useLiveTicker';
import { useSymbolStats } from '../../../hook/useSymbolStats';

const KOK = path.resolve(__dirname, '../../../..');
const izlenen = (): string[] =>
  spawnSync('git', ['-C', KOK, 'ls-files', '-z', '--', 'src', 'App.tsx', 'index.js'], { encoding: 'utf8' })
    .stdout.split('\0')
    .filter(f => /\.(ts|tsx|js|jsx)$/.test(f) && !/__tests__|\.test\./.test(f));
const oku = (f: string) => fs.readFileSync(path.join(KOK, f), 'utf8');

describe('X164 · REST taze WS fiyatını ezmez (iOS X157 ölçümü)', () => {
  it('Ç1 depoya tek yazan WS: fiyatlariAl yalnız WebSocketProvider market:price_update dalında', () => {
    const dosyalar = izlenen();
    expect(dosyalar.length).toBeGreaterThan(500); // vakum değil
    const yazanlar = dosyalar.filter(f => /fiyatDeposu\.fiyatlariAl\(/.test(oku(f)));
    expect(yazanlar).toStrictEqual(['src/providers/WebSocketProvider/WebSocketProvider.tsx']);
    const ws = oku('src/providers/WebSocketProvider/WebSocketProvider.tsx');
    expect(ws).toMatch(/mesaj\.type === 'market:price_update'\) \{\s*\/\/[^\n]*\n\s*fiyatDeposu\.fiyatlariAl\(mesaj\.payload\);/);
    // depo API'sinde fiyat yazan başka uç yok
    const depo = oku('src/providers/Price/fiyatDeposu.ts');
    const uclar = [...depo.matchAll(/^ {4}([a-zA-Z]+)(?:\(|: )/gm)].map(m => m[1]);
    expect(uclar.filter(u => /al$|yaz|guncelle|ekle|set/i.test(u))).toStrictEqual(['fiyatlariAl']);
  });

  it('Ç2 tickers okuyan dosyalar depoya yazmaz; currentPrice ekrana fiyat olarak basılmaz', () => {
    const tickerOkuyan = izlenen().filter(f => /tickerlariGetir|usePazarTickerlari|usePazarTickeri/.test(oku(f)));
    expect(tickerOkuyan.length).toBeGreaterThan(0);
    for (const f of tickerOkuyan) expect([f, /fiyatDeposu\.fiyatlariAl/.test(oku(f))]).toStrictEqual([f, false]);
    // ayrıştırıcının kendisi (`pazarIstemcisi.tickerlariCoz`) alanı okur; tüketici değildir
    const okuyanlar = izlenen().filter(
      f => f !== 'src/providers/Price/pazarIstemcisi.ts' && /\.currentPrice\b/.test(oku(f)) && /usePazarTicker|PazarTicker/.test(oku(f)),
    );
    expect(okuyanlar).toStrictEqual(['src/hook/useSymbolStats.ts']);
    expect(oku('src/hook/useSymbolStats.ts')).toMatch(/ticker\.currentPrice - ticker\.priceChange24h/);
  });

  it('Ç3 gösterilen fiyat WS; ticker bayat fiyatı ekrana çıkmaz; OFFLINE ticker fiyatına düşmez', () => {
    let lt: ReturnType<typeof useLiveTicker> | null = null;
    let st: ReturnType<typeof useSymbolStats> | null = null;
    const Olc = () => {
      lt = useLiveTicker('BTC');
      st = useSymbolStats('BTC');
      return null;
    };
    act(() => {
      TestRenderer.create(<Olc />);
    });
    expect([lt!.price, st!.currentPrice]).toStrictEqual([83_160, 83_160]);
    expect(st!.pnl24hUsd).toBeCloseTo(83_160 - (81_000 - -1_000), 6);
    mockAni.durum = 'OFFLINE';
    act(() => {
      TestRenderer.create(<Olc />);
    });
    expect([lt!.price, lt!.formattedPrice, st!.currentPrice]).toStrictEqual([0, 'OFFLINE', 0]);
  });
});
