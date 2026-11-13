/**
 * TRAIN · kalıp karnesi anahtarı (R-D) — iOS `SKKalipKarnesi` (`varMi` + `switch dersId`).
 *
 * Dersin kendi karne sayıları pilot sırasıyla, sunucunun karnesinden (`karne ?? araKarne`). Anahtar iOS'un bölüm
 * çizdiği derslerin listesidir (P04'ün bölümü tur kısmında, burada değil); her kalıp dilimi YALNIZ kendi girdisini
 * doldurur (TRAIN-ESLIK K1 · K2). Girdisi henüz yazılmamış ders: bu build o dersi oynayamıyorsa dürüst satır
 * (`sk.train.kart.guncelle`, Onay 217 — ders kartının kapalı tuşuyla aynı söz); oynanabiliyorsa (P02, kendi dilimine
 * dek) ortak karne yeter, bölüm çizilmez.
 */
import React from 'react';
import { SkYuzeyDurumu } from '../../../ekran/SkYuzey';
import { guncelleSozu, oynanirMi } from '../bicim';
import type { HamNesne, Sefer, Tur } from '../tipler';
import type { KarneDersi } from './TrainKarne';
import { P01Karnesi } from '../kalip/tpSlTur/P01Parcalar';
import { P05Karnesi } from '../kalip/tpSlTur/P05Parcalar';
import { P11Karnesi } from '../kalip/tpSlTur/P11Parcalar';
import { P12Karnesi } from '../kalip/tpSlTur/P12Parcalar';
import { P03Karnesi } from '../kalip/P03Parcalar';
import { P06Karnesi } from '../kalip/zamanaYayma/IkiPlanTablosu';
import { P07Karnesi } from '../kalip/DefterMerdiveni';
import { P08Karnesi, P08SonKapanis } from '../kalip/tasfiye/P08Parcalar';
import { P09Karnesi } from '../kalip/rejim/P09Parcalar';
import { P02Karnesi, toplam } from '../kalip/SinyalParcalar';
import { P18Karnesi } from '../kalip/akis/P18Parcalar';
import { P17Karnesi } from '../kalip/kabulRet/P17Parcalar';
import { P14Karnesi } from '../kalip/zamanaYayma/P14Parcalar';
import { P16Karnesi } from '../kalip/itki/P16Parcalar';
import { P10Karnesi } from '../kalip/ikili/P10Parcalar';

/**
 * Kalıp bölümü çizim anında çözülür: kalıp dosyası `KarneSatiri` için bu dosyayı da içe alan `TrainKarne`yi okur
 * (içe aktarım döngüsü); kayıt nesnesi kurulurken bölüm henüz tanımsız olabilir, canlı bağ çizimde doludur.
 */
const P01Bolumu: React.FC<KalipKarnesiProps> = p => <P01Karnesi {...p} />;
const P05Bolumu: React.FC<KalipKarnesiProps> = p => <P05Karnesi {...p} />;
const P03Bolumu: React.FC<KalipKarnesiProps> = p => <P03Karnesi {...p} />;
const P06Bolumu: React.FC<KalipKarnesiProps> = p => <P06Karnesi {...p} />;
const P07Bolumu: React.FC<KalipKarnesiProps> = p => <P07Karnesi karne={p.karne} />;
const P08Bolumu: React.FC<KalipKarnesiProps> = p => <P08Karnesi {...p} />;
const P09Bolumu: React.FC<KalipKarnesiProps> = p => <P09Karnesi {...p} />;
/** R-9 (iOS `SKP02Karnesi`): eğri dersin `TOTAL` ekseniyle (iOS `SKP02Sunum.toplam`). */
const P02Bolumu: React.FC<KalipKarnesiProps> = p => <P02Karnesi karne={p.karne} toplam={toplam(p.ders.sabitler ?? {})} />;
const P11Bolumu: React.FC<KalipKarnesiProps> = p => <P11Karnesi {...p} />;
const P18Bolumu: React.FC<KalipKarnesiProps> = p => <P18Karnesi karne={p.karne} seferAcik={p.sefer.durum === 'ACIK'} seferId={p.sefer.id} />;
const P17Bolumu: React.FC<KalipKarnesiProps> = p => <P17Karnesi {...p} />;
const P14Bolumu: React.FC<KalipKarnesiProps> = p => <P14Karnesi {...p} />;
const P16Bolumu: React.FC<KalipKarnesiProps> = p => <P16Karnesi {...p} />;
const P12Bolumu: React.FC<KalipKarnesiProps> = p => <P12Karnesi {...p} />;
const P10Bolumu: React.FC<KalipKarnesiProps> = p => <P10Karnesi {...p} />;

export type KalipKarnesiProps = { ders: KarneDersi; sefer: Sefer; karne: HamNesne };

/** iOS `SKKalipKarnesi.varMi` listesi, aynı sıra. `null` = bölüm henüz yazılmadı (kalıp dilimi doldurur). */
export const KALIP_KARNELERI: Readonly<Record<string, React.ComponentType<KalipKarnesiProps> | null>> = {
  P17: P17Bolumu,
  P01: P01Bolumu,
  P02: P02Bolumu,
  P03: P03Bolumu,
  P05: P05Bolumu,
  P06: P06Bolumu,
  P07: P07Bolumu,
  P08: P08Bolumu,
  P09: P09Bolumu,
  P10: P10Bolumu,
  P11: P11Bolumu,
  P12: P12Bolumu,
  P14: P14Bolumu,
  P15: null,
  P16: P16Bolumu,
  P18: P18Bolumu,
};
/**
 * Kalıbın TUR bölümü (R-7, iOS `SKKarne` tur kısmı): son kapanan turun dersine özel kartı, ortak tur satırlarından ÖNCE
 * (P08 «LAST CLOSE», iOS `SKP08SonKapanis`). Kalıp dilimi yalnız kendi girdisini doldurur; yoksa çizilmez.
 */
export type KalipTurBolumuProps = { ders: KarneDersi; tur: Tur };
const P08TurBolumu: React.FC<KalipTurBolumuProps> = ({ ders, tur }) => {
  const fee = ders.sabitler?.FEE?.deger;
  return <P08SonKapanis tur={tur} ucretOrani={typeof fee === 'number' && Number.isFinite(fee) ? fee : null} />;
};
export const KALIP_TUR_BOLUMLERI: Readonly<Record<string, React.ComponentType<KalipTurBolumuProps> | undefined>> = {
  P08: P08TurBolumu,
};
export const KalipTurBolumu: React.FC<KalipTurBolumuProps> = props => {
  const Bolum = Object.prototype.hasOwnProperty.call(KALIP_TUR_BOLUMLERI, props.ders.id) ? KALIP_TUR_BOLUMLERI[props.ders.id] : undefined;
  return Bolum ? <Bolum {...props} /> : null;
};

export const kalipKarnesiVarMi = (dersId: string): boolean => Object.prototype.hasOwnProperty.call(KALIP_KARNELERI, dersId);

export const KalipKarnesi: React.FC<KalipKarnesiProps> = props => {
  const Bolum = kalipKarnesiVarMi(props.ders.id) ? KALIP_KARNELERI[props.ders.id] : null;
  if (Bolum) return <Bolum {...props} />;
  return oynanirMi(props.ders.kalip) ? null : <SkYuzeyDurumu testID="train-kalip-karnesi-yok" metin={guncelleSozu()} />;
};
