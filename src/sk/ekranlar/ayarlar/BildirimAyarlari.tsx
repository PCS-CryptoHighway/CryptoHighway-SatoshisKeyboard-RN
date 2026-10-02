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
 *   · Kullanıcı dokunuşu 1,2 sn sonra kaydedilir ve "Saved" görünür; okuma ve
 *     yazma düşüşü SESSİZ değil (başlık + sunucu iletisi); yazma düşerse sunucu
 *     gerçeği yeniden yüklenir — arayüz sunucuda olmayan durumu iddia etmez.
 *
 * Bilerek farklı (DURUM'da gerekçeli):
 *   · "Saved" kayıt BAŞARILI olunca görünür (iOS isteği atarken gösteriyor).
 *   · Çıkışta yedek kayıt yalnız tercihler YÜKLENDİYSE ve değiştiyse (iOS
 *     okuma düşmüşken çıkışta varsayılan kapalıları yazabiliyor).
 *   · Ekranda olmayan konu (SIGNAL) sunucudan geldiği gibi KORUNUR (iOS düşürüyor;
 *     Server kampanya süzgeci `allowedTopics has SIGNAL` arıyor).
 *   · GAME REMINDERS (22 sa streak · Daily Return) iOS'ta yerel bildirim
 *     zamanlayıcısıdır; RN'de yerel zamanlayıcı kütüphanesi YOK (ölçüldü:
 *     package.json) → satırlar yerinde, anahtar kilitli, durum NOT AVAILABLE.
 *     `/daily-return/*` bu yüzden Android'de bu ekrandan çağrılmaz.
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
  type Tercih,
} from './servis';

/** Ekrandaki beş konu, iOS sırasıyla (başlık = iOS `topicRow(title: AppLocale.t(…))` anahtarı). */
export const EKRAN_KONULARI = [
  { kod: 'SYSTEM', baslik: 'settings.notif.topic.system' },
  { kod: 'MARKETPLACE', baslik: 'settings.notif.topic.marketplace' },
  { kod: 'TRADE', baslik: 'settings.notif.topic.trade' },
  { kod: 'MARKETING', baslik: 'settings.notif.topic.marketing' },
  { kod: 'SOCIAL', baslik: 'settings.notif.topic.social' },
] as const;
const EKRAN_KODLARI: readonly string[] = EKRAN_KONULARI.map(k => k.kod);

/** Kaydedilecek konu listesi: ekrandaki seçim + ekranda OLMAYAN sunucu konuları (SIGNAL). */
export const kaydedilecekKonular = (secili: ReadonlySet<string>, sunucudan: readonly string[]): string[] => {
  const ekran = EKRAN_KONULARI.map(k => k.kod).filter(k => secili.has(k));
  const korunan = sunucudan.map(k => k.toUpperCase()).filter(k => !EKRAN_KODLARI.includes(k));
  return [...ekran, ...Array.from(new Set(korunan))];
};

const KAYIT_GECIKMESI_MS = 1200;
const TEYIT_MS = 2000;

type Hata = { baslik: string; metin: string };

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

  /** Kaydın okuduğu son hâl (zamanlayıcı ve çıkış kaydı bayat kapanış okumasın). */
  const son = useRef({ push: false, secili: new Set<string>(), sunucu: [] as string[] });
  const yuklendi = useRef(false);
  const kirli = useRef(false);
  const zamanlayici = useRef<ReturnType<typeof setTimeout> | null>(null);
  const teyitZamani = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canli = useRef(true);

  const doldur = useCallback((v: Tercih) => {
    const aktif = new Set(v.allowedTopics.map(k => k.toUpperCase()));
    son.current = { push: v.pushEnabled, secili: aktif, sunucu: v.allowedTopics };
    setPush(v.pushEnabled);
    setSecili(aktif);
    yuklendi.current = true;
  }, []);

  /** `hataSil`: yazma düşüşünden sonraki yeniden yüklemede yazma hatası EKRANDA KALIR. */
  const sunucudanYukle = useCallback(async (hataSil: boolean = true) => {
    try {
      const v = await tercihleriOku();
      if (!canli.current) return;
      doldur(v);
      if (hataSil) setHata(null);
    } catch (e) {
      if (!canli.current) return;
      // OKUMA DÜŞÜŞÜ SESSİZ DEĞİL: anahtarlar oyuncunun ayarı değil, bir TAHMİN olurdu.
      his('medium');
      setHata({ baslik: aT('notif.prefs.loadFailTitle'), metin: hataMetni(e) });
    } finally {
      if (canli.current) setYukleniyor(false);
    }
  }, [doldur]);

  const izniTazele = useCallback(async () => {
    try {
      const d = await izinDurumu();
      if (canli.current) setIzin(d);
    } catch {
      // okunamadı: muhafazakâr dal (`sorulmadi` → primer; istek yine sistemin)
    }
  }, []);

  const kaydet = useCallback(async (teyitGoster: boolean) => {
    if (!yuklendi.current) return;
    const { push: p, secili: s, sunucu } = son.current;
    kirli.current = false;
    const tz = saatDilimi();
    try {
      const v = await tercihleriYaz({
        pushEnabled: p,
        locale: ayarYereli(),
        ...(tz ? { timezone: tz } : {}),
        allowedTopics: kaydedilecekKonular(s, sunucu),
      });
      if (v?.allowedTopics) son.current.sunucu = v.allowedTopics;
      if (teyitGoster && canli.current) {
        setTeyit(true);
        if (teyitZamani.current) clearTimeout(teyitZamani.current);
        teyitZamani.current = setTimeout(() => canli.current && setTeyit(false), TEYIT_MS);
      }
    } catch (e) {
      if (!canli.current) return;
      // ARAYÜZ YALAN SÖYLEMEZ: sunucu gerçeği yeniden yüklenir.
      his('medium');
      setHata({ baslik: aT('notif.prefs.saveFailTitle'), metin: hataMetni(e) });
      sunucudanYukle(false);
    }
  }, [sunucudanYukle]);

  /** Kullanıcı dokunuşu → 1,2 sn sonra teyitli kayıt (iOS W8). */
  const kayitPlanla = useCallback(() => {
    if (!yuklendi.current) return;
    kirli.current = true;
    if (zamanlayici.current) clearTimeout(zamanlayici.current);
    zamanlayici.current = setTimeout(() => {
      zamanlayici.current = null;
      kaydet(true);
    }, KAYIT_GECIKMESI_MS);
  }, [kaydet]);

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
    // Uygulamaya dönüş: YALNIZ okuma (Ayarlar'dan izin verip dönen oyuncu gerçek durumu bulur).
    const abone = AppState.addEventListener('change', d => {
      if (d === 'active') {
        izniTazele();
        sunucudanYukle();
      }
    });
    return () => {
      abone.remove();
      if (zamanlayici.current) clearTimeout(zamanlayici.current);
      if (teyitZamani.current) clearTimeout(teyitZamani.current);
      // Çıkış yedeği (iOS `onDisappear`): yalnız yüklenmiş ve değişmiş tercih.
      if (yuklendi.current && kirli.current) kaydet(false);
      canli.current = false;
    };
  }, [izniTazele, sunucudanYukle, kaydet]);

  /** Ana anahtar — İZNİN TEK KAPISI (üç durum, üç yol). */
  const anaAnahtar = (v: boolean) => {
    if (!v) {
      pushAyarla(false);
      kayitPlanla();
      return;
    }
    if (izin === 'izinli') {
      pushAyarla(true);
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
      kayitPlanla();
    } else if (d === 'reddedildi') {
      // Android "bir daha sorma"yı seçtiyse diyalog hiç açılmaz: tek yol Ayarlar.
      setAyarUyarisi(true);
    }
    // Reddedildiyse hiçbir şey iddia edilmez: anahtar kapalı kalır.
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

  const eksik = aT('sk.caravan.official.eksik');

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
              { etiket: aT('notifications.primer.cta'), birincil: true, testID: 'ayar-bildirim-primer-sor', basildi: primerOnay },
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
        </View>
      ) : null}

      <View style={yukleniyor ? stil.yukleniyor : null}>
        <BolumBasligi baslik={aT('General')} />
        <AyarKarti>
          <AnahtarSatiri
            testID="ayar-bildirim-push"
            baslik={aT('settings.notif.push')}
            alt={aT('settings.notif.pushHint')}
            acik={push}
            degisti={anaAnahtar}
            // Tercih okunamadıysa anahtar KİLİTLİ: dokunuş kaydedilemez, oynayan anahtar yalan olurdu.
            kilitli={!yuklendi.current}
          />
        </AyarKarti>

        <BolumBasligi baslik={aT('settings.notif.gameReminders')} />
        <AyarKarti testID="ayar-bildirim-hatirlatmalar">
          <AnahtarSatiri
            testID="ayar-bildirim-streak"
            baslik={aT('settings.notif.streakReminder')}
            alt={aT('settings.notif.streakReminderHint')}
            acik={false}
            degisti={() => undefined}
            kilitli
            durum={eksik}
          />
          <Ayrac />
          <AnahtarSatiri
            testID="ayar-bildirim-gunluk"
            baslik={aT('settings.notif.dailyReturn')}
            alt={aT('settings.notif.dailyReturn.sub')}
            acik={false}
            degisti={() => undefined}
            kilitli
            durum={eksik}
          />
        </AyarKarti>

        <BolumBasligi baslik={aT('settings.notif.topics')} />
        <View testID="ayar-bildirim-konular" style={[t.rol.kart, stil.konular, push ? null : stil.soluk]}>
          {EKRAN_KONULARI.map((k, i) => {
            const acik = k.kod === 'MARKETING' ? pazarlamaAcik : secili.has(k.kod);
            return (
              <React.Fragment key={k.kod}>
                {i > 0 ? <Ayrac /> : null}
                <AnahtarSatiri
                  testID={`ayar-bildirim-konu-${k.kod}`}
                  baslik={aT(k.baslik)}
                  acik={acik}
                  kilitli={!push}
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
      <View style={stil.sayfaPerde}>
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
              his('medium');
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
  sayfaPerde: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  sayfa: { padding: 20, gap: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16, borderWidth: 1 },
  sayfaBaslik: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rizaDugme: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
