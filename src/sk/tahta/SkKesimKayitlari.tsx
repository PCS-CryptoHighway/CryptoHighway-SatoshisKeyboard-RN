/**
 * BOARDS — kesim kayıtları kartı (Blok 110; iOS tur 19 `SKKesimKayitlari`, 93907ef7).
 *
 * ═══ ANATOMİ (M0 `SKC.frag.profile` CUTOFF REWARDS · web `Profile.tsx`) ═══
 * Başlık CUTOFF REWARDS ⓘ craft.cutoff · üç toplam KEYS EARNED · H2O EARNED ·
 * GOLD EARNED · BEST FINISH (`#sıra · kulvar`, yoksa "no cutoff yet") · son 6
 * kayıt: kesim günü · satır. SK'de profil yüzeyi yok (iOS da öyle); kart BOARDS
 * kökünde kulvar tablosunun ALTINDA durur — profil doğunca taşınır.
 *
 * ═══ HER ŞEY GERÇEK ═══
 * Sayılar yalnız `GET /sk/cutoff/history`ten; servis kökte yaşar, tablo aynı
 * cevaptan WINNER RECORDS satırını okur. Satır sunucunun EN `summary`sinden
 * DEĞİL, kaydın sayılarından seçili dille (`kesimSatiri`).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../tema';
import { keysMetni } from '../paket/sozlesme';
import { seciliParaDili } from '../para/sanalDolar';
import { sayiMetni } from '../sayi/sayi';
import { PAyrac, PDurum, PKart, PYazi } from '../piyasa/parcalar';
import type { KesimHali } from './servis';
import type { KesimKaydi } from './tipler';
import { tahtaT, tahtaTf } from './dil';
import { enIyiMetni, kesimGunu, kesimHalMetni, kesimOzeti, kesimSatiri } from './kulvar';

export const SkKesimKayitlari: React.FC<{ hal: KesimHali }> = ({ hal }) => (
  <PKart testID="sk-kesim" baslik={tahtaT('sk.kesimKayit.baslik')} bilgi="craft.cutoff">
    <View style={stiller.govde}>
      {hal.tur === 'kayitlar' ? <Govde kayitlar={hal.kayitlar} /> : <PDurum testID="sk-kesim-durum" metin={kesimHalMetni(hal) ?? ''} />}
    </View>
  </PKart>
);

const Govde: React.FC<{ kayitlar: KesimKaydi[] }> = ({ kayitlar }) => {
  const t = useTema();
  const dil = seciliParaDili();
  const ozet = kesimOzeti(kayitlar);
  return (
    <>
      <View style={stiller.toplamlar}>
        <Toplam testID="sk-kesim-toplam-keys" etiket={tahtaT('sk.kesimKayit.keys')} deger={keysMetni(ozet.keyUnits, dil)} />
        <Toplam
          testID="sk-kesim-toplam-h2o"
          etiket={tahtaT('sk.kesimKayit.h2o')}
          deger={tahtaTf('sk.kesimKayit.h2oDeger', sayiMetni(ozet.h2o, dil, { min: 2, max: 2 }))}
        />
        <Toplam
          testID="sk-kesim-toplam-gold"
          etiket={tahtaT('sk.kesimKayit.gold')}
          deger={tahtaTf('sk.kesimKayit.goldDeger', sayiMetni(ozet.gold, dil, { min: 0, max: 0 }))}
        />
      </View>
      <Toplam testID="sk-kesim-enIyi" etiket={tahtaT('sk.kesimKayit.enIyi')} deger={enIyiMetni(ozet, dil)} />
      {kayitlar.length > 0 ? (
        <>
          <PAyrac />
          <View style={stiller.kayitlar}>
            {kayitlar.slice(0, 6).map((k, i) => (
              <View key={k.windowStart} testID={`sk-kesim-kayit-${i}`} accessible style={stiller.kayit}>
                <PYazi testID={`sk-kesim-gun-${i}`} rol="satirMetni" renk={t.renk.soluk} rakam>
                  {kesimGunu(k.cutoffAt)}
                </PYazi>
                <PYazi testID={`sk-kesim-satir-${i}`} rol="satirMetni" renk={t.renk.metin} rakam tekSatir={false} style={stiller.satir}>
                  {kesimSatiri(k, dil)}
                </PYazi>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </>
  );
};

/** Etiket soluk üstte, değer vurgu altta (iOS `toplam`). */
const Toplam: React.FC<{ etiket: string; deger: string; testID: string }> = ({ etiket, deger, testID }) => {
  const t = useTema();
  return (
    <View accessible style={stiller.toplam}>
      <PYazi rol="etiket" renk={t.renk.soluk}>
        {etiket}
      </PYazi>
      <PYazi testID={testID} rol="satirMetni" renk={t.renk.vurgu} rakam>
        {deger}
      </PYazi>
    </View>
  );
};

const stiller = StyleSheet.create({
  govde: { gap: 8 },
  toplamlar: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  toplam: { flex: 1, gap: 2 },
  kayitlar: { gap: 4 },
  kayit: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  satir: { flex: 1, textAlign: 'right' },
});
