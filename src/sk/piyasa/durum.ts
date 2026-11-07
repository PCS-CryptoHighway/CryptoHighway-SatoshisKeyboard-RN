/**
 * Ekran hâli (A-25; iOS `SKPiyasaDurumu`) — sunucunun söylediği hâl.
 * Üçüncü hâl (veri var) bir satır değil ekranın kendisidir.
 */
import { piyasaT } from './metin';
import i18next from 'i18next';
import { paketT } from '../paket/dil';
import { hataSinifla, type PiyasaHatasi } from './servis';

/**
 * `hesap`: sunucu cevap verdi, önce hesap bağlanmalı (iOS `SKPiyasaDurumu.hesap`, Blok 210) — OFFLINE de kapalı da değil.
 * `istekReddi`: tanınmayan 4xx — sunucu cevap verdi, isteği kabul etmedi (KARAR 97; RN X41).
 * `sinirli`: 429 — sunucu sınırladı, istek işlenmedi (iOS `SKPiyasaDurumu.sinirli`; RN X45).
 */
export type PiyasaDurumu = 'yukleniyor' | 'offline' | 'kapali' | 'hesap' | 'istekReddi' | 'sinirli' | 'bos' | 'hazir';

export const durumHatadan = (e: unknown): PiyasaDurumu => {
  switch (hataSinifla(e)) {
    case 'modulKapali':
      return 'kapali';
    case 'hesapGerekli':
      return 'hesap';
    case 'istekReddi':
      return 'istekReddi';
    case 'sinirli':
      return 'sinirli';
    default:
      return 'offline';
  }
};

export const durumSatiri = (d: PiyasaDurumu): string | null => {
  switch (d) {
    case 'yukleniyor':
      return piyasaT('sk.m3.piyasa.durum.yukleniyor', 'READING THE SERVER…');
    case 'offline':
      return piyasaT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED');
    case 'kapali':
      return piyasaT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
    case 'hesap':
      // iOS `SKM3KokDurumu.hesap.metin` — onaylı hesap cümlesi (paket tablosu, `SkCuzdanHareketleri` emsali).
      return paketT('sk.paket.hata.hesap', 'Connect your account with Apple or Google first.');
    case 'istekReddi':
      return piyasaT('sk.m3.durum.istekReddi', 'REQUEST NOT ACCEPTED');
    case 'sinirli':
      // iOS `SKM3KokDurumu.sinirli.metin` (`sk.m3.durum.sinirli`, Onay 218; kabuk tablosunda).
      return piyasaT('sk.m3.durum.sinirli', 'TOO MANY REQUESTS · WAIT A MINUTE');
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
      return piyasaT('sk.m3.piyasa.hata.ticker', 'Ticker: 2–8 letters or digits, not a live coin.');
    case 'tickerAlinmis':
      return piyasaT('sk.m3.piyasa.hata.tickerAlinmis', 'Ticker taken.');
    case 'goldYok':
      return piyasaT('sk.m3.piyasa.hata.gold', 'Not enough gold.');
    case 'bakiyeYok':
      return piyasaT('sk.m3.piyasa.hata.bakiye', 'Not enough virtual $.');
    case 'tokenYok':
      return piyasaT('sk.m3.piyasa.hata.token', 'Nothing to sell.');
    case 'lansmanBitti':
      return piyasaT('sk.m3.piyasa.hata.bitti', 'Expired. No trade for 6 h; selling stays open.');
    case 'kurucuDegil':
      return piyasaT('sk.m3.piyasa.hata.kurucu', 'Only the creator claims fees.');
    case 'talepYok':
      return piyasaT('sk.m3.piyasa.hata.talepYok', 'Nothing to claim.');
    case 'bugunTalepEdildi':
      return piyasaT('sk.m3.piyasa.hata.talepBugun', 'Claimed today. Once a day.');
    case 'shortYok':
      return piyasaT('sk.m3.piyasa.hata.short', 'Short not available. No one lends this token.');
    case 'pozisyonAcik':
      return piyasaT('sk.m3.piyasa.hata.pozisyonAcik', 'One open position per token.');
    case 'pozisyonAcikDegil':
      return piyasaT('sk.m3.piyasa.hata.pozisyonKapali', 'Position already closed.');
    case 'emirAcikDegil':
      return piyasaT('sk.m3.piyasa.hata.emirKapali', 'Order already filled or cancelled.');
    case 'bulunamadi':
      return piyasaT('sk.m3.piyasa.hata.bulunamadi', 'Not found. Gone from the feed.');
    case 'modulKapali':
      return piyasaT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
    case 'istekReddi':
      return piyasaT('sk.m3.piyasa.hata.istekReddi', 'Request not accepted.');
    case 'hesapGerekli':
      return paketT('sk.paket.hata.hesap', 'Connect your account with Apple or Google first.');
    case 'sinirli':
      // iOS `SKIstekReddiSatiri.sinirliMetin` (`errors.backend.rateLimited`, iOS 78ce4cef): eylem hatası CÜMLE biçimi; ekran
      // satırı (`durumSatiri('sinirli')`, BÜYÜK HARF kök ailesi) ayrı rol. Anahtar uygulama dil dosyasında (`sefer/durum` emsali).
      return i18next.exists?.('errors.backend.rateLimited')
        ? i18next.t('errors.backend.rateLimited')
        : 'Too many attempts. Give it a minute and try again.';
    default:
      return piyasaT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED');
  }
};
