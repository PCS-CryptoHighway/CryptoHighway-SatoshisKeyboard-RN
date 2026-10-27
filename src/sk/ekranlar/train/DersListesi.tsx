/**
 * TRAIN · LESSONS listesi (Blok 519) — iOS `SKDersListesi` (TI-2).
 *
 * Train › Lessons rayının LESSONS çipi (`trainDersler`) ve kökün TODAY'S
 * LESSON tuşu buraya iner. M0 `train-lessons` sırası: başlık kartı + yol
 * süzgeci → ders kartları. Kartın START'ı oynatıcıyı iter.
 *
 * VERİ: `GET /sk/train/dersler?yol=` — süzgeç SUNUCUDA, istemci listeyi
 * kendi süzmez. Süzgeç adları `GET /sk/train/yollar`dan (sunucu dili);
 * yollar okunamazsa yalnız HEPSİ kalır. Yayında ders 0 → dürüst BOŞ satırı.
 * M0'dan geçmeyen: "LESSONS · 93" · "4 DONE · 1 NEXT" · sabit süzgeç adları.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { SkSanalDolarRozeti, SkYuzeyDurumu, SkYuzeyKarti } from '../../ekran/SkYuzey';
import { SkYazi } from '../../kabuk/SkYazi';
import { OLCU, rdl } from '../../kabuk/tema';
import { his } from '../../kabuk/his';
import { t, tf } from './dil';
import { derslerOku, durumMetni, kokDurumu, yollarOku, type KokDurumu } from './servis';
import type { DersKarti, Yol } from './tipler';
import { TrainDersKarti, TrainItilenEkran, TrainSanalSatiri } from './bilesen';

export const DERS_LISTESI_ROTASI = 'SkTrainDersler';
export const DERS_OYNATICI_ROTASI = 'SkTrainDers';

export const DersListesi: React.FC = () => {
  const r = rdl();
  const navigation = useNavigation();
  const [durum, setDurum] = React.useState<KokDurumu>('soruluyor');
  const [dersler, setDersler] = React.useState<DersKarti[]>([]);
  const [yollar, setYollar] = React.useState<Yol[]>([]);
  const [yol, setYol] = React.useState<string | null>(null);
  const [tumSayisi, setTumSayisi] = React.useState<number | null>(null);
  const istek = React.useRef(0);

  const yukle = React.useCallback(async (secili: string | null) => {
    const no = ++istek.current;
    const [liste, y] = await Promise.all([derslerOku(secili ?? undefined), yollarOku()]);
    if (no !== istek.current) return;
    if (liste.hata) {
      setDersler([]);
      setDurum(kokDurumu(liste.hata));
    } else {
      setDersler(liste.veri);
      if (secili === null) setTumSayisi(liste.veri.length);
      setDurum(liste.veri.length === 0 ? 'bos' : 'acik');
    }
    if (y.veri) setYollar(y.veri.yollar);
  }, []);

  useFocusEffect(React.useCallback(() => { yukle(yol); }, [yukle, yol]));

  const suzgec = yollar.filter(y => y.yayindaki > 0).sort((a, b) => a.sira - b.sira);
  const cip = (id: string | null, metin: string) => {
    const secili = yol === id;
    return (
      <Pressable
        key={id ?? '*'}
        testID={`train-suzgec-${id ?? 'hepsi'}`}
        accessibilityRole="button"
        accessibilityState={{ selected: secili }}
        onPress={() => { his('light'); setYol(id); }}
        style={[styles.cip, { borderColor: secili ? r.vurgu : r.cizgi }, secili && { backgroundColor: r.vurgu10 }]}
      >
        <SkYazi rol="rozet" renk={secili ? r.vurgu : r.soluk} tekSatir>{metin}</SkYazi>
      </Pressable>
    );
  };

  return (
    <TrainItilenEkran testID="sk-train-dersler" baslik={t('sk.cip.lessons')}>
      <SkYuzeyKarti baslik={t('sk.cip.lessons')} bilgi="train.lessons" rozet={<SkSanalDolarRozeti />}>
        {suzgec.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suzgec}>
            {cip(null, tf('sk.arcade.filtre.hepsi', tumSayisi === null ? '' : String(tumSayisi)).trim())}
            {suzgec.map(y => cip(y.id, y.ad))}
          </ScrollView>
        ) : null}
        {durum !== 'acik' || dersler.length === 0 ? <SkYuzeyDurumu testID="train-liste-durum" metin={durumMetni(durum)} /> : null}
      </SkYuzeyKarti>
      {durum === 'acik'
        ? dersler.map(d => (
            <TrainDersKarti key={d.id} kart={d} ac={() => (navigation.navigate as (ad: string, p?: object) => void)(DERS_OYNATICI_ROTASI, { id: d.id })} />
          ))
        : null}
      <View>
        <TrainSanalSatiri />
      </View>
    </TrainItilenEkran>
  );
};

const styles = StyleSheet.create({
  suzgec: { gap: 6 },
  cip: { minHeight: OLCU.hedef - 12, justifyContent: 'center', paddingHorizontal: 8, borderWidth: 1, borderRadius: OLCU.cipKosesi },
});
