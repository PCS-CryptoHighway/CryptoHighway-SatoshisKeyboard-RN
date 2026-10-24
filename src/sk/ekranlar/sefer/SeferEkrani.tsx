/**
 * THE OUTBOUND (SEFER) — Android ekranı (A-22). iOS `Components/Sefer/SeferView.swift`.
 *
 * Oynanmayan varlık sahadan ÇEKİLEREK getiri üretir. Her yerleştirme aktif
 * güçten gerçek bir feragattır; karşılığı saat başına akan bir orandır ve o
 * oran SATILMAZ — bu ekranda fiyat, paket, hızlandırma yolu yoktur.
 *
 * Sıra iOS'unki: başlık + doktrin · bedel başlığı (taban oran) · ret sebebi ·
 * açık seferler (ya da boş durum) · slot merdiveni · yollar · kalibrasyon.
 *
 * ⚠ GERİ SAYIM YOK: "BACK AT 21:40" yazılır, "kalan 03:12" değil. Bu dosyada
 *   zamanlayıcı yok; saniyede yeniden çizen hiçbir şey yok.
 * ⚠ ALTIN iki yerde doğar (iOS içerik paketi `brandGold_nerede`): seferdeki
 *   parçanın PROVEN mührü (sunucu kapısı yapısal olarak garanti eder) ve
 *   kalibrasyonun ULAŞILMIŞ basamağı. Oran · toplam · açık yol · açık slot
 *   altın ALMAZ (mekanik aksan vurgu).
 * ⚠ HÜKÜM SUNUCUNUN: döndü mü · slot var mı · pencere açık mı · ne öder —
 *   hiçbiri burada hesaplanmaz.
 *
 * iOS'tan iki bilinçli fark (DURUM 2026-10-01 A-22): kırılımın SERİ/SIRALAMA
 * satırı iOS görünümünde `%\(yüz / 10_000)` ile her zaman `%0` basıyor —
 * burada iOS ÇEKİRDEĞİNİN `carpan()` rakamları (`1.70x`, KARAR 62 c) ve `tutarliMi` kapısı
 * kullanılır; dönüş saati çekirdeğin `etiket()` kuralıyla (başka gün → tarih).
 */
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTema } from '../../tema';
import { yolYurut } from '../../kabuk/yol';
import { t as m, tf, cogulTf } from './dil';
import {
  basamakUlasildiMi,
  carpan,
  donusEtiketi,
  kirilimSunumu,
  pencereAcikMi,
  seferSlotuAcikMi,
  tamSayi,
  yolAnahtari,
} from './cekirdek';
import { useSeferDurumu } from './durum';
import { p1xMetni, seciliParaDili } from '../../para/sanalDolar';

/** iOS `SeferDolar.saatlik`: EN `$0.05/h` · TR `$0,05/sa` (`sefer.rate.perHour`, iOS 7a022985). */
const saatlik = (p1x: number): string => tf('sefer.rate.perHour', p1xMetni(p1x, seciliParaDili()));
import type { SeferBasamagi, SeferDurumu, SeferKirilimi, SeferSatiri } from './tipler';
import {
  DurumKarti,
  EkranBasligi,
  EkranCercevesi,
  EtiketSatiri,
  Eylem,
  Kart,
  MuhurGlifi,
  MuhurKapsulu,
  ParaCipi,
  Varis,
  Yazi,
  metinAlfa,
} from './bilesen';

export const SEFER_ROTASI = 'SkSefer';

export const SeferEkrani: React.FC = () => {
  const durum = useSeferDurumu(s => s.durum);
  const hata = useSeferDurumu(s => s.hataMesaji);
  const okuIfStale = useSeferDurumu(s => s.okuIfStale);
  useEffect(() => {
    okuIfStale();
  }, [okuIfStale]);

  return (
    <EkranCercevesi testID="sefer-ekrani">
      <EkranBasligi baslik={m('sefer.title')} alt={m('sefer.mantra')} />
      <BedelBasligi durum={durum} />
      {hata ? <DurumKarti testID="sefer-hata" mesaj={hata} /> : null}
      {durum ? (
        <>
          {durum.acik.length === 0 ? (
            <BosDurum />
          ) : (
            durum.acik.map((s, i) => (
              <Varis key={s.id} sira={i}>
                <SeferKarti s={s} />
              </Varis>
            ))
          )}
          <Slotlar d={durum} />
          <Yollar d={durum} />
          <Kalibrasyon d={durum} />
        </>
      ) : null}
    </EkranCercevesi>
  );
};

/** Bedel başlığı — taban oran SUNUCUDAN; mekanik sayı mekanik aksanı taşır. */
const BedelBasligi: React.FC<{ durum: SeferDurumu | null }> = ({ durum }) => {
  const t = useTema();
  return (
    <Kart bosluk={4}>
      <Yazi rol="bolum" renk={metinAlfa(t, 0.72)}>
        {m('sefer.cost.header')}
      </Yazi>
      {durum ? (
        <Yazi testID="sefer-taban-oran" mono={[11, 900]} renk={t.renk.brandCyan}>
          {`${m('sefer.breakdown.base')}  ${saatlik(durum.temelSaatlikP1x)}`}
        </Yazi>
      ) : null}
    </Kart>
  );
};

const SeferKarti: React.FC<{ s: SeferSatiri }> = ({ s }) => {
  const t = useTema();
  const toplanan = useSeferDurumu(x => x.toplanan);
  const topla = useSeferDurumu(x => x.topla);
  return (
    <Kart testID={`sefer-kart-${s.id}`} bosluk={6}>
      <View style={[stil.ustSatir, { minHeight: t.olcu.hedef }]}>
        <Yazi rol="bolum" renk={s.dondu ? t.renk.brandCyan : t.renk.solukIkincil}>
          {s.dondu ? m('sefer.returned.title') : m('sefer.slot.away')}
        </Yazi>
        {/* Sunucu kapısı yalnız KAZANILMIŞ edinimi yola alır: mühür bir iddia değil bir SONUÇ. */}
        <MuhurKapsulu />
        <View style={stil.esnek} />
        <Yazi testID={`sefer-donus-${s.id}`} mono={[10, 400]} renk={t.renk.soluk}>
          {`${m('sefer.backAt')}  ${donusEtiketi(s.donus, new Date())}`}
        </Yazi>
      </View>
      <Yazi inter={[10, 400]} renk={t.renk.soluk}>
        {cogulTf('sefer.returned.body', s.saatSayisi, s.saatSayisi)}
      </Yazi>
      <Kirilim k={s.kirilim} seferId={s.id} />
      {s.dondu ? (
        <Eylem
          testID={`sefer-topla-${s.id}`}
          metin={toplanan === s.id ? m('sefer.slot.away') : m('sefer.claim')}
          renk={t.renk.brandCyan}
          rol="bolum"
          erisimEtiketi={tf('sefer.a11y.returned', p1xMetni(s.kirilim.toplamP1x, seciliParaDili()))}
          onPress={() => topla(s.id)}
        />
      ) : null}
    </Kart>
  );
};

/** KIRILIM — toplam değil, toplamın NEREDEN geldiği. Tutarsızsa yalnız toplam. */
const Kirilim: React.FC<{ k: SeferKirilimi; seferId: string }> = ({ k, seferId }) => {
  const t = useTema();
  const sunum = kirilimSunumu(k);
  return (
    <View style={stil.kirilim} testID={`sefer-kirilim-${seferId}`}>
      {sunum.tur === 'kirilimla' ? (
        <>
          <EtiketSatiri etiket={m('sefer.breakdown.base')} deger={saatlik(k.temelSaatlikP1x)} />
          <EtiketSatiri etiket={m('sefer.breakdown.tier')} deger={k.kademe} />
          <EtiketSatiri etiket={m('sefer.breakdown.streak')} deger={carpan(k.seriYuz, seciliParaDili())} />
          <EtiketSatiri etiket={m('sefer.breakdown.rank')} deger={carpan(k.siralamaYuz, seciliParaDili())} />
        </>
      ) : null}
      <View style={stil.sagaYasli}>
        <ParaCipi testID={`sefer-toplam-${seferId}`} deger={k.toplamP1x} renk={t.renk.vurgu} />
      </View>
    </View>
  );
};

/** Slotlar — satın alınabilen slot YOK; şart kapalıyken de yazılı durur. */
const Slotlar: React.FC<{ d: SeferDurumu }> = ({ d }) => {
  const t = useTema();
  return (
    <Kart testID="sefer-slotlar">
      {d.katalog.slotlar.map(slot => {
        const acik = seferSlotuAcikMi(d, slot.sira);
        const a = `sefer.slot.${slot.sira}`;
        return (
          <View key={slot.sira} style={stil.ikiSatir} testID={`sefer-slot-${slot.sira}-${acik ? 'acik' : 'kapali'}`}>
            <Yazi rol="bolum" renk={acik ? t.renk.brandCyan : t.renk.soluk}>
              {m(`${a}.name`)}
            </Yazi>
            <Yazi inter={[10, 400]} renk={metinAlfa(t, acik ? 0.58 : 0.42)}>
              {m(`${a}.opens`)}
            </Yazi>
          </View>
        );
      })}
    </Kart>
  );
};

/** Yollar — kapalı pencere GİZLENMEZ, şartı yazılı durur. */
const Yollar: React.FC<{ d: SeferDurumu }> = ({ d }) => {
  const t = useTema();
  return (
    <Kart testID="sefer-yollar">
      {d.katalog.pencereler.map(p => {
        const acik = pencereAcikMi(d, p.acilisSeriGunu);
        const a = yolAnahtari(p.saatSayisi);
        return (
          <View key={p.saatSayisi} style={stil.ikiSatir} testID={`sefer-yol-${p.saatSayisi}-${acik ? 'acik' : 'kapali'}`}>
            <View style={stil.satir}>
              <Yazi rol="bolum" renk={acik ? t.renk.brandCyan : t.renk.soluk}>
                {m(`${a}.name`)}
              </Yazi>
              <Yazi mono={[10, 400]} renk={t.renk.soluk}>{`${p.saatSayisi}h`}</Yazi>
            </View>
            <Yazi inter={[10, 400]} renk={t.renk.soluk}>
              {m(`${a}.lore`)}
            </Yazi>
            {!acik ? (
              <Yazi mono={[9, 400]} renk={t.renk.soluk}>
                {tf('sefer.road.opens', p.acilisSeriGunu)}
              </Yazi>
            ) : null}
          </View>
        );
      })}
      <Yazi inter={[10, 400]} renk={metinAlfa(t, 0.6)}>
        {m('sefer.mantra.cost')}
      </Yazi>
    </Kart>
  );
};

/**
 * Kalibrasyon merdiveni — sayaç, zamanlayıcı DEĞİL. Basamağı ilerleten tek
 * şey zincirdir; Gold da nakit de beklemek de kısaltmaz.
 *
 * KARAR 128 (Server 421, iOS d15911bd): sayaç doğdu — ALL_TIME `playCount`,
 * yalnız temiz LFA koşusu yazar. Bayrak açıkken durum gövdesi `kalibrasyon`u taşır:
 *   · açık pencerenin basamağında CANLI SAYAÇ (`atilan / hedef`, sunucudan),
 *   · pencere yokken sıradaki basamakta «YATIR» DÜĞMESİ (hedef = sunucunun
 *     `basamak + 1`'i; bedel ve ret kararı sunucuda),
 *   · sunucu bir basamağı mühürleyince `rungUp` satırı.
 * Alan YOKSA (bayrak kapalı) merdiven bugünkü gibi okunur: düğme doğmaz,
 * istemci bayrağı tahmin etmez.
 */
const Kalibrasyon: React.FC<{ d: SeferDurumu }> = ({ d }) => {
  const t = useTema();
  const yukselen = useSeferDurumu(s => s.yukselenBasamak);
  const hata = useSeferDurumu(s => s.kalibrasyonHatasi);
  const k = d.kalibrasyon;
  const yb = yukselen === null ? undefined : d.katalog.basamaklar.find(b => b.basamak === yukselen);
  return (
    <Kart testID="sefer-kalibrasyon">
      <Yazi rol="bolum" renk={metinAlfa(t, 0.72)}>
        {m('sefer.calibration.title')}
      </Yazi>
      {d.katalog.basamaklar.map(b => {
        const ulasildi = basamakUlasildiMi(d, b.basamak);
        const a = `sefer.calibration.${b.kod}`;
        return (
          <View key={b.basamak} style={stil.ikiSatir} testID={`sefer-basamak-${b.basamak}-${ulasildi ? 'ulasildi' : 'acik'}`}>
            <View style={stil.satir}>
              <View style={stil.adSatiri}>
                {ulasildi ? <MuhurGlifi /> : null}
                <Yazi rol="bolum" renk={ulasildi ? t.renk.metin : t.renk.soluk}>
                  {m(`${a}.name`)}
                </Yazi>
              </View>
              <Yazi mono={[10, 400]} renk={t.renk.soluk}>{saatlik(b.saatlikP1x)}</Yazi>
            </View>
            <Yazi inter={[10, 400]} renk={t.renk.soluk}>
              {m(`${a}.lore`)}
            </Yazi>
            {b.zincirHedefi > 0 ? (
              <View style={stil.satir}>
                {k?.pencere && k.pencere.hedefBasamak === b.basamak ? (
                  // CANLI SAYAÇ — sunucunun sayısı; tahmin edilmiş ilerleme yok.
                  <Yazi testID="sefer-kalibrasyon-sayac" mono={[10, 700]} renk={t.renk.brandCyan}>
                    {cogulTf('sefer.calibration.counter', k.pencere.hedef, k.pencere.atilan, k.pencere.hedef)}
                  </Yazi>
                ) : k && k.pencere === null && b.basamak === k.basamak + 1 ? (
                  <YatirDugmesi b={b} />
                ) : (
                  <Yazi rol="satir" renk={t.renk.soluk}>
                    {tf('sefer.calibration.invest', p1xMetni(b.bedelP1x, seciliParaDili()))}
                  </Yazi>
                )}
                <Yazi mono={[9, 400]} renk={t.renk.soluk}>
                  {tamSayi(b.zincirHedefi, seciliParaDili())}
                </Yazi>
              </View>
            ) : null}
          </View>
        );
      })}
      {/* Sunucu bir basamağı az önce mühürlediyse yeni oran söylenir. */}
      {yb ? (
        <Yazi testID="sefer-kalibrasyon-yukseldi" rol="satir" renk={t.renk.brandCyan}>
          {tf('sefer.calibration.rungUp', p1xMetni(yb.saatlikP1x, seciliParaDili()))}
        </Yazi>
      ) : null}
      {/* Ret sebebi merdivenin içinde — sessizce yutulmaz. */}
      {hata ? <DurumKarti testID="sefer-kalibrasyon-hata" mesaj={hata} /> : null}
      <Yazi rol="satir" renk={metinAlfa(t, 0.58)}>
        {m('sefer.calibration.goldReject')}
      </Yazi>
      <Yazi inter={[10, 400]} renk={metinAlfa(t, 0.6)}>
        {m('sefer.mantra.calibration')}
      </Yazi>
    </Kart>
  );
};

/**
 * «YATIR» — sıradaki basamağın penceresini açar. Bedel iadesiz; uçuştayken
 * ikinci dokunuş kapalı. Mekanik eylem mekanik aksanı taşır (altın değil).
 */
const YatirDugmesi: React.FC<{ b: SeferBasamagi }> = ({ b }) => {
  const t = useTema();
  const isleniyor = useSeferDurumu(s => s.kalibrasyonIsleniyor);
  const yatir = useSeferDurumu(s => s.kalibrasyonYatir);
  return (
    <View style={isleniyor ? stil.isleniyor : undefined}>
      <Eylem
        testID="sefer-kalibrasyon-yatir"
        metin={tf('sefer.calibration.invest', p1xMetni(b.bedelP1x, seciliParaDili()))}
        renk={t.renk.brandCyan}
        rol="bolum"
        devreDisi={isleniyor}
        onPress={() => yatir()}
      />
    </View>
  );
};

/** ZERO LAW — "kilitli" değil, "elin boş, yol açık". Kapı mağazaya değil LFA'ya. */
const BosDurum: React.FC = () => {
  const t = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  return (
    <Kart testID="sefer-bos" bosluk={6}>
      <Yazi inter={[11, 400]} renk={metinAlfa(t, 0.58)}>
        {m('sefer.empty')}
      </Yazi>
      <Eylem
        testID="sefer-bos-lfa"
        metin={m('sefer.empty.cta')}
        renk={t.renk.brandCyan}
        onPress={() => yolYurut('lfaPlay', navigation)}
      />
    </Kart>
  );
};

const stil = StyleSheet.create({
  ustSatir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1, minWidth: 6 },
  kirilim: { gap: 2 },
  sagaYasli: { flexDirection: 'row', justifyContent: 'flex-end' },
  ikiSatir: { gap: 2 },
  satir: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  adSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  isleniyor: { opacity: 0.5 },
});
