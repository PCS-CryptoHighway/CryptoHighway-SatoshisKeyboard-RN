/**
 * «+N» patlaması — tek yuvalı merkez pop (X114-D4-6, Blok 568; iOS `RealizePopHost` + `RealizePopView`,
 * `PnLCelebrationOverlay.swift` L457–982; kaynaklar `LFAPlayView.onChange(rawCombo)` → `DamageBurstEmitter`,
 * `TierAnnouncerWatcher`, `lfaOutboxDrops`).
 *
 * · Her kombo artışı (iyimser ya da sunucu) yayıcıya gider (0,28 sn birleştirme); kademe yukarı geçişi
 *   önce ilan edilir (haptik merdiveni; MASSIVE+ merkez banner, 1,5 sn tap-pop bastırma — o karenin deltası da
 *   bastırmada düşer; banner o anın kutlaması).
 * · Düşen vuruş beyanı `patlamaYolla` ile gelir (`DusenVurusSatiri`).
 * · Sonuç ekranı açıkken gelen pop bekler (son gelen kazanır), kapanınca 0,30 sn sonra gösterilir.
 *   `pops` ayarı kapalıysa gösterilmez. Yeni pop eskisini devralır (jeton).
 * · Görünüm: tam ekran aksan flaşı (iOS `softLight` karışımı RN'de yok — olağan bindirme, bilinen fark),
 *   kahraman metin (punto/ölçek/parıltı büyüklükten), üst şerit, alt yazı, unvan damgası; kazançta yay +
 *   yükselip sönme, kayıpta sarsıntı dizisi. Massive kazanç dünyayı sarsar (`sarsinti.ts`). Hepsi yerel
 *   sürücü; yaprak yalnız pop anında çizilir, dokunuşa kapalı.
 * Bilinen farklar: ses yok (RN ses motoru yok) · `softLight`/`plusLighter` karışımları yok · ısı bandı iOS'ta
 *   yalnız PnL pop'unda dolu (LFA yükünde nil), burada da çizilmez.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '../../../harf/Metin';
import { useLFAStore, selectCombo } from '../../../../store/LFA/LFAStore';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { KOMBO_BASAMAKLARI, komboBasamagi } from '../../../ekranlar/rehber/icerik';
import { renk as adliRenk } from '../../../ekranlar/rehber/renk';
import { useTema } from '../../../tema';
import { HAREKET_IOS } from '../../../tema/tokens';
import { yay as yayDonustur } from '../../../tema/roller';
import { efektDegerleri, efektTuketicisiKaydet } from '../../../ekranlar/ayarlar/efekt';
import { skDil } from '../../../kabuk/dil';
import { fx } from '../../../fx/fx';
import { useGiyilenAksan } from '../aksan';
import { durust, useHareketKapisi, type HareketKapisi } from '../hareket';
import {
  BANNER_BASTIRMA_SN, BEKLEYEN_GECIKME_SN, BUYUKLUK, KAZANC, KAYIP, TRAVMA, VurusYayicisi,
  kademeIlani, kayipSarsintisi, kayipSonusGecikmesi, kazancSonusGecikmesi, patlamaMetni, yukuCoz,
  type PatlamaSpec, type PatlamaYuku,
} from './patlama';
import { sars, sarsintiKapisi } from './sarsinti';

// ── Kanal (iOS `.realizePop` bildirimi) ─────────────────────────────────────────────────────

const dinleyiciler = new Set<(y: PatlamaYuku) => void>();
/** iOS `NotificationCenter.post(.realizePop, RealizePayload)`. Host yoksa yük düşer (ekran kapalı). */
export const patlamaYolla = (y: PatlamaYuku) => dinleyiciler.forEach(f => f(y));
export const patlamaDinle = (f: (y: PatlamaYuku) => void): (() => void) => {
  dinleyiciler.add(f);
  return () => {
    dinleyiciler.delete(f);
  };
};

/** Kombo deltalarının yayıcısı (iOS `DamageBurstEmitter`, tek örnek — iki yüzey de buna yazar). */
export const vurusYayicisi = new VurusYayicisi();
const dil = () => (skDil() === 'tr' ? 'tr' : 'en');
vurusYayicisi.dinleyici = toplam => patlamaYolla({ heroText: patlamaMetni(toplam, dil()), amount: toplam, ton: 'kazanc' });

// ── Host ────────────────────────────────────────────────────────────────────────────────────

export const Patlama: React.FC = () => {
  const tema = useTema();
  const hat = useSecimler(s => s.yururluk);
  const aksan = useGiyilenAksan();
  const { az, hareket } = useHareketKapisi();
  const kapi = useRef<HareketKapisi>({ az, hareket });
  kapi.current = { az, hareket };
  useEffect(() => sarsintiKapisi(az), [az]);
  const ortam = useRef({ hat, aksan, kirmizi: tema.renk.brandRed, camgobegi: tema.renk.brandCyan, tema });
  ortam.current = { hat, aksan, kirmizi: tema.renk.brandRed, camgobegi: tema.renk.brandCyan, tema };

  const [spec, setSpec] = useState<PatlamaSpec | null>(null);
  const jeton = useRef(0);
  const bekleyen = useRef<PatlamaSpec | null>(null);

  useEffect(() => {
    efektTuketicisiKaydet('pops');
    efektTuketicisiKaydet('flashes');
    efektTuketicisiKaydet('glow');
    efektTuketicisiKaydet('screenShake');
    let zamanlayici: ReturnType<typeof setTimeout> | null = null;
    const goster = (s: PatlamaSpec) => {
      setSpec(s);
      const j = ++jeton.current;
      if (zamanlayici) clearTimeout(zamanlayici);
      zamanlayici = setTimeout(() => {
        if (j === jeton.current) setSpec(null);
      }, s.sureSn * 1000);
    };
    // iOS `present`: ayar kapalıysa yok; sonuç açıkken beklet (en son gelen kazanır).
    const sun = (y: PatlamaYuku) => {
      if (!efektDegerleri().pops) return;
      const o = ortam.current;
      const s = yukuCoz(y, o.hat, o.hat ? o.aksan : null, { kirmizi: o.kirmizi, camgobegi: o.camgobegi });
      if (useLFAStore.getState().omegatsuResult != null) {
        bekleyen.current = s;
        return;
      }
      goster(s);
    };
    const birakKanal = patlamaDinle(sun);

    // iOS `LFAPlayView.onChange(rawCombo)` + `TierAnnouncerWatcher.onChange(rawCombo)` — tek abonelik.
    let sonKombo = selectCombo(useLFAStore.getState());
    // Sessiz tohum: ilk gözlemde gerçek değer varsa basamağı al; "0" ise ilk değişim tohumdur (iOS cold-start dersi).
    let sonBasamak: number | null = sonKombo > 0 ? komboBasamagi(sonKombo) : null;
    let bekleyenZamanlayici: ReturnType<typeof setTimeout> | null = null;
    const birakStore = useLFAStore.subscribe((s, once) => {
      if (s.rawCombo !== once.rawCombo) {
        const v = selectCombo(s);
        const delta = v - sonKombo;
        sonKombo = v;
        const yeni = komboBasamagi(v);
        if (sonBasamak === null) sonBasamak = yeni;
        else if (yeni !== sonBasamak) {
          const ilan = kademeIlani(sonBasamak, yeni, s.omegatsuResult != null);
          sonBasamak = yeni;
          if (ilan) {
            fx.his(ilan.his);
            if (ilan.banner) {
              // Banner'ı tap-pop'tan korur: o karenin ve 1,5 sn'nin deltaları yayıcıda DÜŞER (iOS suppressUntil;
              // `didBanner` iOS'ta da watcher devrinden beri hep false — koruma bastırmadır).
              vurusYayicisi.bastir(BANNER_BASTIRMA_SN);
              const k = KOMBO_BASAMAKLARI[yeni - 1];
              patlamaYolla({ heroText: k.etiket, buyukluk: ilan.banner, ton: 'kazanc', aksan: adliRenk(k.parilti, ortam.current.tema) });
            }
          }
        }
        if (delta > 0) vurusYayicisi.yay(delta);
      }
      // iOS `onChange(omegatsuResult)`: kapanınca bekleyen pop 0,30 sn sonra.
      if (once.omegatsuResult != null && s.omegatsuResult == null && bekleyen.current) {
        const b = bekleyen.current;
        bekleyen.current = null;
        bekleyenZamanlayici = setTimeout(() => goster(b), BEKLEYEN_GECIKME_SN * 1000);
      }
    });
    return () => {
      birakKanal();
      birakStore();
      if (zamanlayici) clearTimeout(zamanlayici);
      if (bekleyenZamanlayici) clearTimeout(bekleyenZamanlayici);
    };
  }, []);

  if (!spec) return null;
  return <PatlamaGorunumu key={spec.id} spec={spec} kapi={kapi.current} />;
};

// ── Görünüm (iOS `RealizePopView`) ──────────────────────────────────────────────────────────

const PatlamaGorunumu: React.FC<{ spec: PatlamaSpec; kapi: HareketKapisi }> = ({ spec, kapi }) => {
  const { width, height } = useWindowDimensions();
  const flas = useRef(new Animated.Value(0)).current;
  const olcek = useRef(new Animated.Value(spec.ton === 'kazanc' ? 0.5 : 1)).current;
  const opaklik = useRef(new Animated.Value(0)).current;
  const kaydirma = useRef(new Animated.Value(0)).current;
  const sarsintiX = useRef(new Animated.Value(0)).current;
  const bitirici = useRef(new Animated.Value(-1)).current;
  const e = efektDegerleri();
  const b = BUYUKLUK[spec.buyukluk];
  const parilti = e.glow ? b.parilti * e.intensity : 0;

  useEffect(() => {
    const bas = (a: Animated.CompositeAnimation | null) => a?.start();
    const zamanlayicilar: ReturnType<typeof setTimeout>[] = [];
    const sonra = (sn: number, f: () => void) => zamanlayicilar.push(setTimeout(f, sn * 1000));
    const flasTepe = e.flashes ? (spec.ton === 'kazanc' ? b.flasTepe : spec.buyukluk === 'massive' ? KAYIP.dramatikFlasTepe : KAYIP.flasTepe) * e.intensity : 0;
    const zaman = (v: Animated.Value, to: number, sn: number, easing: (t: number) => number) =>
      durust(v, to, kapi, () => Animated.timing(v, { toValue: to, duration: sn * 1000, easing, useNativeDriver: true }));
    const yay = (v: Animated.Value, to: number, y: { response: number; dampingFraction: number }) =>
      durust(v, to, kapi, () => Animated.spring(v, { toValue: to, ...yayDonustur(y), useNativeDriver: true }));

    bas(zaman(flas, flasTepe, KAZANC.flasYukselisSn, Easing.out(Easing.ease)));
    if (spec.ton === 'kazanc') {
      if (spec.buyukluk === 'massive') sars(TRAVMA.massiveGain);
      if (spec.bitirici && e.flashes) {
        bitirici.setValue(-1);
        bas(zaman(bitirici, 1, KAZANC.bitiriciSn, Easing.out(Easing.ease)));
        sonra(KAZANC.bitiriciSifirSn, () => bitirici.setValue(-1));
      }
      sonra(KAZANC.flasGecikmeSn, () => bas(zaman(flas, 0, KAZANC.flasDususSn, Easing.out(Easing.ease))));
      bas(yay(olcek, b.tepeOlcek, KAZANC.girisYayi));
      bas(yay(opaklik, 1, KAZANC.girisYayi));
      sonra(KAZANC.oturmaGecikmeSn, () => bas(yay(olcek, 1, HAREKET_IOS.yay.tapOut)));
      sonra(kazancSonusGecikmesi(spec.sureSn), () => {
        bas(zaman(opaklik, 0, KAZANC.sonusSn, Easing.in(Easing.ease)));
        bas(zaman(kaydirma, KAZANC.sonusKaydirma, KAZANC.sonusSn, Easing.in(Easing.ease)));
      });
    } else {
      const dramatik = spec.buyukluk === 'massive';
      sonra(KAZANC.flasGecikmeSn, () => bas(zaman(flas, 0, KAYIP.flasDususSn, Easing.out(Easing.ease))));
      bas(yay(opaklik, 1, HAREKET_IOS.yay.tapOut));
      if (kapi.hareket && !kapi.az) {
        bas(Animated.sequence(kayipSarsintisi(dramatik).map(x => Animated.timing(sarsintiX, { toValue: x, duration: KAYIP.adimSn * 1000, easing: Easing.linear, useNativeDriver: true }))));
      }
      sonra(kayipSonusGecikmesi(spec.sureSn, dramatik), () => bas(zaman(opaklik, 0, KAYIP.sonusSn, Easing.in(Easing.ease))));
    }
    return () => zamanlayicilar.forEach(clearTimeout);
    // Bir spec = bir görünüm (`key={spec.id}`); animasyon mount'ta bir kez kurulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const metinStili = { color: spec.aksan, textShadowColor: spec.aksan + '99', textShadowRadius: parilti, textShadowOffset: { width: 0, height: 0 } };
  return (
    <View testID="lfa-patlama" pointerEvents="none" style={styles.kap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View testID="lfa-patlama-flas" style={[styles.flas, { backgroundColor: spec.aksan, opacity: flas }]} />
      {spec.bitirici ? (
        <Animated.View
          testID="lfa-patlama-bitirici"
          style={[
            styles.bitirici,
            styles.bitiriciBant,
            { width: width * 0.8, height: height * 2, backgroundColor: spec.aksan },
            { transform: [{ translateX: bitirici.interpolate({ inputRange: [-1, 1], outputRange: [-width, width] }) }, { rotate: '35deg' }] },
          ]}
        />
      ) : null}
      <Animated.View style={[styles.govde, { opacity: opaklik, transform: [{ translateY: kaydirma }, { translateX: sarsintiX }, { scale: olcek }] }]}>
        {spec.header ? <Text testID="lfa-patlama-serit" style={[styles.serit, metinStili]}>{spec.header}</Text> : null}
        <Text testID="lfa-patlama-metin" style={[styles.kahraman, { fontSize: b.punto }, metinStili]}>{spec.heroText}</Text>
        {spec.subtitle ? <Text testID="lfa-patlama-alt" style={[styles.alt, { color: spec.aksan }]}>{spec.subtitle}</Text> : null}
        {spec.unvan ? <Text testID="lfa-patlama-unvan" style={[styles.unvan, metinStili, styles.unvanGolgesi]}>{spec.unvan}</Text> : null}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  kap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  flas: StyleSheet.absoluteFillObject,
  bitirici: { position: 'absolute' },
  bitiriciBant: { opacity: 0.5 },
  govde: { alignItems: 'center', gap: 4 },
  serit: { fontSize: 20, fontWeight: '900', fontFamily: 'monospace', letterSpacing: 3, textShadowRadius: 12, paddingBottom: 8 },
  kahraman: { fontWeight: '900', fontFamily: 'monospace' },
  alt: { fontSize: 14, fontWeight: '700', fontFamily: 'monospace', opacity: 0.75 },
  unvan: { fontSize: 13, fontWeight: '900', fontFamily: 'monospace', letterSpacing: 3, paddingTop: 6 },
  unvanGolgesi: { textShadowRadius: 8 },
});
