/**
 * A-15 · NOTIFICATIONS — iOS `Components/Settings/NotificationsSettingsView`
 * (729 satır) + `MarketingConsentSheet` portu.
 *
 * Taşınan hükümler (iOS yorumlarıyla birebir):
 *   · İzin ÜÇ durumlu; okuma ile isteme ayrı; sistem diyaloğundan önce bizim
 *     cümlemiz (primer); reddedilmişse tek yol sistem Ayarları (`bildirimIzni.ts`).
 *   · Ana anahtar BACKEND tercihine bağlı (`pushEnabled`), sistem iznine değil.
 *   · Konular yalnız ana anahtar açıkken değişir (soluk + kilitli).
 *   · MARKETING bir TERCİH değil RIZA kapısı: açmak rıza kartını açar, kayıt
 *     sunucuya YAZILINCA anahtar açılır; kapatmak reddi anında işler. Anahtar
 *     `tercih && rıza.granted` okur.
 *   · Kullanıcı dokunuşu 1,2 sn sonra kaydedilir; "Saved" yalnız sunucu KABUL
 *     EDİNCE görünür (2 sn). Okuma ve yazma düşüşü SESSİZ değil (başlık +
 *     sunucu iletisi).
 *   · IOS-SIGNAL (iOS 97acf88a) — KONU KORUMASI + GERÇEKTEN TUTAN KİLİT, tek
 *     kapı `bildirimKonuKaydi.ts` (iOS `BildirimKonuKaydi`):
 *       – POST listesi = sunucunun listesi AYNEN ± yalnız oyuncunun
 *         değiştirdiği konular; SIGNAL, rızasız MARKETING, bilinmeyen konu
 *         sunucudaki gibi geri yazılır.
 *       – Kilit = veri: taban yalnız bu ekranın TAZE okumasından; taban yoksa
 *         ya da fark yoksa debounce kurulmaz, çıkışta yazma yok.
 *       – Okuma düşerse kilit kapanır, bekleyen kayıt iptal, dürüst hata
 *         satırı + "Retry"; kontroller doluncaya dek kapalı.
 *       – Yazma düşerse kilit kapanır ve sunucu gerçeği yeniden okunur.
 *
 * Bilerek farklı (DURUM'da gerekçeli):
 *   · iOS önbelleği (`notificationsPreferencesVM` paylaşılan tercih) RN'de yok:
 *     ekran yalnız kendi taze okumasını çizer (iOS'ta da önbellek kilidi açmaz).
 *   · GAME REMINDERS iOS'ta yerel bildirim zamanlayıcısıdır. Daily Return
 *     (Blok 121) gerçek anahtar: `gunlukDonus/hatirlatici.ts` (iOS
 *     `DailyReturnReminderScheduler` eşi, `react-native-notify-kit`). Android
 *     13+ izni YALNIZ oyuncu bu anahtarı AÇINCA istenir (ekran açılışı yalnız
 *     okur; KARAR 16). Android ≤ 12'de varsayılan KAPALI (KARAR 86). 22 sa streak
 *     hatırlatıcısı (Blok 123, iOS `LFAStreakReminderScheduler` eşi) da gerçek anahtar:
 *     aynı kapı, aynı izin yolu (`hatirlaticiIzni`), ayrı kayıt `lfaStreakRemindersEnabled`;
 *     açınca son zincirden KALAN süreyle kurar, kapatınca iki slotu söker.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { aT, ayarYereli, saatDilimi } from './dil';
import { AnahtarSatiri, AyarEkrani, AyarKarti, Ayrac, BolumBasligi, DurumSatiri, KayitTeyidi, UyariKarti, Yazi } from './bilesenler';
import { KonuIkonu } from './ikonlar';
import { izinDurumu, izinIste, sistemAyarlariniAc, type IzinDurumu } from './bildirimIzni';
import { pushCihaziniKaydet } from '../../../hook/usePushNotification';
import {
  hataMetni,
  rizaGeriAl,
  rizaOku,
  rizaVer,
  tercihleriOku,
  tercihleriYaz,
  type RizaDurumu,
} from './servis';
import { BildirimKonuKaydi, EKRAN_KONU_KODLARI, type BildirimEkranHali } from './bildirimKonuKaydi';
import {
  AYAR_VARSAYILAN,
  STREAK_AYAR_VARSAYILAN,
  hatirlaticiAyariOku,
  hatirlaticiAyariYaz,
  hatirlaticiIptal,
  streakAyariOku,
  streakAyariYaz,
  streakIptal,
  varsayilanAyar,
} from '../gunlukDonus/hatirlatici';
import { streakKalanSureyleKur } from '../../../components/LFA/streakHatirlatici';
import { useGunlukDonus } from '../../../store/gunlukDonusStore';

/**
 * Ekrandaki beş konu, iOS sırasıyla: başlık = iOS `topicRow(title: AppLocale.t(…))`
 * anahtarı, kod = iOS `ekranHali` sözlüğünün aynı anahtara bağlı konusu.
 * Kod sırası `EKRAN_KONU_KODLARI` ile aynı (test kilitli).
 */
export const EKRAN_KONULARI = [
  { kod: 'SYSTEM', baslik: 'settings.notif.topic.system' },
  { kod: 'MARKETPLACE', baslik: 'settings.notif.topic.marketplace' },
  { kod: 'TRADE', baslik: 'settings.notif.topic.trade' },
  { kod: 'MARKETING', baslik: 'settings.notif.topic.marketing' },
  { kod: 'SOCIAL', baslik: 'settings.notif.topic.social' },
] as const;

/** iOS `scheduleAutosave` `asyncAfter(.now() + 1.2)`. */
export const KAYIT_GECIKMESI_MS = 1200;
/** iOS "Saved" `asyncAfter(.now() + 2.0)`. */
export const TEYIT_MS = 2000;

/** `yukleme`: okuma düştü (kilit kapalı, "Retry" var) · `kayit`: yazma düştü (iOS toast'ının ekran içi karşılığı). */
type Hata = { tur: 'yukleme' | 'kayit'; baslik: string; metin: string };

export const BildirimAyarlari: React.FC = () => {
  const t = useTema();
  const [izin, setIzin] = useState<IzinDurumu>('sorulmadi');
  const [push, setPush] = useState(false);
  const [secili, setSecili] = useState<Set<string>>(new Set());
  const [riza, setRiza] = useState<RizaDurumu | null>(null);
  const [rizaYaziliyor, setRizaYaziliyor] = useState(false);
  const [rizaHatasi, setRizaHatasi] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<Hata | null>(null);
  const [primer, setPrimer] = useState(false);
  const [ayarUyarisi, setAyarUyarisi] = useState(false);
  const [rizaKarti, setRizaKarti] = useState(false);
  const [teyit, setTeyit] = useState(false);
  /** iOS `kayit.hidrasyonTamam` — çizim için ayna; GERÇEK kilit `kayit.current`. */
  const [kilitAcik, setKilitAcik] = useState(false);
  /** iOS `@AppStorage("dailyReturnRemindersEnabled")` — yerel kayıt, sunucu tercihi değil; ilk çizim KARAR 86 varsayılanı. */
  const [gunlukHatirlatma, setGunlukHatirlatma] = useState(() => varsayilanAyar(AYAR_VARSAYILAN));
  /** iOS `@AppStorage("lfaStreakRemindersEnabled")` — aynı kural (Blok 123). */
  const [streakHatirlatma, setStreakHatirlatma] = useState(() => varsayilanAyar(STREAK_AYAR_VARSAYILAN));

  /** IOS-SIGNAL — yazmanın TEK kapısı (taban yoksa ya da fark yoksa yazma yok). */
  const kayit = useRef(new BildirimKonuKaydi());
  /** Ekranın ŞU ANKİ hâli (zamanlayıcı ve çıkış kaydı bayat kapanış okumasın). */
  const son = useRef({ push: false, secili: new Set<string>() });
  const zamanlayici = useRef<ReturnType<typeof setTimeout> | null>(null);
  const teyitZamani = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canli = useRef(true);

  /** iOS `ekranHali` — `kayit`a sorulan tek girdi. */
  const ekranHaliSimdi = useCallback(
    (): BildirimEkranHali => ({
      push: son.current.push,
      konular: Object.fromEntries(EKRAN_KONU_KODLARI.map(k => [k, son.current.secili.has(k)])),
    }),
    [],
  );

  /** iOS `ekranaCiz` — YALNIZ çizer; kilidi açan/kapatan `kayit`tır. */
  const ekranaCiz = useCallback((hal: BildirimEkranHali) => {
    const aktif = new Set<string>(EKRAN_KONU_KODLARI.filter(k => hal.konular[k]));
    son.current = { push: hal.push, secili: aktif };
    setPush(hal.push);
    setSecili(aktif);
  }, []);

  const bekleyeniIptal = useCallback(() => {
    if (zamanlayici.current) clearTimeout(zamanlayici.current);
    zamanlayici.current = null;
  }, []);

  /**
   * iOS `refreshBackendData` — kilidin TEK açılış yolu bu ekranın taze okuması.
   * `hataSil`: yazma düşüşünden sonraki yeniden okumada yazma hatası EKRANDA KALIR.
   */
  const sunucudanYukle = useCallback(async (hataSil: boolean = true) => {
    try {
      const v = await tercihleriOku();
      if (!canli.current) return;
      const hal = kayit.current.sunucuOkundu(v.pushEnabled, v.allowedTopics);
      // Ekran sunucuya eşitlendi: bekleyen fark kalmadı (iOS onChange → kayitGovdesi nil).
      bekleyeniIptal();
      ekranaCiz(hal);
      setKilitAcik(true);
      if (hataSil) setHata(null);
    } catch (e) {
      if (!canli.current) return;
      // Okuma düştü → kilit kapanır, bekleyen kayıt iptal: ekran sunucunun ne
      // dediğini bilmiyor, hiçbir şey yazmaz. SESSİZ DEĞİL: satır + "Retry".
      kayit.current.kilitle();
      bekleyeniIptal();
      setKilitAcik(false);
      his('hata'); // iOS: playEnhanced(ActionSound.error) + HapticManager.fire(.error)
      setHata({ tur: 'yukleme', baslik: aT('notif.prefs.loadFailTitle'), metin: hataMetni(e) });
    } finally {
      if (canli.current) setYukleniyor(false);
    }
  }, [bekleyeniIptal, ekranaCiz]);

  const izniTazele = useCallback(async () => {
    try {
      const d = await izinDurumu();
      if (canli.current) setIzin(d);
    } catch {
      // okunamadı: muhafazakâr dal (`sorulmadi` → primer; istek yine sistemin)
    }
  }, []);

  /**
   * iOS `saveSettingsToBackend` — gövde ekrandaki beş anahtardan KURULMAZ:
   * `kayit.kayitGovdesi` (sunucu listesi AYNEN ± oyuncunun farkı). null = yazma YOK.
   */
  const kaydet = useCallback(async (teyitGoster: boolean) => {
    const govde = kayit.current.kayitGovdesi(ekranHaliSimdi());
    if (!govde) return;
    kayit.current.gonderildi(govde);
    const tz = saatDilimi();
    try {
      await tercihleriYaz({
        pushEnabled: govde.pushEnabled,
        locale: ayarYereli(),
        ...(tz ? { timezone: tz } : {}),
        allowedTopics: govde.allowedTopics,
      });
      // "Saved" yalnız sunucu KABUL EDİNCE.
      if (teyitGoster && canli.current) {
        setTeyit(true);
        if (teyitZamani.current) clearTimeout(teyitZamani.current);
        teyitZamani.current = setTimeout(() => canli.current && setTeyit(false), TEYIT_MS);
      }
    } catch (e) {
      if (!canli.current) return;
      // ARAYÜZ YALAN SÖYLEMEZ: kilit kapanır, sunucu gerçeği yeniden okunur
      // (okuma da düşerse hata satırı + "Retry").
      kayit.current.kilitle();
      bekleyeniIptal();
      setKilitAcik(false);
      his('hata'); // iOS: playEnhanced(ActionSound.error) + HapticManager.fire(.error)
      setHata({ tur: 'kayit', baslik: aT('notif.prefs.saveFailTitle'), metin: hataMetni(e) });
      sunucudanYukle(false);
    }
  }, [ekranHaliSimdi, bekleyeniIptal, sunucudanYukle]);

  /**
   * iOS `scheduleAutosave` — her dokunuşta bekleyen iptal; kilit kapalıysa ya
   * da ekran sunucuyla aynıysa (aç-kapa) zamanlayıcı KURULMAZ; yoksa 1,2 sn.
   */
  const kayitPlanla = useCallback(() => {
    bekleyeniIptal();
    if (!kayit.current.kayitGovdesi(ekranHaliSimdi())) return;
    zamanlayici.current = setTimeout(() => {
      zamanlayici.current = null;
      kaydet(true);
    }, KAYIT_GECIKMESI_MS);
  }, [bekleyeniIptal, ekranHaliSimdi, kaydet]);

  /** iOS `loadFailRow` "Retry" → `refreshBackendData()`. */
  const tekrarDene = useCallback(() => {
    his('secim');
    sunucudanYukle();
  }, [sunucudanYukle]);

  const pushAyarla = useCallback((v: boolean) => {
    son.current.push = v;
    setPush(v);
  }, []);

  const konuAyarla = useCallback((kod: string, v: boolean) => {
    const s = new Set(son.current.secili);
    if (v) s.add(kod);
    else s.delete(kod);
    son.current.secili = s;
    setSecili(s);
  }, []);

  useEffect(() => {
    canli.current = true;
    rizaOku().then(r => canli.current && setRiza(r)).catch(e => canli.current && setRizaHatasi(hataMetni(e)));
    izniTazele();
    sunucudanYukle();
    hatirlaticiAyariOku().then(v => canli.current && setGunlukHatirlatma(v));
    streakAyariOku().then(v => canli.current && setStreakHatirlatma(v));
    // Uygulamaya dönüş: YALNIZ okuma (Ayarlar'dan izin verip dönen oyuncu gerçek durumu bulur).
    const abone = AppState.addEventListener('change', d => {
      if (d === 'active') {
        izniTazele();
        sunucudanYukle();
      }
    });
    return () => {
      abone.remove();
      if (teyitZamani.current) clearTimeout(teyitZamani.current);
      // iOS `onDisappear`: bekleyen iptal + KAPILI kayıt — yalnız kilit açıksa
      // ve oyuncu bir şey DEĞİŞTİRDİYSE (`kayitGovdesi`). Okuma düştüyse ya da
      // gelmediyse ekrandan çıkmak hiçbir şey yazmaz.
      bekleyeniIptal();
      kaydet(false);
      canli.current = false;
    };
  }, [izniTazele, sunucudanYukle, kaydet, bekleyeniIptal]);

  /** Ana anahtar — İZNİN TEK KAPISI (üç durum, üç yol). */
  const anaAnahtar = (v: boolean) => {
    if (!v) {
      pushAyarla(false);
      kayitPlanla();
      return;
    }
    if (izin === 'izinli') {
      pushAyarla(true);
      his('success'); // iOS: yalnız izin VAR + ON geçişinde playEnhanced(.success, haptic: .successPop)
      kayitPlanla();
    } else if (izin === 'reddedildi') {
      pushAyarla(false);
      setAyarUyarisi(true);
    } else {
      // Hiç sorulmamış → önce ne göndereceğimizi söyle; anahtar sonuç belli olana kadar kapalı.
      pushAyarla(false);
      setPrimer(true);
    }
  };

  const primerOnay = async () => {
    setPrimer(false);
    const d = await izinIste().catch(() => 'sorulmadi' as IzinDurumu);
    if (!canli.current) return;
    setIzin(d);
    if (d === 'izinli') {
      // iOS `askForPermission` → granted → `registerCurrentDevice`: izin geldiği
      // an cihaz Server'a kaydedilir (yoksa token bir sonraki açılışa kadar yok).
      pushCihaziniKaydet();
      pushAyarla(true);
      his('success'); // iOS askForPermission granted: playEnhanced(.success, haptic: .successPop)
      kayitPlanla();
    } else if (d === 'reddedildi') {
      // Android "bir daha sorma"yı seçtiyse diyalog hiç açılmaz: tek yol Ayarlar.
      setAyarUyarisi(true);
    }
    // Reddedildiyse hiçbir şey iddia edilmez: anahtar kapalı kalır.
  };

  /**
   * İki hatırlatıcı anahtarının TEK izin yolu. Android 13+ izni yalnız BURADA, oyuncunun
   * açma dokunuşuyla istenir; reddedildiyse tek yol sistem Ayarları (ana anahtarla aynı
   * kart). Açılışta istek yok. Ekran kapandıysa sonuç yok sayılır.
   */
  const hatirlaticiIzni = async (): Promise<IzinDurumu | undefined> => {
    let d = await izinDurumu().catch(() => 'sorulmadi' as IzinDurumu);
    if (d === 'sorulmadi') d = await izinIste().catch(() => 'sorulmadi' as IzinDurumu);
    if (!canli.current) return undefined;
    setIzin(d);
    if (d === 'reddedildi') setAyarUyarisi(true);
    return d;
  };

  /** Daily Return hatırlatıcı (iOS toggle: açınca `rescheduleReturnReminderFromCurrentState`, kapatınca `cancel`). */
  const gunlukHatirlatmaDegisti = async (v: boolean) => {
    setGunlukHatirlatma(v);
    await hatirlaticiAyariYaz(v);
    if (!v) {
      hatirlaticiIptal();
      return;
    }
    if ((await hatirlaticiIzni()) === 'izinli') useGunlukDonus.getState().hatirlaticiYenidenPlanla();
  };

  /**
   * 22 sa streak hatırlatıcı (iOS toggle: açınca son zincirden KALAN süreyle `schedule`,
   * kapatınca `cancel`) — Blok 123; izin yolu Daily Return'le aynı.
   */
  const streakHatirlatmaDegisti = async (v: boolean) => {
    setStreakHatirlatma(v);
    await streakAyariYaz(v);
    if (!v) {
      streakIptal();
      return;
    }
    if ((await hatirlaticiIzni()) === 'izinli') streakKalanSureyleKur();
  };

  const pazarlamaAcik = secili.has('MARKETING') && riza?.granted === true;
  const pazarlama = (v: boolean) => {
    if (v) {
      setRizaHatasi(null);
      setRizaKarti(true); // onay ALINMADAN açılmaz
      return;
    }
    // RET her koşulda: kapatmak anında işlenir.
    rizaGeriAl().then(r => canli.current && setRiza(r)).catch(e => canli.current && setRizaHatasi(hataMetni(e)));
    konuAyarla('MARKETING', false);
    kayitPlanla();
  };

  const rizaOnay = async () => {
    if (rizaYaziliyor) return;
    setRizaYaziliyor(true);
    setRizaHatasi(null);
    try {
      // Önce KAYIT, sonra tercih (ters sıra "açık ama kapalı" yalanını geri getirirdi).
      const r = await rizaVer();
      if (!canli.current) return;
      setRiza(r);
      if (r.granted) {
        konuAyarla('MARKETING', true);
        kayitPlanla();
        setRizaKarti(false);
      }
    } catch (e) {
      if (canli.current) setRizaHatasi(hataMetni(e));
    } finally {
      if (canli.current) setRizaYaziliyor(false);
    }
  };

  return (
    <AyarEkrani
      baslik={aT('page.notifications')}
      testID="ayar-bildirim"
      alt={<KayitTeyidi gorunur={teyit} metin={aT('settings.notif.saved')} />}
      ust={
        <>
          <UyariKarti
            gorunur={primer}
            testID="ayar-bildirim-primer"
            baslik={aT('notifications.primer.title')}
            govde={aT('notifications.primer.body')}
            kapat={() => setPrimer(false)}
            dugmeler={[
              { etiket: aT('common.notNow'), testID: 'ayar-bildirim-primer-simdi-degil', basildi: () => setPrimer(false) },
              // iOS: "şimdi değil" his:[YOK] · CTA playEnhanced(.action, haptic: .medium)
              { etiket: aT('notifications.primer.cta'), birincil: true, his: 'medium', testID: 'ayar-bildirim-primer-sor', basildi: primerOnay },
            ]}
          />
          <UyariKarti
            gorunur={ayarUyarisi}
            testID="ayar-bildirim-kapali"
            baslik={aT('notifications.disabled.title')}
            govde={aT('notifications.disabled.body')}
            kapat={() => setAyarUyarisi(false)}
            dugmeler={[
              { etiket: aT('common.cancel'), testID: 'ayar-bildirim-kapali-vazgec', basildi: () => setAyarUyarisi(false) },
              {
                etiket: aT('common.settings'),
                birincil: true,
                testID: 'ayar-bildirim-kapali-ayarlar',
                basildi: () => {
                  setAyarUyarisi(false);
                  sistemAyarlariniAc();
                },
              },
            ]}
          />
          <RizaKarti
            gorunur={rizaKarti}
            yaziliyor={rizaYaziliyor}
            hata={rizaHatasi}
            kapat={() => setRizaKarti(false)}
            onayla={rizaOnay}
          />
        </>
      }
    >
      {hata ? (
        <View testID="ayar-bildirim-hata" style={stil.hata}>
          <Yazi rol="kartBasligi" renk="zarar">{hata.baslik}</Yazi>
          <DurumSatiri testID="ayar-bildirim-hata-metni" metin={hata.metin} hata />
          {/* iOS `loadFailRow`: okuma düştüyse ve kilit kapalıysa "Retry" (taze okuma). */}
          {hata.tur === 'yukleme' && !kilitAcik ? (
            <Pressable
              testID="ayar-bildirim-tekrar"
              accessibilityRole="button"
              onPress={tekrarDene}
              style={[stil.tekrar, { borderColor: t.renk.cizgi, borderRadius: t.olcu.dugmeKosesi }]}
            >
              <Yazi rol="dugme" tekSatir>{aT('common.retry')}</Yazi>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={yukleniyor ? stil.yukleniyor : null}>
        <BolumBasligi baslik={aT('General')} />
        {/* iOS master kartı `.opacity(hidrasyonTamam ? 1 : 0.5)` */}
        <View style={kilitAcik ? null : stil.soluk}>
          <AyarKarti>
            <AnahtarSatiri
              testID="ayar-bildirim-push"
              hisAcik={null}
              baslik={aT('settings.notif.push')}
              alt={aT('settings.notif.pushHint')}
              acik={push}
              degisti={anaAnahtar}
              // Taze okuma yokken anahtar KİLİTLİ: dokunuş kaydedilemez, oynayan anahtar yalan olurdu.
              kilitli={!kilitAcik}
            />
          </AyarKarti>
        </View>

        <BolumBasligi baslik={aT('settings.notif.gameReminders')} />
        <AyarKarti testID="ayar-bildirim-hatirlatmalar">
          <AnahtarSatiri
            testID="ayar-bildirim-streak"
            hisAcik={null}
            baslik={aT('settings.notif.streakReminder')}
            alt={aT('settings.notif.streakReminderHint')}
            acik={streakHatirlatma}
            degisti={streakHatirlatmaDegisti}
          />
          <Ayrac />
          <AnahtarSatiri
            testID="ayar-bildirim-gunluk"
            hisAcik={null}
            baslik={aT('settings.notif.dailyReturn')}
            alt={aT('settings.notif.dailyReturn.sub')}
            acik={gunlukHatirlatma}
            degisti={gunlukHatirlatmaDegisti}
          />
        </AyarKarti>

        <BolumBasligi baslik={aT('settings.notif.topics')} />
        <View testID="ayar-bildirim-konular" style={[t.rol.kart, stil.konular, push && kilitAcik ? null : stil.soluk]}>
          {EKRAN_KONULARI.map((k, i) => {
            const acik = k.kod === 'MARKETING' ? pazarlamaAcik : secili.has(k.kod);
            return (
              <React.Fragment key={k.kod}>
                {i > 0 ? <Ayrac /> : null}
                <AnahtarSatiri
                  testID={`ayar-bildirim-konu-${k.kod}`}
                  hisAcik={null}
                  baslik={aT(k.baslik)}
                  acik={acik}
                  kilitli={!push || !kilitAcik}
                  sol={<KonuIkonu konu={k.kod} renk={t.renk.vurgu} acik={acik} />}
                  degisti={v => {
                    if (k.kod === 'MARKETING') {
                      pazarlama(v);
                      return;
                    }
                    konuAyarla(k.kod, v);
                    kayitPlanla();
                  }}
                />
              </React.Fragment>
            );
          })}
        </View>
      </View>
    </AyarEkrani>
  );
};

/** iOS `MarketingConsentSheet` — ÖNCEDEN İŞARETLİ HİÇBİR ŞEY YOK; kapatmak rıza değildir. */
const RizaKarti: React.FC<{
  gorunur: boolean;
  yaziliyor: boolean;
  hata: string | null;
  kapat: () => void;
  onayla: () => void;
}> = ({ gorunur, yaziliyor, hata, kapat, onayla }) => {
  const t = useTema();
  return (
    <Modal visible={gorunur} animationType="slide" onRequestClose={kapat} transparent>
      <View style={[stil.sayfaPerde, { backgroundColor: t.renk.ortu(0.55) }]}>
        <View testID="ayar-riza-karti" style={[stil.sayfa, { backgroundColor: t.renk.zemin, borderColor: t.renk.cizgi }]}>
          <View style={stil.sayfaBaslik}>
            <Yazi rol="bolum" style={stil.esnek}>{aT('consent.marketing.title')}</Yazi>
            <Pressable testID="ayar-riza-kapat" accessibilityRole="button" accessibilityLabel={aT('common.cancel')} hitSlop={8} onPress={kapat}>
              <Yazi rol="kartBasligi" renk="solukIkincil">✕</Yazi>
            </Pressable>
          </View>
          <Yazi rol="satirMetni">{aT('consent.marketing.body')}</Yazi>
          <Yazi rol="satirMetni" renk="soluk">{aT('consent.marketing.withdraw')}</Yazi>
          {hata ? <DurumSatiri testID="ayar-riza-hata" metin={hata} hata /> : null}
          <Pressable
            testID="ayar-riza-onayla"
            accessibilityRole="button"
            disabled={yaziliyor}
            onPress={() => {
              his(); // iOS MarketingConsentSheet: hapticFeedback()
              onayla();
            }}
            style={[stil.rizaDugme, { backgroundColor: t.renk.vurgu, borderRadius: t.olcu.dugmeKosesi }]}
          >
            {/* Çark yok — buton konuşur: yazılırken "KAYDEDİLİYOR". */}
            <Yazi rol="dugme" renk="vurguUstu" tekSatir>
              {aT(yaziliyor ? 'consent.marketing.saving' : 'consent.marketing.accept')}
            </Yazi>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const stil = StyleSheet.create({
  hata: { gap: 4, paddingVertical: 8 },
  yukleniyor: { opacity: 0.3 },
  soluk: { opacity: 0.5 },
  konular: { gap: 12 },
  esnek: { flex: 1 },
  sayfaPerde: { flex: 1, justifyContent: 'flex-end' },
  sayfa: { padding: 20, gap: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16, borderWidth: 1 },
  sayfaBaslik: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rizaDugme: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  tekrar: { alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
