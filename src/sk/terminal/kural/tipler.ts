/**
 * Kural kopyasının (`perps.rules.ts`) dışarıdan istediği iki tip — Server
 * `sk-cekirdek/sk.config.ts` › `Market`/`MarketId` ve `sk-klavye/keyboard.rules.ts`
 * › `Mode` ile ALAN ALAN aynı (Server 07838f36). Değerler istemcide YAZILMAZ:
 * pazar tablosu `GET /sk/terminal/markets`ten gelir (ücretler sunucunundur).
 */
export type MarketId = 'BTC' | 'ETH' | 'SOL' | 'JUP';

export type Market = {
  id: MarketId;
  symbol: string;
  name: string;
  openFeeBps: number;
  closeFeeBps: number;
  impactUsdPerBps: number;
  borrowPctPerHour: number;
  slippageBps: number;
};

/** Prototip adı: `play` = Fun · `craft` = Ranked (kanon bu adları imzalar). */
export type Mode = 'play' | 'craft';
