/**
 * MANIPULATION ekranı (A-25; iOS `SKManipulationEkrani`, Fun › MANIPULATION).
 *
 * Tek sütun, bileşen kuralıyla: alarm şeridi · enstrüman şeridi · piyasa
 * kartı · bilet · pozisyonlar · defter + limit emir · şerit · günün board'u.
 * Hepsi `sk-piyasa`dan; istemcide para matematiği ve ÜRETİM yok (KARAR 29):
 * enstrüman yoksa "EMPTY · NO TOKEN ON THE MARKET YET" + TOKEN LAUNCH'a yol,
 * bağlantı yoksa OFFLINE, bayrak kapalıysa "NOT OPEN ON THIS SERVER".
 *
 * Tazeleme: WS aboneliği yok (iOS ile aynı) → 5 sn yedek okuma, okumalar
 * ≤ 4 Hz. Yeni gerçek büyük işlem (alarm) → his; parçacık/ses A-5'in.
 */
import React, { useEffect, useRef, useState } from 'react';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useStore } from 'zustand';
import { his } from '../kabuk/his';
import { yolYurut } from '../kabuk/yol';
import type { SkDunyaAdi } from '../kabuk/sozlesme';
import { piyasaT } from './metin';
import { durumSatiri } from './durum';
import { YEDEK_OKUMA_MS } from './servis';
import { EkranCercevesi } from './EkranCercevesi';
import { PDurum, PIkincilTus, PKart } from './parcalar';
import { AlarmSeridi, BoardKarti, Bilet, DefterKarti, EnstrumanSeridi, PiyasaKarti, PozisyonlarKarti, SeritKarti } from './ManipKartlari';
import {
  alarmAnahtari,
  alarmBul,
  bosaltiyor,
  manipDeposuKur,
  pompaliyor,
  seciliEnstruman,
  type ManipDeposu,
} from './manipModeli';

type Props = {
  /** Dünya içinde açılırsa (ray çipi) o dünyanın adı; yoksa itilen ekran. */
  dunya?: SkDunyaAdi;
  altPay?: number;
  /** Test: hazır depo (servis sahte taşımayla). Üründe ekran kendi deposunu kurar. */
  depo?: ManipDeposu;
};

export const ManipulationEkrani: React.FC<Props> = ({ dunya, altPay, depo: verilen }) => {
  const [depo] = useState(() => verilen ?? manipDeposuKur());
  const h = useStore(depo);
  const navigation = useNavigation<NavigationProp<any>>();
  const simdi = Date.now();
  const alarm = alarmBul(h.balinalar, simdi);
  const anahtar = alarmAnahtari(alarm);
  const secili = seciliEnstruman(h);

  useEffect(() => {
    depo.getState().yukle();
    // OFFLINE / KAPALI da yeniden denenir: bağlantı ya da oturum sonradan
    // gelirse ekran kendiliğinden açılır (5 sn; uyanıştaki 500 ms yoklama değil).
    const zaman = setInterval(() => {
      depo.getState().yedekTik();
    }, YEDEK_OKUMA_MS);
    return () => {
      clearInterval(zaman);
      depo.getState().durdur();
    };
  }, [depo]);

  // Yeni gerçek büyük işlem: his. İlk okumada sahne kurulmaz.
  const sonAnahtar = useRef<string | null>(null);
  useEffect(() => {
    if (sonAnahtar.current !== null && anahtar && anahtar !== sonAnahtar.current) his('medium');
    if (h.durum === 'hazir') sonAnahtar.current = anahtar;
  }, [anahtar, h.durum]);

  return (
    <EkranCercevesi testID="sk-manip" baslik="MANIPULATION" dilAnahtari="sk.cip.manipulation" dunya={dunya} altPay={altPay}>
      {h.durum === 'hazir' ? (
        <>
          <AlarmSeridi alarm={alarm} ticker={secili?.ticker ?? ''} simdi={simdi} />
          <EnstrumanSeridi enstrumanlar={h.enstrumanlar} seciliId={h.seciliId} sec={h.sec} />
          {secili ? (
            <>
              <PiyasaKarti
                enstruman={secili}
                detay={h.detay}
                alarm={alarm}
                pumping={pompaliyor(alarm, h.detay)}
                dumping={bosaltiyor(alarm, h.detay)}
              />
              <Bilet depo={depo} enstruman={secili} />
              <PozisyonlarKarti depo={depo} />
              <DefterKarti depo={depo} />
              <SeritKarti rows={h.serit} />
            </>
          ) : null}
          <BoardKarti board={h.board} />
        </>
      ) : h.durum === 'bos' ? (
        <>
          <PKart testID="sk-manip-bos" baslik="MANIPULATION" dilAnahtari="sk.cip.manipulation" bilgi="manip.page">
            <PDurum testID="sk-manip-bos-satir" metin={piyasaT('sk.m3.piyasa.manip.bos', 'EMPTY · NO TOKEN ON THE MARKET YET')} />
            {/* Boş piyasanın tek çıkışı: bir token çıkar (çekmece › TOKEN LAUNCH). */}
            <PIkincilTus
              testID="sk-manip-lansmana-git"
              metin={piyasaT('sk.m3.piyasa.manip.lansmanaGit', 'LAUNCH A TOKEN')}
              bas={() => {
                yolYurut('tokenLaunch', navigation);
              }}
            />
          </PKart>
          <BoardKarti board={h.board} />
        </>
      ) : (
        <PKart testID="sk-manip-durum" baslik="MANIPULATION" dilAnahtari="sk.cip.manipulation" bilgi="manip.page">
          <PDurum testID="sk-manip-durum-satir" metin={durumSatiri(h.durum) ?? ''} />
        </PKart>
      )}
    </EkranCercevesi>
  );
};

export default ManipulationEkrani;
