/**
 * Omegatsu sonuç ekranı — «CHAIN COMPLETE» (X114-D4-6, Blok 568; iOS `LFAOmegatsuResultHost.swift`).
 *
 * Sunucu `lfa:omegatsu_result` gelince (`LFAStore.omegatsuResult`) kart açılır; kapanış YALNIZ dokunuştur
 * (iOS Z-02: otomatik kapanış yok — «The chamber is still open»). Sayılar ve zamanlama `sonuc.ts`te, iOS'a çivili:
 *   karartma 0,45 · kademe flaşı (Primal/Ancient) · tier halesi (0,18 → 0,70 → 0,22) · kart yay 0,4/0,78 ölçek 0,94 →
 *   saç teli + kademe etiketi + başlık (+ sıralama satırı ve sebebi) → TRY AGAIN bandı (0,20 hero yay · dönen [K] mesaj ·
 *   0,45 «chain #N») → DAY ONE kapsülü (ilk streak == 1, 2,6 sn) → kolonlar 0,35 / 0,55 / 0,75 (`light` tık) + 0,7 sn
 *   sayım → 1,05 mühür + unvan damgası (CLEAN / APEX / MUGETSU · doktrin) + NEW PEAK (gerçek rekor) + ısı bandı; MUGETSU
 *   (skor ≥ 100) flaş + çapraz süpürme + sarsıntı 0,70 → 0,95 drop satırı → günlük bonus hapı → LASER FOCUS AGAIN ·
 *   oda açık satırı. Çıkış `reveal` 0,22, ölçek 0,96; `omegatsuResult` kapanışta sıfırlanır (bekleyen pop 0,30 sonra).
 * Yan etkiler (iOS `UserDefaults`): `lfaTryAgainMessageIndex` +1 · `lfaAllTimeBestScore` (sessiz tohum) ·
 *   `firstStreakEverShown` · `lfaLastChainTs` / `lfaLastChainStreak` (streak > 0) · `lfaPeakCombo` mührü (koç kaydı).
 * Drop varsa kapanıştan 0,18 sn sonra eşya düşüşü kartı (`EsyaDususu`, iOS `ItemDropPopup`; Blok 569) açılır; bayrağı
 *   (`dropPopupBayragi`, iOS `CelebrationExclusion.dropPopupActive`) kapanış ANINDA yanar, kart kapanınca söner.
 * Bilinen farklar: ses yok · TME adlandırma şeridi yok ·
 *   kazanılmış mantralar yok (havuz 14) · zincir sayısı yalnız sunucu yükünden (`signalVM` yedeği yok) · kademe çizgisi
 *   degrade yerine üst opaklıkla düz · hale `blur` yerine radyal degrade (kart gölgeleri `boxShadow`, Blok 569) · streak hatırlatıcısı ve
 *   `userVM`/`marketplaceVM` tazelemeleri yok · kart oyun ekranının üstünde (iOS'ta uygulama kökünde; rota D4-7).
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from '../../../harf/Metin';
import { buyukHarf } from '../../../harf/harf';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import type { LFAOmegatsuResult } from '../../../../store/LFA/lfaSoket';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_RENGI, type KimlikHatti } from '../../../ekranlar/salon/kimlik';
import { renk as adliRenk } from '../../../ekranlar/rehber/renk';
import { kademeBilgisi, type EsyaKademesi } from '../../../ekranlar/defterler/sicil/envanter';
import { TierCercevesi } from '../../../ekranlar/defterler/kanit/TierCercevesi';
import { EsyaIkonu } from '../../../ekranlar/salon/bilesenler/EsyaIkonu';
import { SkYazi } from '../../../kabuk/SkYazi';
import { SifirYasasi } from '../../../sifir/sifir';
import { p1xMetni, seciliParaDili } from '../../../para/sanalDolar';
import { renkDizesi, useTema } from '../../../tema';
import { HAREKET_IOS } from '../../../tema/tokens';
import { yay as yayDonustur } from '../../../tema/roller';
import { efektDegerleri, efektTuketicisiKaydet } from '../../../ekranlar/ayarlar/efekt';
import { skDil } from '../../../kabuk/dil';
import { fx } from '../../../fx/fx';
import { oyunT, oyunTf } from '../dil';
import { durust, useHareketKapisi, type HareketKapisi } from '../hareket';
import { ZIRVE_ANAHTARI, zirveMuhru } from './zirve';
import { TRAVMA } from './patlama';
import { sars } from './sarsinti';
import { EsyaDususu } from './EsyaDususu';
import { dropPopupBayragi } from './dropBayragi';
import { dropTuru } from './drop';
import { queryClient } from '../../../../providers/QueryProvider';
import { useAuthStore } from '../../../../store/authStore';
import type { LFADropInfo } from '../../../../store/LFA/lfaSoket';
import {
  ILK_SERI_ANAHTARI, KART, KART_GOLGELERI, MESAJ_INDEKS_ANAHTARI, MUGETSU_ESIGI, MUGETSU_FLAS, REKOR_ANAHTARI, SON_ZINCIR,
  ZAMANLAMA, apsMetni, bonusVarMi, cerceveSiddeti, esyaAdi, gunMetni, iosGolgesi, isiSayaci, kademeRengi, kutlamaHaptigi, rekorDegerlendir,
  sayiCoz, siralamaSebebi, skorMetni, sonrakiMesaj, unvanBandi, unvanRengi, zincirSayisi,
} from './sonuc';

const dil = () => (skDil() === 'tr' ? 'tr' : 'en');
const sn = (s: number) => s * 1000;

/** iOS `ItemTier.nameColor`: standard beyaz · paragon `brandBlue` · ancient `kademeAncientAd` · primal `brandRed`. */
const AD_RENGI: Record<EsyaKademesi, 'colorTextDark' | 'brandBlue' | 'kademeAncientAd' | 'brandRed'> = {
  STANDARD: 'colorTextDark', PARAGON: 'brandBlue', ANCIENT: 'kademeAncientAd', PRIMAL_ANCIENT: 'brandRed',
};

// ── Host (iOS `ceremonyEngaged` kapısı: sonuç yokken gövde boş) ───────────────────────────

/**
 * iOS `ownedCodes`: kullanıcının eşya listesinden `quantity > 0` kodları — host'un ZATEN elindeki değer, düz küme
 * («bu drop öncesi» alt sınır). RN'de liste react-query önbelleğinde (`['user-items', uid, …]`); hiç okunmadıysa `null`.
 */
const sahipKodlari = (): ReadonlySet<string> | null => {
  const uid = useAuthStore.getState().user?.uid;
  if (!uid) return null;
  const listeler = queryClient
    .getQueriesData<Array<{ itemCode?: string | null; quantity: number }>>({ queryKey: ['user-items', uid] })
    .map(([, veri]) => veri)
    .filter((veri): veri is Array<{ itemCode?: string | null; quantity: number }> => Array.isArray(veri));
  if (listeler.length === 0) return null;
  return new Set(listeler.flat().filter(e => e.quantity > 0 && e.itemCode).map(e => e.itemCode as string));
};

export const OmegatsuSonucu: React.FC = () => {
  const sonuc = useLFAStore(s => s.omegatsuResult);
  const [gosterilen, setGosterilen] = useState<{ id: number; sonuc: LFAOmegatsuResult } | null>(null);
  const [dusus, setDusus] = useState<{ id: number; drop: LFADropInfo; sahip: ReadonlySet<string> | null } | null>(null);
  const sayac = useRef(0);
  const dropZamani = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (sonuc) setGosterilen({ id: ++sayac.current, sonuc });
  }, [sonuc]);
  useEffect(() => {
    // Eşya düşüşü kartı «celebrations» (beklenti/karaltı) ve «intensity» (dikiş, hale nefesi) kanallarını OKUR:
    // Ayarlar paneli satırları kilitsiz gösterir (A-15 sözü).
    efektTuketicisiKaydet('celebrations');
    efektTuketicisiKaydet('intensity');
    return () => {
      if (dropZamani.current) clearTimeout(dropZamani.current);
      dropPopupBayragi.sondur();
    };
  }, []);
  /** iOS `completeDismiss` drop dalı: bayrak ANINDA, 0,18 sn sonra `selectionChange` + kart. */
  const dropDustu = (drop: LFADropInfo) => {
    dropPopupBayragi.yak();
    const sahip = sahipKodlari();
    if (dropZamani.current) clearTimeout(dropZamani.current);
    dropZamani.current = setTimeout(() => {
      dropZamani.current = null;
      fx.his('secim');
      setDusus({ id: ++sayac.current, drop, sahip });
    }, ZAMANLAMA.dropPopupSn * 1000);
  };
  /** iOS `onDismiss`: `.dismiss` + `light` (ses yok), bayrak söner. */
  const dususKapandi = (id: number) => {
    fx.his('light');
    setDusus(d => (d?.id === id ? null : d));
    dropPopupBayragi.sondur();
  };
  return (
    <>
      {gosterilen ? (
        <SonucKarti
          key={gosterilen.id}
          sonuc={gosterilen.sonuc}
          dropDustu={dropDustu}
          bitti={() => setGosterilen(g => (g?.id === gosterilen.id ? null : g))}
        />
      ) : null}
      {dusus ? (
        <EsyaDususu
          key={dusus.id}
          tur={dropTuru(kademeBilgisi(dusus.drop.level).tier)}
          ad={dusus.drop.itemName}
          itemCode={dusus.drop.itemCode}
          imageUrl={dusus.drop.imageUrl || null}
          kademe={kademeBilgisi(dusus.drop.level).tier}
          sahip={dusus.sahip}
          kapandi={() => dususKapandi(dusus.id)}
        />
      ) : null}
    </>
  );
};

// ── Sayım (iOS `CountingText`: kare kare biçimlenir) ───────────────────────────────────────

const Sayim: React.FC<{ hedef: number; bicim: (v: number) => string; kapi: HareketKapisi; renk: string; testID: string }> = ({
  hedef, bicim, kapi, renk, testID,
}) => {
  const [metin, setMetin] = useState(bicim(kapi.hareket && !kapi.az ? 0 : hedef));
  useEffect(() => {
    if (!kapi.hareket || kapi.az) return;
    const v = new Animated.Value(0);
    const dinleyici = v.addListener(({ value }) => setMetin(bicim(value)));
    const z = setTimeout(() => {
      Animated.timing(v, { toValue: hedef, duration: sn(ZAMANLAMA.sayim.sureSn), easing: Easing.out(Easing.ease), useNativeDriver: false }).start(() =>
        setMetin(bicim(hedef)),
      );
    }, sn(ZAMANLAMA.sayim.gecikmeSn));
    return () => {
      clearTimeout(z);
      v.removeListener(dinleyici);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Text testID={testID} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.deger, { color: renk }]}>
      {metin}
    </Text>
  );
};

// ── Kart ───────────────────────────────────────────────────────────────────────────────────

const SonucKarti: React.FC<{ sonuc: LFAOmegatsuResult; bitti: () => void; dropDustu: (drop: LFADropInfo) => void }> = ({ sonuc, bitti, dropDustu }) => {
  const tema = useTema();
  const r = tema.renk;
  const hat = useSecimler(s => s.yururluk) as KimlikHatti | null;
  const { az, hareket } = useHareketKapisi();
  const kapi = useRef<HareketKapisi>({ az, hareket });
  kapi.current = { az, hareket };
  const { width, height } = useWindowDimensions();
  const d = dil();

  const tierRengi = adliRenk(kademeRengi(sonuc.dropTier), tema);
  const kusanilan = hat ? HAT_RENGI[hat] : null;
  const skor = sayiCoz(sonuc.displayScore);
  const aps = sayiCoz(sonuc.peakAPS);
  const skorSon = skor ?? 0;
  const band = unvanBandi(skorSon, hat);
  const bandRengi = unvanRengi(band, hat, { brandCyan: r.brandCyan, brandPurple: r.menekse, brandAmber: r.brandAmber });
  const sebep = siralamaSebebi(sonuc);
  const bonus = bonusVarMi(sonuc);
  const zincir = zincirSayisi(sonuc);

  // Animasyon değerleri (yerel sürücü; sayım hariç).
  const karartma = useRef(new Animated.Value(0)).current;
  const flas = useRef(new Animated.Value(0)).current;
  const [flasRengi, setFlasRengi] = useState(tierRengi);
  const surpurme = useRef(new Animated.Value(-1)).current;
  const hale = useRef(new Animated.Value(0)).current;
  const kartOlcek = useRef(new Animated.Value(ZAMANLAMA.girisOlcek)).current;
  const kartOpaklik = useRef(new Animated.Value(0)).current;
  const heroOlcek = useRef(new Animated.Value(ZAMANLAMA.hero.baslangicOlcek)).current;
  const heroOpaklik = useRef(new Animated.Value(0)).current;
  const kolon = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;
  const muhur = useRef(new Animated.Value(0)).current;
  const damgaOlcek = useRef(new Animated.Value(ZAMANLAMA.muhur.damgaOlcek)).current;
  const damgaOpaklik = useRef(new Animated.Value(0)).current;
  const sayacOlcek = useRef(new Animated.Value(ZAMANLAMA.sayac.baslangicOlcek)).current;
  const sayacOpaklik = useRef(new Animated.Value(0)).current;
  const dropY = useRef(new Animated.Value(40)).current;
  const dropOpaklik = useRef(new Animated.Value(0)).current;
  const ilkSeriOlcek = useRef(new Animated.Value(0.6)).current;
  const ilkSeriOpaklik = useRef(new Animated.Value(0)).current;

  const [mesaj, setMesaj] = useState('');
  const [damga, setDamga] = useState<{ yeniZirve: boolean; isi: string | null } | null>(null);
  const [ilkSeri, setIlkSeri] = useState(false);
  const [dropGorunur, setDropGorunur] = useState(false);
  const acik = useRef(true);
  const rekorGecti = useRef(false);

  useEffect(() => {
    const zamanlayicilar: ReturnType<typeof setTimeout>[] = [];
    // iOS: gecikmesiz adımlar aynı karede koşar; gecikmeli adımlar kart kapandıysa koşmaz (hayalet haptik yok).
    const sonra = (s: number, f: () => void) => (s === 0 ? f() : zamanlayicilar.push(setTimeout(() => acik.current && f(), sn(s))));
    const bas = (a: Animated.CompositeAnimation | null) => a?.start();
    const k = kapi.current;
    const zaman = (v: Animated.Value, to: number, s: number, easing: (t: number) => number) =>
      durust(v, to, k, () => Animated.timing(v, { toValue: to, duration: sn(s), easing, useNativeDriver: true }));
    const yay = (v: Animated.Value, to: number, y: { response: number; dampingFraction: number }) =>
      durust(v, to, k, () => Animated.spring(v, { toValue: to, ...yayDonustur(y), useNativeDriver: true }));
    const e = efektDegerleri();
    const flasla = (renk: string, tepe: number) => {
      if (!e.flashes) return;
      setFlasRengi(renk);
      bas(zaman(flas, tepe, ZAMANLAMA.flas.yukselisSn, Easing.in(Easing.ease)));
      sonra(ZAMANLAMA.flas.bekleSn, () => bas(zaman(flas, 0, ZAMANLAMA.flas.dususSn, Easing.out(Easing.ease))));
    };

    // Yan etkiler (iOS `onChange(omegatsuResult)`), yerel kayıt.
    const muhurDegeri = zirveMuhru();
    if (muhurDegeri !== null) AsyncStorage.setItem(ZIRVE_ANAHTARI, String(muhurDegeri)).catch(() => {});
    AsyncStorage.getItem(MESAJ_INDEKS_ANAHTARI)
      .then(v => {
        const { indeks, mesaj: m } = sonrakiMesaj(Number(v) || 0);
        if (acik.current) setMesaj(m);
        return AsyncStorage.setItem(MESAJ_INDEKS_ANAHTARI, String(indeks));
      })
      .catch(() => {});
    AsyncStorage.getItem(REKOR_ANAHTARI)
      .then(v => {
        const { yaz, yeniZirve } = rekorDegerlendir(Number(v) || 0, skorSon);
        rekorGecti.current = yeniZirve;
        return yaz !== null ? AsyncStorage.setItem(REKOR_ANAHTARI, String(yaz)) : undefined;
      })
      .catch(() => {});
    if (sonuc.currentStreak != null && sonuc.currentStreak > 0) {
      AsyncStorage.multiSet([[SON_ZINCIR.zaman, String(Date.now() / 1000)], [SON_ZINCIR.seri, String(sonuc.currentStreak)]]).catch(() => {});
      if (sonuc.currentStreak === 1) {
        AsyncStorage.getItem(ILK_SERI_ANAHTARI)
          .then(v => {
            if (v === 'true' || !acik.current) return undefined;
            setIlkSeri(true);
            bas(yay(ilkSeriOlcek, 1, ZAMANLAMA.ilkSeri.yay));
            bas(yay(ilkSeriOpaklik, 1, ZAMANLAMA.ilkSeri.yay));
            sonra(ZAMANLAMA.ilkSeri.sureSn, () => bas(zaman(ilkSeriOpaklik, 0, ZAMANLAMA.ilkSeri.cikisSn, Easing.out(Easing.ease))));
            return AsyncStorage.setItem(ILK_SERI_ANAHTARI, 'true');
          })
          .catch(() => {});
      }
    }

    // Kutlama (iOS `playTierCelebration` + nadir olmayan ek vuruşlar; ses yok).
    for (const h of kutlamaHaptigi(sonuc.dropTier)) sonra(h.sn, () => fx.his(h.his));
    if (sonuc.dropTier === 'Primal') flasla(r.brandRed, ZAMANLAMA.flas.primal);
    if (sonuc.dropTier === 'Ancient') flasla(adliRenk('tierAncient', tema), ZAMANLAMA.flas.ancient);

    // Giriş.
    bas(zaman(karartma, ZAMANLAMA.karartma, HAREKET_IOS.sure.reveal, Easing.out(Easing.ease)));
    bas(yay(kartOlcek, 1, ZAMANLAMA.girisYayi));
    bas(yay(kartOpaklik, 1, ZAMANLAMA.girisYayi));
    sonra(ZAMANLAMA.hale.gecikmeSn, () => bas(yay(hale, ZAMANLAMA.hale.tepe, ZAMANLAMA.hale.yay)));
    sonra(ZAMANLAMA.hale.inisSn, () => bas(zaman(hale, ZAMANLAMA.hale.taban, ZAMANLAMA.hale.inisSuresiSn, Easing.out(Easing.ease))));
    sonra(ZAMANLAMA.hero.gecikmeSn, () => {
      bas(yay(heroOlcek, 1, ZAMANLAMA.hero.yay));
      bas(yay(heroOpaklik, 1, ZAMANLAMA.hero.yay));
    });
    // Muhasebe töreni: kolonlar sırayla, her inişte tık.
    ZAMANLAMA.kolonlarSn.forEach((t, i) =>
      sonra(t, () => {
        bas(zaman(kolon[i], 1, ZAMANLAMA.kolonSn, Easing.out(Easing.ease)));
        fx.his('light');
      }),
    );
    sonra(ZAMANLAMA.sayac.gecikmeSn, () => {
      bas(yay(sayacOlcek, 1, ZAMANLAMA.sayac.yay));
      bas(yay(sayacOpaklik, 1, ZAMANLAMA.sayac.yay));
    });
    if (sonuc.drop) {
      sonra(ZAMANLAMA.drop.gecikmeSn, () => {
        setDropGorunur(true);
        bas(yay(dropY, 0, ZAMANLAMA.drop.yay));
        bas(yay(dropOpaklik, 1, ZAMANLAMA.drop.yay));
      });
    }
    // Settle: mühür + damga + (gerçek rekor) + ısı; MUGETSU zirvesi.
    sonra(ZAMANLAMA.muhur.gecikmeSn, () => {
      isiSayaci.kazancKaydet();
      setDamga({ yeniZirve: rekorGecti.current, isi: isiSayaci.bant });
      bas(zaman(muhur, 1, HAREKET_IOS.sure.reveal, Easing.out(Easing.ease)));
      bas(yay(damgaOlcek, 1, ZAMANLAMA.muhur.damgaYayi));
      bas(yay(damgaOpaklik, 1, ZAMANLAMA.muhur.damgaYayi));
      if (skorSon >= MUGETSU_ESIGI) {
        fx.his('success');
        flasla(kusanilan ?? r.brandCyan, kusanilan ? MUGETSU_FLAS.kusanilmis : MUGETSU_FLAS.notr);
        if (e.flashes) {
          surpurme.setValue(-1);
          bas(zaman(surpurme, 1, ZAMANLAMA.surpurme.sureSn, Easing.inOut(Easing.ease)));
          sonra(ZAMANLAMA.surpurme.sifirSn, () => surpurme.setValue(-1));
        }
        sars(TRAVMA.mugetsuPeak);
      }
    });
    return () => {
      acik.current = false;
      zamanlayicilar.forEach(clearTimeout);
    };
    // Bir sonuç = bir kart (`key`): tören mount'ta bir kez kurulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const kapaniyor = useRef(false);
  const kapat = () => {
    if (kapaniyor.current) return;
    kapaniyor.current = true;
    fx.his('light');
    // iOS `completeDismiss`: sonuç hemen sıfırlanır (kapı `dismissLinger` ile çıkış süresince açık kalır).
    useLFAStore.getState().clearOmegatsuResult();
    if (sonuc.drop) dropDustu(sonuc.drop);
    const k = kapi.current;
    const cik = (v: Animated.Value, to: number) =>
      durust(v, to, k, () => Animated.timing(v, { toValue: to, duration: sn(ZAMANLAMA.cikisSn), easing: Easing.out(Easing.ease), useNativeDriver: true }));
    [cik(kartOpaklik, 0), cik(kartOlcek, ZAMANLAMA.cikisOlcek), cik(karartma, 0), cik(hale, 0)].forEach(a => a?.start());
    setTimeout(bitti, sn(k.hareket ? ZAMANLAMA.cikisSn : 0));
  };

  const dropKademe = sonuc.drop ? kademeBilgisi(sonuc.drop.level).tier : null;
  const haleId = 'lfa-sonuc-hale';
  return (
    <View testID="lfa-sonuc" style={styles.kok}>
      {/* Karartma — dokunuş = kapat (Blade & Soul animation cancel); iOS `allowsHitTesting(showOmegatsuResult)`. */}
      <Pressable
        testID="lfa-sonuc-karartma"
        style={styles.kok}
        onPress={kapat}
        accessibilityRole="button"
        accessibilityLabel={oyunT('lfa.omegatsu.chamberOpen')}
      >
        <Animated.View style={[styles.kok, styles.karartma, { opacity: karartma }]} />
      </Pressable>
      <Animated.View pointerEvents="none" testID="lfa-sonuc-flas" style={[styles.kok, { backgroundColor: flasRengi, opacity: flas }]} />
      {/* MUGETSU imza darbesi — çapraz süpürme (iOS `mugetsuSweep`). */}
      <Animated.View
        pointerEvents="none"
        testID="lfa-sonuc-surpurme"
        style={[
          styles.surpurme,
          { width: width * 0.8, height: height * 2, backgroundColor: bandRengi, opacity: MUGETSU_FLAS.surpurmeOpaklik },
          { transform: [{ translateX: surpurme.interpolate({ inputRange: [-1, 1], outputRange: [-width * 1.5, width * 1.5] }) }, { rotate: '35deg' }] },
        ]}
      />
      <View pointerEvents="box-none" style={styles.orta}>
        {/* Tier halesi (iOS Circle 420 + blur 40 → radyal degrade). */}
        <Animated.View pointerEvents="none" testID={haleId} style={[styles.hale, { opacity: hale }]}>
          <Svg width={KART.haleCap} height={KART.haleCap}>
            <Defs>
              <RadialGradient id={haleId} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={tierRengi} stopOpacity={1} />
                <Stop offset="0.55" stopColor={tierRengi} stopOpacity={0.5} />
                <Stop offset="1" stopColor={tierRengi} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={KART.haleCap / 2} cy={KART.haleCap / 2} r={KART.haleCap / 2} fill={`url(#${haleId})`} />
          </Svg>
        </Animated.View>

        <Pressable testID="lfa-sonuc-kart" onPress={kapat} accessibilityRole="button" accessibilityLabel={oyunT('lfa.omegatsu.chamberOpen')}>
          <Animated.View
            style={[
              styles.kart,
              { backgroundColor: r.derinlik, borderColor: renkDizesi(tierRengi.slice(1, 7), cerceveSiddeti(sonuc.dropTier)), maxWidth: KART.genislik },
              // iOS iki gölge: kademe aksanı + X127 gölge rolü (`rdlGolge` → `golge`).
              {
                boxShadow: [
                  iosGolgesi(renkDizesi(tierRengi.slice(1, 7), KART_GOLGELERI.kademe.alfa), KART_GOLGELERI.kademe.yaricap, KART_GOLGELERI.kademe.y),
                  iosGolgesi(r.golge(KART_GOLGELERI.golge.alfa), KART_GOLGELERI.golge.yaricap, KART_GOLGELERI.golge.y),
                ],
              },
              { opacity: kartOpaklik, transform: [{ scale: kartOlcek }] },
            ]}
          >
            {/* Saç teli — tek imza çizgisi (iOS 2026-07-19 budaması). */}
            <View style={styles.sacTeliKap}>
              <View testID="lfa-sonuc-sacteli" style={[styles.sacTeli, { backgroundColor: tierRengi }]} />
            </View>

            {/* Kademe etiketi + başlık (+ sıralama). */}
            <View style={styles.baslikBlogu}>
              <View style={styles.kademeSatiri}>
                <View style={[styles.nokta, { backgroundColor: tierRengi }]} />
                <Text testID="lfa-sonuc-kademe" style={[styles.kademeEtiketi, { color: tierRengi }]}>{buyukHarf(sonuc.dropTier, 'kod')}</Text>
              </View>
              <Text testID="lfa-sonuc-baslik" style={[styles.baslik, { color: r.metin }]}>{oyunT('omegatsu.result.chainComplete')}</Text>
              {sonuc.ranked === false ? (
                <>
                  <SkYazi testID="lfa-sonuc-siralama" rol="mantra" renk={r.soluk} style={styles.ortaYazi}>{oyunT('lfa.run.notRanked')}</SkYazi>
                  {sebep ? (
                    <Text testID="lfa-sonuc-sebep" style={[styles.sebep, { color: renkDizesi(r.soluk.slice(1, 7), 0.7) }]}>{oyunT(`lfa.run.notRanked.${sebep}`)}</Text>
                  ) : null}
                </>
              ) : null}
            </View>

            {/* TRY AGAIN bandı (iOS Plan §58). */}
            <View style={styles.band}>
              <SkYazi rol="bolum" renk={r.brandCyan}>{oyunT('lfa.omegatsu.eyebrow')}</SkYazi>
              <Animated.Text
                testID="lfa-sonuc-hero"
                style={[styles.hero, { color: r.metin, textShadowColor: renkDizesi(r.brandCyan.slice(1, 7), 0.45) }, { opacity: heroOpaklik, transform: [{ scale: heroOlcek }] }]}
              >
                {oyunT('omegatsu.result.tryAgain')}
              </Animated.Text>
              <Animated.Text testID="lfa-sonuc-mesaj" style={[styles.mesaj, { color: renkDizesi(r.metin.slice(1, 7), 0.6), opacity: heroOpaklik }]}>
                {mesaj || 'Every attempt adds to the chain.'}
              </Animated.Text>
              {zincir > 0 ? (
                <Animated.View
                  testID="lfa-sonuc-zincir"
                  style={[
                    styles.kapsul,
                    { backgroundColor: renkDizesi(r.brandCyan.slice(1, 7), 0.12), borderColor: renkDizesi((kusanilan ?? r.brandCyan).slice(1, 7), 0.4) },
                    { opacity: sayacOpaklik, transform: [{ scale: sayacOlcek }] },
                  ]}
                >
                  <SkYazi rol="bolum" renk={r.brandCyan} tekSatir>{`⛓ ${oyunTf('lfa.chainNumber', zincir)}`}</SkYazi>
                </Animated.View>
              ) : null}
            </View>

            {/* DAY ONE — ilk streak == 1, cihazda bir kez (iOS Plan §29.2 · GEREK-0283). */}
            {ilkSeri ? (
              <Animated.View
                testID="lfa-sonuc-ilkseri"
                style={[
                  styles.kapsul,
                  styles.ilkSeri,
                  { backgroundColor: renkDizesi(r.brandAmber.slice(1, 7), 0.12), borderColor: renkDizesi(r.brandAmber.slice(1, 7), 0.4) },
                  { opacity: ilkSeriOpaklik, transform: [{ scale: ilkSeriOlcek }] },
                ]}
              >
                <Text style={[styles.alev, { color: r.brandAmber }]}>🔥</Text>
                <Text style={[styles.ilkSeriBaslik, { color: r.metin }]}>{SifirYasasi.dayOne}</Text>
                <Text style={[styles.ilkSeriAlt, { color: renkDizesi(r.metin.slice(1, 7), 0.6) }]}>{oyunT('streak.first.keepAlive')}</Text>
              </Animated.View>
            ) : null}

            {/* İstatistik satırı — kolonlar sırayla iner; SKOR ve APS sayar, STREAK gün sayısıdır (sabit). */}
            <View style={styles.istatistik}>
              <View style={styles.kolonlar}>
                <Animated.View testID="lfa-sonuc-kolon-skor" style={[styles.kolon, { opacity: kolon[0] }]}>
                  <Text style={[styles.etiket, { color: r.solukIkincil }]}>{oyunT('lfa.omegatsu.stat.score')}</Text>
                  {skor !== null ? (
                    <Sayim testID="lfa-sonuc-skor" hedef={skor} bicim={skorMetni} kapi={kapi.current} renk={adliRenk('colorTextDark', tema)} />
                  ) : (
                    <Text testID="lfa-sonuc-skor" style={[styles.deger, { color: adliRenk('colorTextDark', tema) }]}>{sonuc.displayScore}</Text>
                  )}
                </Animated.View>
                <Animated.View style={[styles.ayirici, { backgroundColor: renkDizesi(adliRenk('colorTextDark', tema).slice(1, 7), 0.06), opacity: kolon[1] }]} />
                <Animated.View testID="lfa-sonuc-kolon-aps" style={[styles.kolon, { opacity: kolon[1] }]}>
                  <Text style={[styles.etiket, { color: r.solukIkincil }]}>{oyunT('lfa.omegatsu.stat.peakAps')}</Text>
                  {aps !== null ? (
                    <Sayim testID="lfa-sonuc-aps" hedef={aps} bicim={apsMetni} kapi={kapi.current} renk={adliRenk('tierAncient', tema)} />
                  ) : (
                    <Text testID="lfa-sonuc-aps" style={[styles.deger, { color: adliRenk('tierAncient', tema) }]}>{sonuc.peakAPS}</Text>
                  )}
                </Animated.View>
                {sonuc.currentStreak != null && sonuc.currentStreak > 0 ? (
                  <>
                    <Animated.View style={[styles.ayirici, { backgroundColor: renkDizesi(adliRenk('colorTextDark', tema).slice(1, 7), 0.06), opacity: kolon[2] }]} />
                    <Animated.View testID="lfa-sonuc-kolon-streak" style={[styles.kolon, { opacity: kolon[2] }]}>
                      {/* iOS `label: "STREAK"` — düz dize, iki dilde EN. */}
                      <Text style={[styles.etiket, { color: r.solukIkincil }]}>STREAK</Text>
                      <Text testID="lfa-sonuc-streak" style={[styles.deger, { color: r.brandAmber }]}>{gunMetni(sonuc.currentStreak, d)}</Text>
                    </Animated.View>
                  </>
                ) : null}
              </View>
              {/* Settle mührü — sayım bitince doğan dinamik çizgi. */}
              <Animated.View testID="lfa-sonuc-muhur" style={[styles.muhur, { backgroundColor: tierRengi, opacity: muhur.interpolate({ inputRange: [0, 0.01, 1], outputRange: [0, 0.55, 0.55] }), transform: [{ scaleX: muhur }] }]} />
              {damga ? (
                <Animated.View style={[styles.damgaKap, { opacity: damgaOpaklik, transform: [{ scale: damgaOlcek }] }]}>
                  <SkYazi testID="lfa-sonuc-damga" rol="bolum" renk={bandRengi}>{band.metin}</SkYazi>
                  {damga.yeniZirve ? (
                    <View style={[styles.kapsul, styles.zirveKapsulu, { borderColor: renkDizesi(bandRengi.slice(1, 7), 0.55) }]}>
                      <Text testID="lfa-sonuc-zirve" numberOfLines={1} adjustsFontSizeToFit style={[styles.zirve, { color: bandRengi, textShadowColor: renkDizesi(bandRengi.slice(1, 7), 0.8) }]}>
                        {oyunT('lfa.omegatsu.newPeak')}
                      </Text>
                    </View>
                  ) : null}
                  {damga.isi ? (
                    <View style={[styles.kapsul, styles.isiKapsulu, { backgroundColor: renkDizesi(bandRengi.slice(1, 7), 0.14), borderColor: renkDizesi(bandRengi.slice(1, 7), 0.45) }]}>
                      <SkYazi testID="lfa-sonuc-isi" rol="satir" renk={bandRengi} tekSatir>{damga.isi}</SkYazi>
                    </View>
                  ) : null}
                </Animated.View>
              ) : null}
            </View>

            {/* Günlük streak bonusu — bilgi hapı (sanal $). */}
            {bonus !== null ? (
              <View testID="lfa-sonuc-bonus" style={[styles.kapsul, styles.bonus, { backgroundColor: renkDizesi(r.brandCyan.slice(1, 7), 0.12), borderColor: renkDizesi(r.brandCyan.slice(1, 7), 0.4) }]}>
                <Text style={[styles.bonusIkon, { color: r.brandCyan }]}>✦</Text>
                <Text style={[styles.bonusEtiket, { color: r.soluk }]}>{oyunT('omegatsu.result.dailyStreakBonus')}</Text>
                <Text testID="lfa-sonuc-bonus-deger" style={[styles.bonusDeger, { color: r.brandCyan }]}>{`+${p1xMetni(bonus, seciliParaDili())}`}</Text>
              </View>
            ) : null}

            {/* Drop satırı — törenin son kalemi (T+0,95), alttan iner. */}
            {dropGorunur && sonuc.drop && dropKademe ? (
              <Animated.View
                testID="lfa-sonuc-drop"
                style={[
                  styles.drop,
                  { borderColor: renkDizesi(adliRenk(AD_RENGI[dropKademe], tema).slice(1, 7), 0.18) },
                  { opacity: dropOpaklik, transform: [{ translateY: dropY }] },
                ]}
              >
                <View style={[styles.dropSerit, { backgroundColor: adliRenk(AD_RENGI[dropKademe], tema) }]} />
                <TierCercevesi tier={dropKademe}>
                  <EsyaIkonu imageUrl={sonuc.drop.imageUrl} boy={40} />
                </TierCercevesi>
                <View style={styles.dropMetin}>
                  <Text testID="lfa-sonuc-drop-ad" numberOfLines={1} style={[styles.dropAd, { color: r.metin }]}>{esyaAdi(sonuc.drop.itemName, sonuc.drop.level)}</Text>
                  <Text testID="lfa-sonuc-drop-kademe" style={[styles.dropKademe, { color: renkDizesi(adliRenk(AD_RENGI[dropKademe], tema).slice(1, 7), 0.85) }]}>{sonuc.drop.tierDisplay}</Text>
                </View>
              </Animated.View>
            ) : null}

            <SkYazi rol="satir" renk={r.solukIkincil} style={styles.altYazi}>{oyunT('omegatsu.result.lfaAgain')}</SkYazi>
            <Text testID="lfa-sonuc-oda" style={[styles.odaAcik, { color: r.soluk }]}>{oyunT('lfa.omegatsu.chamberOpen')}</Text>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
};

const MONO = 'monospace';
const styles = StyleSheet.create({
  kok: StyleSheet.absoluteFillObject,
  karartma: { backgroundColor: '#000000' },
  surpurme: { position: 'absolute', top: -200, left: 0 },
  orta: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingHorizontal: KART.yanPay },
  hale: { position: 'absolute' },
  kart: { width: '100%', borderRadius: KART.kose, borderWidth: KART.cizgi, alignItems: 'center', paddingBottom: 20, overflow: 'hidden' },
  sacTeliKap: { width: '100%', alignItems: 'center' },
  sacTeli: { height: KART.sacTeli, width: KART.sacTeliGenislik, maxWidth: '100%', opacity: 0.9 },
  baslikBlogu: { alignItems: 'center', gap: 6, paddingTop: 20 },
  kademeSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nokta: { width: KART.nokta, height: KART.nokta, borderRadius: KART.nokta / 2 },
  kademeEtiketi: { fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  baslik: { fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  ortaYazi: { textAlign: 'center', paddingTop: 4 },
  sebep: { fontSize: 8, fontWeight: '500', fontFamily: MONO, letterSpacing: 1, textAlign: 'center', paddingHorizontal: 24, paddingTop: 2 },
  band: { alignItems: 'center', gap: 8, paddingTop: 22 },
  hero: { fontSize: 24, fontWeight: '900', fontFamily: MONO, letterSpacing: 3, textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 } },
  mesaj: { fontSize: 11, fontWeight: '500', fontFamily: MONO, textAlign: 'center', lineHeight: 15, paddingHorizontal: 24 },
  kapsul: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 0.5 },
  ilkSeri: { marginTop: 20, paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  alev: { fontSize: 13 },
  ilkSeriBaslik: { fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  ilkSeriAlt: { fontSize: 10, fontWeight: '500' },
  istatistik: { alignItems: 'center', gap: 8, paddingTop: 20, paddingHorizontal: 16, width: '100%' },
  kolonlar: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  kolon: { flex: 1, alignItems: 'center', gap: 4 },
  etiket: { fontSize: 9, fontWeight: '700', letterSpacing: 1.5 },
  deger: { fontSize: 20, fontWeight: '900', fontFamily: MONO },
  ayirici: { width: 0.5, height: 28 },
  muhur: { width: KART.muhurGenislik, height: 1 },
  damgaKap: { alignItems: 'center', gap: 4 },
  zirveKapsulu: { borderWidth: 1, paddingVertical: 2, marginTop: 4 },
  zirve: { fontSize: 13, fontWeight: '900', fontFamily: MONO, letterSpacing: 3, textShadowRadius: 9, textShadowOffset: { width: 0, height: 0 } },
  isiKapsulu: { borderWidth: 0.8, paddingVertical: 2, marginTop: 2 },
  bonus: { marginTop: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 6 },
  bonusIkon: { fontSize: 10, fontWeight: '600' },
  bonusEtiket: { fontSize: 10, fontWeight: '500', letterSpacing: 0.5 },
  bonusDeger: { fontSize: 11, fontWeight: '700', fontFamily: MONO },
  drop: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', marginHorizontal: 16, marginTop: 20, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 0.5, backgroundColor: 'rgba(255,255,255,0.02)', overflow: 'hidden' },
  dropSerit: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 2 },
  dropMetin: { flex: 1, gap: 2 },
  dropAd: { fontSize: 13, fontWeight: '700' },
  dropKademe: { fontSize: 10, fontWeight: '600', fontFamily: MONO },
  altYazi: { paddingTop: 20 },
  odaAcik: { fontSize: 8, fontWeight: '500', fontFamily: MONO, letterSpacing: 1, paddingTop: 4 },
});
