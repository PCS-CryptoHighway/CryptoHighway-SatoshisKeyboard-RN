/**
 * YUMUŞAK PARA GEÇİDİ — RN'in tek kapısı (h.34 · KARAR 52; RN-merchant-p1x 2026-10-08).
 *
 * Eşya pazarında (Merchant · Pro · Caravan · Swap) bir çiftin kotası ya
 * oyuncunun cüzdanındaki para (sanal $) ya da bir eşyadır (GOLD, KEYBOARD…).
 * Server 2026-04'te enum'u `USD|ITEM` → `P1X|ITEM` göç ettirdi ve
 * `quoteItemName`i `'P1X'` gönderiyor (`trade.pair.service.ts`, işlem geçmişi
 * `market.trade.service.ts` `?? 'P1X'`); RN `=== 'USD'` bekliyordu → sanal $
 * dalı hiç çalışmadı, oyuncu "P1X" adını ve ham defter sayısını gördü.
 *
 * Kanonik ikiz: iOS `P1XSymbol.softCurrencyCodes` {P1X, USD} + `isSoftCurrency`
 * (büyük harf). İki kod da kabul edilir: üretim DB'sinin hangisini taşıdığı
 * ölçülmedi; birini atmak yeni bir sessiz kayıp doğurur. Karşılaştıran HER
 * yüzey buradan geçer (`tools/nobet/sanal_dolar.py` Y7).
 *
 * Birim: yumuşak para çiftinde fiyat, toplam, hacim ve teklif P1X defteridir
 * (Server `matching.engine.ts` toplamı doğrudan P1X bakiyesinden düşer;
 * 100 P1X = $1). Gösterim `p1xMetni` (÷100), oyuncu girdisi `girdidenP1x`
 * (×100); gövde ve store P1X kalır (KARAR 52 g · j).
 */
import { girdidenP1x, p1xMetni, type ParaDili } from './sanalDolar';

/** Sunucunun yumuşak para kodları (iOS `softCurrencyCodes`). */
export const YUMUSAK_PARA_KODLARI: readonly string[] = ['P1X', 'USD'];

/** Kod oyuncunun cüzdanındaki para mı (sanal $), yoksa bir eşya mı? `null` → hayır. */
export const yumusakParaMi = (kod: string | null | undefined): boolean =>
  kod != null && YUMUSAK_PARA_KODLARI.includes(kod.trim().toUpperCase());

/** Cümle içi birim adı: yumuşak para → virtual $ / sanal $; eşya kendi adıyla (iOS `birimAdi`). */
export const birimAdi = (kod: string | null | undefined, itemAdi: string | null | undefined, dil: ParaDili): string =>
  yumusakParaMi(kod) ? (dil === 'tr' ? 'sanal $' : 'virtual $') : itemAdi ?? kod ?? '';

/**
 * Kota tutarı kendi birimiyle: yumuşak parada sanal $ (`$12.40`, ÷100);
 * eşya kotasında çağıranın biçimi (`esya`) — her yüzey kendi eşya biçimini korur.
 */
export const kotaTutari = (
  ham: number | string,
  kod: string | null | undefined,
  dil: ParaDili,
  esya: (n: number) => string,
): string => (yumusakParaMi(kod) ? p1xMetni(ham, dil) : esya(Number(ham)));

/** Oyuncunun yazdığı fiyat sunucuya: yumuşak parada $ → P1X (×100), eşyada aynen (iOS `gonderim`). */
export const gonderim = (girdi: string, kod: string | null | undefined): string =>
  yumusakParaMi(kod) ? girdidenP1x(girdi) : girdi;
