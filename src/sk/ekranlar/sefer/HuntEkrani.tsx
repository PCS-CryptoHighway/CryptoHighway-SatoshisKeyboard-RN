/**
 * HUNT LEDGER (AV DEFTERİ) — Android ekranı (A-22). iOS `Components/Hunt/HuntLedgerView.swift`.
 *
 * Rastgeleliğin üstüne oyuncunun iradesi: ulaşamadığın şeyi İŞARETLERSİN ve
 * kazanılmış bir teslim noktasında ödül havuzu işaretinin ailesine YASLANIR.
 * Kademe, oran ve sıra değişmez.
 *
 * ⚠ BU EKRAN BİR MAĞAZA DEĞİL: fiyat, paket, satın alma ya da hızlandırma yolu
 *   YOK (`hunt.rule.noSale` bir süs değil bir sınır).
 * ⚠ ÜÇ HÂL DE KONUŞUR: hak açık · harcandı · hiç doğmadı. Kapalı slot
 *   GİZLENMEZ, şartı yazılı durur; rozet yalnız AÇIK slotta (iOS kare dersi:
 *   kilitli slotun üstünde "EARNED" kartı kendisiyle çelişiyordu).
 * ⚠ Yönerge yalnız İLK boş slotta (iOS kare dersi: aynı paragraf iki kez).
 * ⚠ Bildirim (hedef koymak) bu ekranda DEĞİL — iOS'ta Inventory ve satın alma
 *   sayfası çağırır; depo `useHuntDurumu().bildir` onlara hazır.
 */
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTema } from '../../tema';
import { yolYurut } from '../../kabuk/yol';
import { t as m, tf } from './dil';
import {
  hakAcikMi,
  hakAnahtari,
  huntSlotAdi,
  huntSlotRozeti,
  huntSlotSarti,
  huntSlotlari,
  ilkBosSlotSirasi,
  mesafeMetni,
  type HuntSlotSatiri,
} from './cekirdek';
import { useHuntDurumu } from './durum';
import { p1xMetni, seciliParaDili } from '../../para/sanalDolar';
import type { HuntDurumu, HuntSatiri } from './tipler';
import { DurumKarti, EkranBasligi, EkranCercevesi, EtiketSatiri, Eylem, Kart, Varis, Yazi, metinAlfa } from './bilesen';

export const HUNT_ROTASI = 'SkHunt';

export const HuntEkrani: React.FC = () => {
  const t = useTema();
  const durum = useHuntDurumu(s => s.durum);
  const hata = useHuntDurumu(s => s.hataMesaji);
  const okuIfStale = useHuntDurumu(s => s.okuIfStale);
  useEffect(() => {
    okuIfStale();
  }, [okuIfStale]);
  const satirlar = durum ? huntSlotlari(durum) : [];
  const ilkBos = ilkBosSlotSirasi(satirlar);

  return (
    <EkranCercevesi testID="hunt-ekrani">
      <EkranBasligi
        baslik={m('hunt.title')}
        alt={m('hunt.subtitle')}
        ek={
          // [K] DOKTRİN DAMGASI — iki dilde de EN kalır.
          <Yazi rol="mantra" renk={t.renk.soluk} style={stil.damga}>
            {m('hunt.mantra.mark')}
          </Yazi>
        }
      />
      {hata ? <DurumKarti testID="hunt-hata" mesaj={hata} /> : null}
      {durum ? (
        <>
          <HakBlogu d={durum} />
          {satirlar.map((s, i) => (
            <Varis key={s.sira} sira={i}>
              <SlotKarti s={s} ilkBosMu={s.sira === ilkBos} />
            </Varis>
          ))}
          <Yaslanma />
        </>
      ) : null}
    </EkranCercevesi>
  );
};

/** "Hak yok" bir duvar değil bir YÖN: kapı LFA'ya, hak günün ilk zincirinden doğar. */
const HakBlogu: React.FC<{ d: HuntDurumu }> = ({ d }) => {
  const t = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const acik = hakAcikMi(d);
  return (
    <Kart testID="hunt-hak" bosluk={6}>
      <Yazi rol="bolum" renk={metinAlfa(t, 0.72)}>
        {m('hunt.right.header')}
      </Yazi>
      <Yazi testID={`hunt-hak-${hakAnahtari(d)}`} inter={[11, 400]} renk={acik ? t.renk.brandCyan : metinAlfa(t, 0.58)}>
        {m(hakAnahtari(d))}
      </Yazi>
      {!d.bugunZincirVar ? (
        <Eylem
          testID="hunt-hak-lfa"
          metin={m('hunt.right.cta')}
          renk={t.renk.brandCyan}
          onPress={() => yolYurut('lfaPlay', navigation)}
        />
      ) : null}
    </Kart>
  );
};

const SlotKarti: React.FC<{ s: HuntSlotSatiri; ilkBosMu: boolean }> = ({ s, ilkBosMu }) => {
  const t = useTema();
  const rozet = huntSlotRozeti(s);
  const [sartAnahtari, esik] = huntSlotSarti(s.sira);
  return (
    <Kart testID={`hunt-slot-${s.sira}-${s.acik ? (s.satir ? 'dolu' : 'bos') : 'kapali'}`} bosluk={6}>
      <View style={[stil.ustSatir, { minHeight: t.olcu.hedef }]}>
        <Yazi rol="ad" renk={s.acik ? t.renk.brandCyan : t.renk.soluk}>
          {m(huntSlotAdi(s.sira))}
        </Yazi>
        {rozet ? (
          <Yazi testID={`hunt-rozet-${s.sira}`} mono={[9, 400]} renk={t.renk.soluk}>
            {m(rozet)}
          </Yazi>
        ) : null}
      </View>
      {!s.acik ? (
        <Yazi testID={`hunt-sart-${s.sira}`} inter={[10, 400]} renk={t.renk.soluk}>
          {tf(sartAnahtari, esik)}
        </Yazi>
      ) : s.satir ? (
        <DoluSlot hedef={s.satir} />
      ) : (
        <BosSlot ilkBosMu={ilkBosMu} sira={s.sira} />
      )}
    </Kart>
  );
};

/** DOLU SLOT — işaret ve bildirim ANINDAKİ mesafe (sunucu ölçer). */
const DoluSlot: React.FC<{ hedef: HuntSatiri }> = ({ hedef }) => {
  const t = useTema();
  const yazilan = useHuntDurumu(s => s.yazilan);
  const birak = useHuntDurumu(s => s.birak);
  // Mesafe P1X'tir (DİZE; 2^53'ü aşabilir): int64 doğrulaması `mesafeMetni`,
  // yazım sanal $ (h.34 · KARAR 52) — dize sayıya dönmez.
  const ham = hedef.ilkMesafe;
  const mesafe = ham !== null && mesafeMetni(ham) !== null ? p1xMetni(ham, seciliParaDili()) : null;
  return (
    <View style={stil.dolu}>
      <Yazi rol="bolum" renk={t.renk.solukIkincil}>
        {m('hunt.card.header')}
      </Yazi>
      <Yazi testID={`hunt-hedef-${hedef.slot}`} mono={[11, 900]} renk={t.renk.metin}>
        {hedef.hedefKodu ?? ''}
      </Yazi>
      {mesafe !== null ? (
        <EtiketSatiri testID={`hunt-mesafe-${hedef.slot}`} etiket={m('hunt.distance.header')} deger={mesafe} />
      ) : null}
      <Eylem
        testID={`hunt-birak-${hedef.slot}`}
        metin={m('hunt.action.unmark')}
        renk={t.renk.soluk}
        erisimEtiketi={m('hunt.a11y.unmark')}
        devreDisi={yazilan !== null}
        onPress={() => birak(hedef.slot)}
      />
    </View>
  );
};

/** BOŞ SLOT — "işaret yok, koleksiyon açık". Kapı mağazaya değil KOLEKSİYONA. */
const BosSlot: React.FC<{ ilkBosMu: boolean; sira: number }> = ({ ilkBosMu, sira }) => {
  const t = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  return (
    <View style={stil.dolu}>
      <Yazi rol="bolum" renk={metinAlfa(t, 0.62)}>
        {m('hunt.empty.title')}
      </Yazi>
      {ilkBosMu ? (
        <>
          <Yazi testID={`hunt-yonerge-${sira}`} inter={[10, 400]} renk={t.renk.soluk}>
            {m('hunt.empty.body')}
          </Yazi>
          <Eylem
            testID={`hunt-koleksiyon-${sira}`}
            metin={m('hunt.empty.cta')}
            renk={t.renk.brandCyan}
            onPress={() => yolYurut('inventory', navigation)}
          />
        </>
      ) : null}
    </View>
  );
};

/** Teslim noktası ne YAPIYOR — ve ne YAPMIYOR (kademe, oran, sıra kımıldamaz). */
const Yaslanma: React.FC = () => {
  const t = useTema();
  return (
    <Kart testID="hunt-yaslanma" bosluk={6}>
      <Yazi rol="bolum" renk={metinAlfa(t, 0.72)}>
        {m('hunt.lean.header')}
      </Yazi>
      <Yazi inter={[10, 400]} renk={metinAlfa(t, 0.58)}>
        {m('hunt.lean.rule')}
      </Yazi>
      <Yazi rol="satir" renk={t.renk.soluk}>
        {m('hunt.rule.noSale')}
      </Yazi>
      <Yazi inter={[10, 400]} renk={metinAlfa(t, 0.6)}>
        {m('hunt.mantra.compass')}
      </Yazi>
    </Kart>
  );
};

const stil = StyleSheet.create({
  damga: { paddingTop: 4 },
  ustSatir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  dolu: { gap: 4 },
});
