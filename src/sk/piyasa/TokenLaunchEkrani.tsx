/**
 * TOKEN LAUNCH ekranı (A-25; iOS `SKTokenLaunchEkrani`, çekmece › TOKEN LAUNCH).
 *
 * Tek sütun: canlı lansmanlar · seçili tokenin detayı · yeni token formu ·
 * senin tokenlerin. Hepsi `sk-piyasa`dan; kalabalık, sniper botu, panik
 * boşaltması YOK; akış yalnız gerçek lansmanlar (KARAR 29, M3 §9 D5).
 * Boş akış dürüst boş ("EMPTY · NO LAUNCH IN THE LAST 90 MIN · BE THE
 * FIRST") ve form açık; bağlantı yoksa OFFLINE, bayrak kapalıysa kapalı.
 */
import React, { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import type { SkDunyaAdi } from '../kabuk/sozlesme';
import { durumSatiri } from './durum';
import { YEDEK_OKUMA_MS } from './servis';
import { EkranCercevesi } from './EkranCercevesi';
import { PDurum, PKart } from './parcalar';
import { AkisKarti, BenimkilerKarti, LaunchDetayi, LaunchFormu } from './LaunchKartlari';
import { launchDeposuKur, seciliKart, type LaunchDeposu } from './launchModeli';

type Props = { dunya?: SkDunyaAdi; altPay?: number; depo?: LaunchDeposu };

export const TokenLaunchEkrani: React.FC<Props> = ({ dunya, altPay, depo: verilen }) => {
  const [depo] = useState(() => verilen ?? launchDeposuKur());
  const h = useStore(depo);
  const simdi = Date.now();
  const kart = seciliKart(h);

  useEffect(() => {
    depo.getState().yukle();
    const zaman = setInterval(() => {
      depo.getState().yedekTik();
    }, YEDEK_OKUMA_MS);
    return () => {
      clearInterval(zaman);
      depo.getState().durdur();
    };
  }, [depo]);

  return (
    <EkranCercevesi testID="sk-launch" baslik="TOKEN LAUNCH" dilAnahtari="sk.cekmece.token.launch" dunya={dunya} altPay={altPay}>
      {h.durum === 'hazir' || h.durum === 'bos' ? (
        <>
          <AkisKarti depo={depo} simdi={simdi} />
          {h.durum === 'hazir' && kart ? <LaunchDetayi depo={depo} kart={kart} simdi={simdi} /> : null}
          <LaunchFormu depo={depo} />
          <BenimkilerKarti depo={depo} />
        </>
      ) : (
        <PKart testID="sk-launch-durum" baslik="TOKEN LAUNCH" dilAnahtari="sk.cekmece.token.launch" bilgi="launch.page">
          <PDurum testID="sk-launch-durum-satir" metin={durumSatiri(h.durum) ?? ''} />
        </PKart>
      )}
    </EkranCercevesi>
  );
};

export default TokenLaunchEkrani;
