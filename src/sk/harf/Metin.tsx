/**
 * SK `Text` — büyük harfi cihazın yereline bırakmaz (RN-tr-bicim, 2026-10-08).
 *
 * Android `textTransform: 'uppercase'` → `uppercase(Locale.getDefault())`
 * (`ReactAndroid/.../TextTransform.kt`): dil cihazındır, oyunun değil. Bu bileşen
 * düzleşmiş stil `uppercase` ise dizeyi JS'te metnin KENDİ diliyle büyütür
 * (`buyukHarf(…, 'dil')`, `./harf`) ve yerel dönüşümü kapatır (`textTransform:
 * 'none'`). Tema rol yazıları (`buyukHarf: true` — bölüm, etiket, rozet, düğme…)
 * ve CH stillerinin `uppercase`ı aynen kalır; büyütmeyi yapan yer değişir.
 *
 * İç içe yazı: üstü büyük olan `Text` bağlamla büyür (yerel miras kapalı olduğu
 * için); kendi stili `none`/`lowercase` diyen iç yazı mirası keser.
 * `harfDili` = web `lang="en"`: dili belli metin (veri adı) için açık dil.
 *
 * `tools/nobet/tr_bicim.py`: büyük harf kaynağı olan dosya `Text`i
 * 'react-native'den değil buradan alır.
 */
import React, { createContext, useContext } from 'react';
import { StyleSheet, Text as RNText } from 'react-native';
import { buyukHarf, buyukHarfDilde, type HarfDili } from './harf';

type Ust = { readonly buyuk: boolean; readonly dil?: HarfDili };
const DUZ: Ust = { buyuk: false };
const UstKasa = createContext<Ust>(DUZ);

const KAPALI = { textTransform: 'none' } as const;

const buyut = (c: React.ReactNode, dil: HarfDili | undefined): React.ReactNode =>
  typeof c === 'string' ? (dil ? buyukHarfDilde(c, dil) : buyukHarf(c, 'dil')) : c;

export type MetinProps = React.ComponentProps<typeof RNText> & {
  /** Metnin dili belliyse (İngilizce veri adı → `'en'`); yoksa katalogdan bulunur. */
  harfDili?: HarfDili;
};

export const Text = ({ harfDili, style, children, ...rest }: MetinProps): React.ReactElement => {
  const ust = useContext(UstKasa);
  const kasa = style ? StyleSheet.flatten(style)?.textTransform : undefined;
  const buyuk = kasa === undefined ? ust.buyuk : kasa === 'uppercase';
  if (!buyuk) {
    const duz = React.createElement(RNText, { ...rest, style }, children);
    return ust.buyuk ? <UstKasa.Provider value={DUZ}>{duz}</UstKasa.Provider> : duz;
  }
  const dil = harfDili ?? ust.dil;
  const cocuklar = Array.isArray(children) ? children.map(c => buyut(c, dil)) : [buyut(children, dil)];
  const el = React.createElement(RNText, { ...rest, style: kasa === 'uppercase' ? [style, KAPALI] : style }, ...cocuklar);
  return ust.buyuk && ust.dil === dil ? el : <UstKasa.Provider value={{ buyuk: true, dil }}>{el}</UstKasa.Provider>;
};
