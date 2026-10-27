/**
 * A-13 · SK rota kayıt kancası. 12 ekran dilimi (A-14…A-25) ekranını ORTAK
 * bir satıra dokunmadan doğurur: her grup yalnız kendi
 * `src/sk/ekranlar/<grup>/rotalar.ts` dosyasının sahibidir.
 *
 *   · `yollar`   — grubun sahiplendiği SKYol vakaları → gerçek RN varışı.
 *                  `yol.ts` bunları TABANIN (78 vaka, A-10) üstüne bindirir:
 *                  tabanda `bos` olan yol açılır. Grup dosyası geri alınırsa
 *                  yol kendiliğinden dürüst boş köke döner (eksiltme yok).
 *   · `ekranlar` — `SkNavigator`ın her dünya yığınına döngüyle kaydettiği
 *                  ekranlar (yolun hedefi + iç ekranlar: DM, maç detayı…).
 *   · `devralir` — tabanda ZATEN gerçek varışı olan bir yolu ezmek (ör. salon:
 *                  `fightArena` LockScreen → gerçek ekran) yalnız adıyla burada
 *                  yazılırsa geçer; yoksa çift kayıt sayılır.
 *
 * ÇİFT KAYIT YASAK — `kayitDenetimi()` (`__tests__/sk-kabuk/yol.test.ts`):
 * bir yolu iki grup sahiplenemez · bir ekran adı iki kez kaydedilemez, kabuğun
 * kendi rotalarını (`SK_KABUK_ROTALARI`) alamaz · yol kayıtsız rotaya gidemez ·
 * SK_YOLLAR dışı ad yazılamaz.
 *
 * Bu dosya A-13'te bir kez yazıldı; dilimler BURAYA DOKUNMAZ. Yeni grup
 * (A-26…) = `skGruplari` içine tek satır + kendi klasörü.
 *
 * ⚠ CANLI BAĞ: gruplar ilk ÇAĞRIDA okunur (`skGruplari()`), modül açılışında
 *   değil. Grup ekranı `yolYurut`u (→ yol.ts → burası) import edebilir; döngü
 *   açılışta `undefined` yakalamaz.
 */
import type React from 'react';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import type { SkYol } from '../kabuk/sozlesme';
import type { SkBosKokHedefi, SkRnHedefi } from '../kabuk/yol';
import { rotalar as sosyal } from './sosyal/rotalar';
import { rotalar as ayarlar } from './ayarlar/rotalar';
import { rotalar as magaza } from './magaza/rotalar';
import { rotalar as defterler } from './defterler/rotalar';
import { rotalar as ilerleme } from './ilerleme/rotalar';
import { rotalar as sezon } from './sezon/rotalar';
import { rotalar as lonca } from './lonca/rotalar';
import { rotalar as salon } from './salon/rotalar';
import { rotalar as sefer } from './sefer/rotalar';
import { rotalar as rehber } from './rehber/rotalar';
import { rotalar as paket } from './paket/rotalar';
import { rotalar as piyasa } from './piyasa/rotalar';
import { rotalar as gorev } from './gorev/rotalar';
import { rotalar as tahta } from './tahta/rotalar';
import { rotalar as train } from './train/rotalar';

export type SkGrupEkrani = {
  /** Yığın rota adı: bütün SK yığınlarında tek. Öneri `Sk<Grup><Ekran>` (ör. `SkSosyalWorldChat`). */
  ad: string;
  component: React.ComponentType<any>;
  options?: NativeStackNavigationOptions;
};

/** Bir grubun `rotalar.ts`inin şekli (sözleşme: RN `DURUM.md` › A-13). */
export type SkGrupRotalari = {
  yollar: Partial<Record<SkYol, NonNullable<SkRnHedefi>>>;
  ekranlar: readonly SkGrupEkrani[];
  devralir?: readonly SkYol[];
};

/** Kabuğun kök rotası (her dünya yığınının ilk ekranı). */
export const SK_KOK_ROTASI = 'SkKok';
/** İtilen boş kökün rota adı (`SkNavigator` her dünya yığınına kaydeder). */
export const BOS_KOK_ROTASI = 'SkBosKok';
/**
 * Kabuğun her dünya yığınına kaydettiği CH ekranları (iOS `skRotaHedefleri`).
 * `SkNavigator`daki ekran tablosu bu adlarla tsc'de birebir eşlenir.
 */
export const SK_CH_ROTALARI = [
  'Activity', 'ModuleMain', 'ModulePro', 'LFA', 'Profile', 'LockScreen', 'MineRift',
  'LimitOrderScreen', 'LastTransactionScreen', 'SwapDetailScreen', 'PnlAnalysis', 'Leaderboard',
  'MergeFall', 'TradePairDetailScreen', 'CreateOrderScreen', 'LFAMiniScreen', 'LFALaserScreen',
  'LfaEquipment',
] as const;
export type SkChRotasi = (typeof SK_CH_ROTALARI)[number];
/** Grup ekranının alamayacağı adlar: kök + CH ekranları + boş kök. */
export const SK_KABUK_ROTALARI: readonly string[] = [SK_KOK_ROTASI, ...SK_CH_ROTALARI, BOS_KOK_ROTASI];

/** A-14…A-25 (+ A-26 görev). Her satır bir dilimin klasörü; satırlar A-13'te yazıldı. */
export const skGruplari = (): Readonly<Record<string, SkGrupRotalari>> => ({
  sosyal,     // A-14
  ayarlar,    // A-15
  magaza,     // A-16
  defterler,  // A-17
  ilerleme,   // A-18
  sezon,      // A-19
  lonca,      // A-20
  salon,      // A-21
  sefer,      // A-22
  rehber,     // A-23
  paket,      // A-24
  piyasa,     // A-25
  gorev,      // A-26 · DAILY QUESTS (kuyruk a8; iOS 9c31896f kapılı yol)
  tahta,      // Blok 110 · SK BOARDS (iOS tur 18 + 19: şerit tablosu + kesim kayıtları)
  train,      // Blok 519 · SK TRAIN (iOS SKDersListesi + SKDersOynatici)
});

/** Bütün grupların ekranları, kayıt sırasıyla (`SkNavigator` döngüsü). */
export const grupEkranlari = (gruplar = skGruplari()): SkGrupEkrani[] =>
  Object.values(gruplar).flatMap(g => g.ekranlar);

/**
 * Çift kayıt ve kopuk kayıt denetimi. Boş dizi = temiz; her satır bir ihlal.
 * `taban` = `yol.ts` › `YOL_TABANI` (gruplar bindirilmeden önceki 78 vaka).
 */
export const kayitDenetimi = (
  gruplar: Readonly<Record<string, SkGrupRotalari>>,
  taban: Readonly<Record<string, SkRnHedefi | SkBosKokHedefi>>,
): string[] => {
  const hatalar: string[] = [];
  const ekranSahibi = new Map<string, string>(SK_KABUK_ROTALARI.map(ad => [ad, 'kabuk']));
  for (const [grup, r] of Object.entries(gruplar)) {
    for (const e of r.ekranlar) {
      const sahip = ekranSahibi.get(e.ad);
      if (sahip) hatalar.push(`çift ekran: '${e.ad}' hem ${sahip} hem ${grup}`);
      else ekranSahibi.set(e.ad, grup);
    }
  }
  const yolSahibi = new Map<string, string>();
  for (const [grup, r] of Object.entries(gruplar)) {
    for (const [yol, h] of Object.entries(r.yollar)) {
      const sahip = yolSahibi.get(yol);
      if (sahip) hatalar.push(`çift yol: '${yol}' hem ${sahip} hem ${grup}`);
      else yolSahibi.set(yol, grup);
      const t = taban[yol];
      if (t === undefined) hatalar.push(`bilinmeyen yol: '${yol}' (${grup}) SK_YOLLAR'da yok`);
      else if (t && !('bos' in t) && !r.devralir?.includes(yol)) {
        hatalar.push(`çift kayıt: '${yol}' tabanda zaten '${t.rota}'; ${grup} devralir'a yazmadan ezemez`);
      }
      if (!h || !ekranSahibi.has(h.rota)) hatalar.push(`kayıtsız rota: '${yol}' → '${h?.rota}' (${grup}) yığında yok`);
    }
    for (const y of r.devralir ?? []) {
      if (!(y in r.yollar)) hatalar.push(`boş devir: ${grup} '${y}'yi devralıyor ama yollar'da yok`);
    }
  }
  return hatalar;
};
