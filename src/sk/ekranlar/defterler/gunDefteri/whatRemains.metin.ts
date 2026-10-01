/**
 * WHAT REMAINS'İN METİN KAPISI (A-17) — iOS `Components/WhatRemains/WhatRemainsMetin.swift`.
 *
 * iOS bu şeridin cümlesini KENDİ tablosunda tutar (`WhatRemains.strings`) ve
 * kodda bir EN YEDEĞİ taşır (`enYedek`): tablo bundle'a ulaşmazsa ekranda
 * anahtar adı değil DOĞRU İNGİLİZCE görünür. Burada da aynı sıra:
 *   1. defterlerin üretilmiş tablosu (`dil/{en,tr}.json`, seçili dil) — anahtar
 *      oradaysa O kazanır;
 *   2. yoksa iOS `enYedek`in birebir aynası (aşağıda);
 *   3. o da yoksa anahtarın kendisi (iOS gibi; uydurma cümle yok).
 *
 * ⚠ BUGÜN `WhatRemains` TABLOSU `dil-cikar.mjs › TABLOLAR`DA YOK → TR oyuncu
 *   bu şeridi İngilizce görür (iOS'un tablo-yok yedeğiyle aynı hâl). Tablo
 *   eklenip `dil/*.json` yeniden üretildiğinde 1. adım TR'yi kendiliğinden
 *   getirir; bu dosyaya dokunulmaz.
 *
 * ⚠ BASAMAK ADLARI, SATIRLARI ve ÖDÜLLER burada YOK: sunucunun katalogundan
 *   gelir (`GET /ledger` → `katalog`). İstemci eşik/ödül UYDURMAZ.
 */
import { dt, dtVarMi, iosBicim, type BicimArg } from '../ortak/metin';

/** EN KANONİK GÖVDE — iOS `WhatRemainsMetin.enYedek` (= `en.lproj/WhatRemains.strings`) ile BİREBİR. */
export const WHAT_REMAINS_EN_YEDEK: Readonly<Record<string, string>> = {
  'whatRemains.a11y.claim': 'Take this rung. Reward: %@ gold.',
  'whatRemains.a11y.counter.CHAINS': 'Chains, lifetime total: %@. This number never resets.',
  'whatRemains.a11y.counter.DEEPEST_CHAIN': 'Deepest chain: %@. A peak — it only rises.',
  'whatRemains.a11y.counter.LONGEST_WATCH': 'Longest watch: %@ days. A peak — it stands even after a streak breaks.',
  'whatRemains.a11y.counter.PEAK_COMBO': 'Peak combo: %@. A peak — it only rises.',
  'whatRemains.a11y.rung': 'Rung %1$@. Reached at %2$@ chains.',
  'whatRemains.claim.cta': 'TAKE IT',
  'whatRemains.counter.CHAINS': 'CHAINS',
  'whatRemains.counter.DEEPEST_CHAIN': 'DEEPEST CHAIN',
  'whatRemains.counter.LONGEST_WATCH': 'LONGEST WATCH',
  'whatRemains.counter.PEAK_COMBO': 'PEAK COMBO',
  'whatRemains.empty': 'NOT YET — the third clock has nothing yet. One chain starts it, and nothing takes it back.',
  'whatRemains.lore.1': 'Two clocks run under this game and both of them forget.',
  'whatRemains.lore.2': 'The day forgets at midnight. The week forgets on the seventh turn.',
  'whatRemains.lore.3': 'This page is the third clock. It has no hands and it does not turn.',
  'whatRemains.lore.4': 'It only holds what you already did, in the order you did it.',
  'whatRemains.lore.5': 'Nothing here can be bought, shortened, frozen or paid back later.',
  'whatRemains.lore.6': 'That is not a rule against you. That is the only reason it is worth anything.',
  'whatRemains.mantra': 'MIDNIGHT TAKES THE DAY. IT DOES NOT TAKE THIS.',
  'whatRemains.rung.CHAINS_1000.title': 'THE FOURTH DIGIT',
  'whatRemains.rung.CHAINS_16000.title': 'STILL HERE',
  'whatRemains.rung.CHAINS_250.title': 'THE DAY RESETS, THIS DOES NOT',
  'whatRemains.rung.CHAINS_4000.title': 'NO ONE ASKED YOU TO',
  'whatRemains.rung.CHAINS_50.title': 'THE HAND LEARNS',
  'whatRemains.section.counters': 'WHAT IT HOLDS',
  'whatRemains.section.rungs': 'WHAT IT PAYS',
  'whatRemains.state.guest': 'The count keeps running on a guest account. The reward needs a linked one.',
  'whatRemains.state.locked': 'Not reached yet.',
  'whatRemains.state.ready': 'Reached. Yours to take.',
  'whatRemains.state.taken': 'TAKEN',
  'whatRemains.state.taking': 'Taking…',
  'whatRemains.title': 'WHAT REMAINS',
};

/** iOS `WhatRemainsMetin.t` — tablo → EN yedek → anahtar. */
export const wrt = (anahtar: string): string =>
  dtVarMi(anahtar) ? dt(anahtar) : WHAT_REMAINS_EN_YEDEK[anahtar] ?? anahtar;

/** iOS `WhatRemainsMetin.tf` — `String(format:)`. */
export const wrtf = (anahtar: string, ...args: BicimArg[]): string => iosBicim(wrt(anahtar), args);
