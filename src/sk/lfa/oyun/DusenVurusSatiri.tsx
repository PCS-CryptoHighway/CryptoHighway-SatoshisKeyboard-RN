/**
 * Düşen vuruş beyanı (X114-D4-5 → D4-6; iOS `LFAPlayView` L765–787 `lfaOutboxDrops` → `realizePop`).
 *
 * Bağlantı 25 sn'den uzun koptuysa kuyruktaki eski vuruşlar sunucuya gidemez (sunucu ±30 sn dışını
 * reddeder). Kaybın kendisi değil, GİZLİ olması kusurdur (iOS 20.40): oyuncuya söylenir. Ton bir
 * BEYAN: `.subtle` · `.loss` · soluk açık (`rdlSolukAcik`), sessiz, titreşimsiz; suçlama ve «tekrar
 * dene» yok. Metin iOS çoğulu `lfa.outbox.dropped` (D4-2 tablosu). Yalnız oyun ekranı açıkken.
 *
 * Blok 568: iOS gibi merkez pop'a (`kaplama/Patlama`) yazar; D4-5'in geçici satırı bu bileşenin yerini
 * pop'a bıraktı (aynı metin, aynı ton). Görünmez yaprak: kendi görünümü yok.
 */
import React, { useEffect } from 'react';
import { useTema } from '../../tema';
import { lfaDusenVurusDinle } from '../../../store/LFA/lfaSoket';
import { oyunCogul } from './dil';
import { DUSEN_VURUS } from './kaplama/patlama';
import { patlamaYolla } from './kaplama/PatlamaKatmani';

export const DusenVurusSatiri: React.FC = () => {
  // iOS `Color.rdlSolukAcik` = palet `soluk` (Pro'da asset BEBEBE; RN Pro paleti 94A3B8 — bilinen fark).
  const solukAcik = useTema().renk.soluk;
  useEffect(
    () => lfaDusenVurusDinle(n => patlamaYolla({ heroText: oyunCogul('lfa.outbox.dropped', n, n), ...DUSEN_VURUS, aksan: solukAcik })),
    [solukAcik],
  );
  return null;
};
