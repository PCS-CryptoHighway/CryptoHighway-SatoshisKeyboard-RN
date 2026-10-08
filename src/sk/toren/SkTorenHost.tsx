/**
 * KÜRESEL TÖREN HOST'U — iOS `AchievementCelebrationHost` (MainTabView'a bir kez
 * takılı) karşılığı. `AppNavigator`da `SheetHost`tan sonra BİR kez takılır.
 *
 * Yeni kuyruk ya da çizici YOK: A-18 `useTorenKuyrugu` + `TorenKatmani` yeniden
 * kullanılır (iOS: "mevcut achievement host'unu reuse, ekstra host YOK").
 * Takılıyken İlerleme ekranlarının iç katmanı çizmez (`kureselHost`) → çift tören yok.
 *
 * Kuyruğa yalnız sunucu cevabı yazar (günlük tahsil · tally · THE ROAD · başarımlar ·
 * pano temizlendi). Aynı anda tek tören, sıra FIFO, aynı id ikinci kez girmez.
 *
 * Küresel katman olduğu için ses/haptik ayarını (`sfxEnabled` / `hapticEnabled`)
 * açılışta bir kez okur (A-5 adaptörü ateşleme anında bu değeri kullanır).
 */
import React, { useEffect } from 'react';
import { TorenKatmani } from '../ekranlar/ilerleme/ortak';
import { useTorenKuyrugu } from '../ekranlar/ilerleme/durum';
import { useGeriBildirimAyari } from '../fx/ayar';

export const SkTorenHost: React.FC = () => {
  const kureselHostTak = useTorenKuyrugu(s => s.kureselHostTak);
  useEffect(() => kureselHostTak(), [kureselHostTak]);
  useEffect(() => {
    useGeriBildirimAyari.getState().yukle().catch(() => undefined);
  }, []);
  return <TorenKatmani />;
};
