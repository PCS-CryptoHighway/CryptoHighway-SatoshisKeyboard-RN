/**
 * Ekran hâli (A-25; iOS `SKPiyasaDurumu`) — sunucunun söylediği hâl.
 * Üçüncü hâl (veri var) bir satır değil ekranın kendisidir.
 */
import { piyasaT } from './metin';
import { hataSinifla, type PiyasaHatasi } from './servis';

export type PiyasaDurumu = 'yukleniyor' | 'offline' | 'kapali' | 'bos' | 'hazir';

export const durumHatadan = (e: unknown): PiyasaDurumu => (hataSinifla(e) === 'modulKapali' ? 'kapali' : 'offline');

export const durumSatiri = (d: PiyasaDurumu): string | null => {
  switch (d) {
    case 'yukleniyor':
      return piyasaT('sk.m3.piyasa.durum.yukleniyor', 'READING THE SERVER…');
    case 'offline':
      return piyasaT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED');
    case 'kapali':
      return piyasaT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
    case 'bos':
      return piyasaT('sk.m3.durum.bos', 'EMPTY · NO ENTRIES YET');
    default:
      return null;
  }
};

/** Tek satır dürüst hata metni (EN + TR; iOS `SKPiyasaHatasi.metin`). */
export const hataMetni = (h: PiyasaHatasi): string => {
  switch (h) {
    case 'tickerGecersiz':
      return piyasaT('sk.m3.piyasa.hata.ticker', 'TICKER · 2–8 LETTERS OR DIGITS, NOT A LIVE COIN');
    case 'tickerAlinmis':
      return piyasaT('sk.m3.piyasa.hata.tickerAlinmis', 'TICKER · TAKEN');
    case 'goldYok':
      return piyasaT('sk.m3.piyasa.hata.gold', 'NOT ENOUGH GOLD');
    case 'bakiyeYok':
      return piyasaT('sk.m3.piyasa.hata.bakiye', 'NOT ENOUGH VIRTUAL $');
    case 'tokenYok':
      return piyasaT('sk.m3.piyasa.hata.token', 'NOTHING TO SELL');
    case 'lansmanBitti':
      return piyasaT('sk.m3.piyasa.hata.bitti', 'EXPIRED · NO TRADE FOR 6 H · SELLING STAYS OPEN');
    case 'kurucuDegil':
      return piyasaT('sk.m3.piyasa.hata.kurucu', 'ONLY THE CREATOR CLAIMS FEES');
    case 'talepYok':
      return piyasaT('sk.m3.piyasa.hata.talepYok', 'NOTHING TO CLAIM');
    case 'bugunTalepEdildi':
      return piyasaT('sk.m3.piyasa.hata.talepBugun', 'CLAIMED TODAY · ONCE A DAY');
    case 'shortYok':
      return piyasaT('sk.m3.piyasa.hata.short', 'SHORT NOT AVAILABLE · NO ONE LENDS THIS TOKEN');
    case 'pozisyonAcik':
      return piyasaT('sk.m3.piyasa.hata.pozisyonAcik', 'ONE OPEN POSITION PER TOKEN');
    case 'pozisyonAcikDegil':
      return piyasaT('sk.m3.piyasa.hata.pozisyonKapali', 'POSITION ALREADY CLOSED');
    case 'emirAcikDegil':
      return piyasaT('sk.m3.piyasa.hata.emirKapali', 'ORDER ALREADY FILLED OR CANCELLED');
    case 'bulunamadi':
      return piyasaT('sk.m3.piyasa.hata.bulunamadi', 'NOT FOUND · GONE FROM THE FEED');
    case 'modulKapali':
      return piyasaT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
    default:
      return piyasaT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED');
  }
};
