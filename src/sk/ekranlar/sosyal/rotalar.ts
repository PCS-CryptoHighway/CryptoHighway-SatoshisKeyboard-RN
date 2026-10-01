/**
 * Sosyal grubunun KAYDI (A-14) — A-13 rota kayıt kancasının sözleşmesi
 * (`ANDROID-PARITE.md` §2): grup başına
 *   `{ yollar: Partial<Record<SkYol, SkRnHedefi>>, ekranlar: { ad, component }[] }`.
 * `yol.ts` grupların `yollar` haritasını tabloya bindirir (`bos` → `rota`),
 * `SkNavigator` `ekranlar`ı her dünya yığınına döngüyle kaydeder.
 *
 * ⚠ A-13 BİRLEŞENE KADAR BU DOSYA BAĞLI DEĞİLDİR: `yol.ts` ve `SkNavigator`
 *   bu dilimin sahipliğinde değil (dokunulmadı). O güne dek `worldChat` ve
 *   `dmInbox` dürüst boş köke çıkar; kanca gelince tek satır değişmeden açılır.
 *   `__tests__/sk-sosyal/rotalar.test.ts` sözleşmeyi bugünden sayar.
 *
 * `directMessage` bir `SKYol` değil (iOS'ta argümanlı Classic rota): yalnız
 * ekran olarak kaydedilir, gelen kutusundan parametreyle itilir.
 */
import type { ComponentType } from 'react';
import type { SkYol } from '../../kabuk/sozlesme';
import type { SkRnHedefi } from '../../kabuk/yol';
import { DunyaSohbetiEkrani } from './DunyaSohbetiEkrani';
import { DmGelenKutusuEkrani } from './DmGelenKutusuEkrani';
import { DirektMesajEkrani } from './DirektMesajEkrani';
import { SOSYAL_ROTA } from './rotaAdlari';

export type SkEkranKaydi = { ad: string; component: ComponentType<any> };
export type SkRotaGrubu = {
  yollar: Partial<Record<SkYol, Exclude<SkRnHedefi, null>>>;
  ekranlar: SkEkranKaydi[];
};

export const yollar: SkRotaGrubu['yollar'] = {
  worldChat: { rota: SOSYAL_ROTA.dunyaSohbeti },
  dmInbox: { rota: SOSYAL_ROTA.gelenKutusu },
};

export const ekranlar: SkEkranKaydi[] = [
  { ad: SOSYAL_ROTA.dunyaSohbeti, component: DunyaSohbetiEkrani },
  { ad: SOSYAL_ROTA.gelenKutusu, component: DmGelenKutusuEkrani },
  { ad: SOSYAL_ROTA.direktMesaj, component: DirektMesajEkrani },
];

const sosyal: SkRotaGrubu = { yollar, ekranlar };
export default sosyal;
