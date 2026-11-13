/**
 * TRAIN · ders oynatıcısı (Blok 519) — iOS `SKDersOynatici` (TI-2).
 *
 * Ders kartının START'ından itilir. Kabuk dört parça çizer, kalıbı bilmez:
 *  1. Ders kartı — başlık · ⓘ `train.ders.<id>` · tür · vaat · süre · "nasıl çalışır".
 *  2. Durum şeridi — tur sayacı · durum · geri sayım · tek satır.
 *  3. Karar yuvası `KalipGorunumu` — kalıp görünümü.
 *  4. Karne (brüt → ücret → net) + defter.
 *
 * AKIŞ (sunucu kararlıdır): sefer açılışı oyuncunun dokunuşudur (START →
 * `POST /dersler/:id/sefer`, idempotent; süren sefer varsa aynısı döner). Tur
 * açılışı `Idempotency-Key` taşır: ağda düşen deneme AYNI anahtarla yeniden
 * gider; sunucu cevap verdiyse anahtar düşer. WS yok: tazeleme = odak +
 * öne geliş + sıradaki tur anı (1–30 sn) + süren turda 15 sn; hata durdurur.
 *
 * SES (yeni dosya yok, terminal kataloğu): karar `action` · tur açıldı
 * `tradeOpen` · KAPANDI net ≥ 0 `win` / < 0 `loss` · VOID/kaçırma `dismiss`
 * (oyuncu hatası değil, KARAR 9b) · 400 `error` (yalnız o).
 */
import React from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useFocusEffect, useIsFocused, useRoute } from '@react-navigation/native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../ekran/SkYuzey';
import { SkYazi } from '../../kabuk/SkYazi';
import { rdl } from '../../kabuk/tema';
import { fx } from '../../fx/fx';
import { t } from './dil';
import { dersBilgiKimligi, dersOynanirMi, guncelleSozu, sureMetni, turAdi } from './bicim';
import {
  dersOku, durumMetni, hataMetni, kararReddiMi, kararVer as kararGonder, kokDurumu, onizlemeOku, seferAc as seferAcIstegi,
  seferOku, turAc as turAcIstegi, yeniAnahtar, type KokDurumu, type OnizlemeSorgusu, type TrainHatasi,
} from './servis';
import { trainKalipMi, turBittiMi, type DersDetay, type HamNesne, type Sefer, type Tur } from './tipler';
import { gorunurOku as akisGorunurOku } from './tipler/akis';
import { idemKapsami as p18IdemKapsami, kartSessizMi as p18KartSessizMi, ritim as p18Ritim } from './kalip/akis/sunum';
import { TrainDefter, TrainItilenEkran, TrainKarne, TrainSanalSatiri, TrainTurDurumu } from './bilesen';
import { okunanVar as p17OkunanVar } from './kalip/kabulRet/sunum';
import { defterGosterilirMi, dersSureleri } from './defter/sunum';
import { okumaVar } from './kalip/rejim/sunum';
import { tahminVar as ikiliTahminVar, turBoyu as ikiliTurBoyu } from './kalip/ikili/sunum';
import { KalipGorunumu, type KalipBaglami } from './kalip/kayit';
import { useAuthStore } from '../../../store/authStore';

/** Açık ya da en son tur (sıraya göre). */
export const guncelTur = (s: Sefer | null): Tur | null =>
  s && s.turlar.length ? s.turlar.reduce((a, b) => (b.sira > a.sira ? b : a)) : null;

/** Net'i olan en son KAPANMIŞ tur (karnenin tur bölümü). */
export const sonKapananTur = (s: Sefer | null): Tur | null => {
  const k = s?.turlar.filter(x => x.durum === 'KAPANDI' && x.netP1x !== null) ?? [];
  return k.length ? k.reduce((a, b) => (b.sira > a.sira ? b : a)) : null;
};

/** Yeni biten turun sesi (en sonuncusu): KAPANDI → net işaretiyle; VOID/kaçırma → dismiss. */
export const gecisSesi = (eski: Sefer | null, yeni: Sefer): 'win' | 'loss' | 'dismiss' | null => {
  if (!eski) return null;
  const onceki = new Map(eski.turlar.map(x => [x.id, x.durum]));
  const biten = yeni.turlar
    .filter(x => turBittiMi(x.durum) && !(onceki.has(x.id) && turBittiMi(onceki.get(x.id)!)))
    .reduce<Tur | null>((a, b) => (!a || b.sira > a.sira ? b : a), null);
  if (!biten) return null;
  if (biten.durum === 'KAPANDI') return biten.netP1x === null ? null : biten.netP1x >= 0 ? 'win' : 'loss';
  return 'dismiss';
};

/**
 * Sıradaki tazelemeye kadar (ms): sıradaki tur anı 1–30 sn; yoksa süren tur 15 sn; turu SUNUCU açan derste (kartın
 * `sunucuAcar`ı: P02 · P03 · P05) tur yokken de 15 sn — yeni turu ancak sorarak görür (iOS `tazelemeRitmi`); yoksa dur.
 */
export const ritimMs = (s: Sefer | null, simdi = Date.now(), sunucuAcar = false, ders?: Pick<DersDetay, 'kalip' | 'sabitler'> | null): number | null => {
  if (!s || s.durum !== 'ACIK') return null;
  // iOS I-P18b (§3 ders 8 · d1 K5): P18 kartı pencere sürüyor / kayıt bekleniyorken kapanışa uyanır, kapanıştan sonraki 30 sn 2 sn.
  const p18 = ders?.kalip === 'akis' ? akisGorunurOku(guncelTur(s)?.gorunurDurum)?.etkinKart ?? null : null;
  const winMs = ders?.sabitler.WIN_MS?.deger;
  const r = p18 ? p18Ritim(String(p18.durum), p18.W, typeof winMs === 'number' ? winMs : null, simdi) : null;
  if (r !== null) return r * 1000;
  const an = s.siradakiTur ? Date.parse(s.siradakiTur) : NaN;
  if (Number.isFinite(an)) return Math.min(30_000, Math.max(1_000, an - simdi));
  if (s.turlar.some(x => !turBittiMi(x.durum))) return 15_000;
  return sunucuAcar ? 15_000 : null;
};

/** Bekleyen anahtarın kapsamı (iOS `idemKapsami`): gövdenin `islem`i; P18'de o eylemin kartı (sunucunun görünür durumundan). */
export const idemKapsami = (ders: Pick<DersDetay, 'kalip'>, s: Sefer | null, karar: HamNesne): string => {
  const islem = typeof karar.islem === 'string' ? karar.islem : null;
  if (ders.kalip !== 'akis') return islem ?? '';
  const g = akisGorunurOku(guncelTur(s)?.gorunurDurum);
  return p18IdemKapsami(islem, g?.etkinKart?.W ?? null, g && g.kartlar.length > 0 ? Math.max(...g.kartlar.map(k => k.W)) : null);
};

export const DersOynatici: React.FC = () => {
  const r = rdl();
  const dersId = (useRoute().params as { id?: string } | undefined)?.id ?? '';
  const [yukleme, setYukleme] = React.useState<KokDurumu>('soruluyor');
  const [ders, setDers] = React.useState<DersDetay | null>(null);
  const dersRef = React.useRef(ders);
  dersRef.current = ders;
  const [sefer, setSefer] = React.useState<Sefer | null>(null);
  const [hata, setHata] = React.useState<TrainHatasi | null>(null);
  /** R-A (iOS Blok 535-a): son `GET /sefer` okunamadı → sebebi (ritim durdu); başarılı okumada düşer. */
  const [okumaHatasi, setOkumaHatasi] = React.useState<TrainHatasi | null>(null);
  const okumaHatasiRef = React.useRef<TrainHatasi | null>(null);
  /** Ritim YALNIZ ekran görünür + uygulama öndeyken döner (iOS Blok 527 `gorunur && onde`). */
  const odakta = useIsFocused();
  const [onde, setOnde] = React.useState(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
  const etkin = odakta && onde;
  /** Ritim artışı (öne geliş · yeniden sor) döngüyü ÖNCE tazeleyerek kurar; tur açılışı yalnız yeniden kurar. */
  const onceTazele = React.useRef(false);
  const [kurulum, setKurulum] = React.useState(0);
  const [calisiyor, setCalisiyor] = React.useState(false);
  const [ritim, setRitim] = React.useState(0);
  const seferRef = React.useRef<Sefer | null>(null);
  /** Bekleyen `Idempotency-Key` KAPSAM başına (iOS `bekleyenAnahtarlar`; P18 N1: kart ve seçim ayrı, o eylemin kartıyla). */
  const bekleyenAnahtar = React.useRef(new Map<string, string>());
  const yasiyor = React.useRef(true);
  React.useEffect(() => () => { yasiyor.current = false; }, []);
  // İstek sırası (DersListesi deseni): yalnız en son `seferOku` cevabı yazılır.
  const istek = React.useRef(0);
  // Oturum nesli: uid değişince önceki oyuncunun uçan cevapları (ders · sefer açılışı) düşer.
  const nesil = React.useRef(0);
  const uid = useAuthStore(s => s.user?.uid);

  const seferYaz = (s: Sefer) => {
    seferRef.current = s;
    setSefer(s);
  };

  const seferSil = () => {
    seferRef.current = null;
    setSefer(null);
  };

  /** `true` = ritim sürer. Eski cevap yazılmaz ama ritmi durdurmaz (yeni istek yazacak). */
  const tazele = React.useCallback(async (): Promise<boolean> => {
    const s = seferRef.current;
    if (!s) return false;
    const no = ++istek.current;
    const c = await seferOku(s.id);
    if (!yasiyor.current) return false;
    if (no !== istek.current) return seferRef.current !== null;
    if (c.hata) {
      // R-A (iOS Blok 535-a): okuma düşüşü seferi SİLMEZ — sebebin tek satırı şeritte, dokununca yeniden sorar;
      // ritim durur (sel yok). Öne geliş ya da `yenidenSor` ritmi baştan kurar (önce tazeler).
      setHata(c.hata);
      okumaHatasiRef.current = c.hata;
      setOkumaHatasi(c.hata);
      return false;
    }
    // Okuma döndüyse o satır da düşer (bayat sebep kalmaz).
    if (okumaHatasiRef.current) {
      const eski = okumaHatasiRef.current;
      setHata(h => (h === eski ? null : h));
      okumaHatasiRef.current = null;
      setOkumaHatasi(null);
    }
    const ses = gecisSesi(seferRef.current, c.veri);
    if (ses === 'win') fx.eylem('win', 'success');
    else if (ses === 'loss') fx.eylem('loss', 'uyari');
    else if (ses === 'dismiss') fx.sistem('dismiss', 'light');
    seferYaz(c.veri);
    return true;
  }, []);

  /** Yalnız karar reddi (400 ailesi) `error` sesi; 409 ailesi sessiz (iOS `kararReddi`). */
  const hataSesi = (h: TrainHatasi) => {
    if (kararReddiMi(h)) fx.eylem('error', 'uyari');
  };

  const seferiGetir = React.useCallback(async () => {
    const n = nesil.current;
    setCalisiyor(true);
    setHata(null);
    const c = await seferAcIstegi(dersId);
    if (!yasiyor.current || n !== nesil.current) return;
    setCalisiyor(false);
    if (c.hata) {
      setHata(c.hata);
      hataSesi(c.hata);
    } else seferYaz(c.veri);
  }, [dersId]);

  const yukle = React.useCallback(async () => {
    const n = nesil.current;
    const d = await dersOku(dersId);
    if (!yasiyor.current || n !== nesil.current) return;
    if (d.hata) {
      // Ders silinince sefer de silinir; yoksa ritim hata ekranının arkasında `/sefer/:id`i yoklar.
      istek.current += 1;
      setDers(null);
      seferSil();
      setYukleme(kokDurumu(d.hata));
      return;
    }
    setDers(d.veri);
    setYukleme('acik');
    if (seferRef.current) await tazele();
    else if (d.veri.oyuncuDurumu === 'devam') await seferiGetir();
  }, [dersId, tazele, seferiGetir]);

  useFocusEffect(React.useCallback(() => { yukle(); }, [yukle]));
  const yukleRef = React.useRef(yukle);
  yukleRef.current = yukle;
  const yenidenSor = React.useCallback(() => {
    onceTazele.current = true;
    setRitim(x => x + 1);
  }, []);

  // Öne geliş: sefer varsa ritim önce tazelenerek yeniden kurulur; sefer yoksa ders + sefer baştan okunur.
  React.useEffect(() => {
    const abone = AppState.addEventListener('change', s => {
      setOnde(s === 'active');
      if (s !== 'active') return;
      if (seferRef.current) yenidenSor();
      else yukleRef.current();
    });
    return () => abone.remove();
  }, [yenidenSor]);

  // Oturum değişimi: önceki oyuncunun seferi, hatası ve bekleyen tur anahtarı düşer;
  // uçan cevaplar (sayaç + nesil) yazılmaz; yeni oyuncu için ders baştan okunur.
  const oncekiUid = React.useRef(uid);
  React.useEffect(() => {
    if (oncekiUid.current === uid) return;
    oncekiUid.current = uid;
    istek.current += 1;
    nesil.current += 1;
    bekleyenAnahtar.current = new Map();
    seferSil();
    setHata(null);
    okumaHatasiRef.current = null;
    setOkumaHatasi(null);
    setCalisiyor(false);
    yukleRef.current();
  }, [uid]);

  // Tazeleme ritmi (WS yok): tek zamanlayıcı; YALNIZ ekranda + öndeyken (Blok 527). Sefer, sıradaki tur, öne geliş,
  // yeniden sor ya da tur açılışı yeniden kurar; öne geliş / yeniden sor önce tazeler (iOS `ritim > 0`).
  const sunucuAcar = ders?.sunucuAcar ?? false;
  React.useEffect(() => {
    if (!etkin) return;
    let iptal = false;
    let id: ReturnType<typeof setTimeout> | undefined;
    const kur = () => {
      const ms = ritimMs(seferRef.current, Date.now(), sunucuAcar, dersRef.current);
      if (ms === null) return;
      id = setTimeout(async () => {
        if (iptal) return;
        if (await tazele()) kur(); // hata DURDURUR (sel yok)
      }, ms);
    };
    if (onceTazele.current) {
      onceTazele.current = false;
      tazele().then(ok => { if (ok && !iptal) kur(); });
    } else kur();
    return () => { iptal = true; if (id) clearTimeout(id); };
  }, [sefer?.id, sefer?.siradakiTur, ritim, kurulum, etkin, sunucuAcar, tazele]);

  const turAc = async (karar: HamNesne): Promise<TrainHatasi | null> => {
    const s = seferRef.current;
    // Tanınmayan kalıp istemciden gönderilmez (iOS I-P09c).
    if (!ders || !s || !trainKalipMi(ders.kalip)) return { tur: 'bulunamadi' };
    const n = nesil.current;
    setCalisiyor(true);
    setHata(null);
    // X193 (iOS I-P18b · 535-a): P18 kartını ekran kendiliğinden açar (oyuncu basmadı) → basış ve kabul sesi yok.
    const sessiz = p18KartSessizMi(ders.kalip, karar);
    if (!sessiz) fx.eylem('action', 'light');
    const kapsam = idemKapsami(ders, s, karar);
    const anahtar = bekleyenAnahtar.current.get(kapsam) ?? yeniAnahtar();
    bekleyenAnahtar.current.set(kapsam, anahtar);
    const c = await turAcIstegi(s.id, ders.kalip, karar, anahtar);
    // Oturum değiştiyse cevap önceki oyuncunundur: satır, ses, anahtar ve tazeleme yok.
    if (!yasiyor.current || n !== nesil.current) return c.hata ?? null;
    setCalisiyor(false);
    if (c.hata) {
      // Sunucu cevap verdiyse deneme bitti; ağda düştüyse anahtar kalır.
      if (c.hata.tur !== 'ulasilamadi') bekleyenAnahtar.current.delete(kapsam);
      setHata(c.hata);
      hataSesi(c.hata);
      return c.hata;
    }
    bekleyenAnahtar.current.delete(kapsam);
    if (!sessiz) fx.eylem('tradeOpen', 'medium');
    await tazele();
    // iOS d3 (P06 canlı bulgu): tur açılınca ritim yeniden kurulur — açılıştan önce «süren bir şey yok» diye biten
    // döngü oyuncunun açtığı turu (P01 · P04 · P06) hiç tazelemiyordu.
    setKurulum(x => x + 1);
    return null;
  };

  const kararVer = async (turId: string, karar: HamNesne): Promise<TrainHatasi | null> => {
    const n = nesil.current;
    setCalisiyor(true);
    setHata(null);
    const c = await kararGonder(turId, karar);
    if (!yasiyor.current || n !== nesil.current) return c.hata ?? null;
    setCalisiyor(false);
    if (c.hata) {
      setHata(c.hata);
      hataSesi(c.hata);
      await tazele();
      return c.hata;
    }
    await tazele();
    return null;
  };

  const tur = guncelTur(sefer);
  const kapanan = sonKapananTur(sefer);
  const baglam = (d: DersDetay, s: Sefer): KalipBaglami => ({
    ders: d,
    sefer: s,
    tur,
    turAc,
    kararVer,
    okumaHatasi,
    yenidenSor,
    etkin,
    onizleme: <T,>(coz: (v: unknown) => T | null, sorgu?: OnizlemeSorgusu) => onizlemeOku(s.id, coz, sorgu),
    gorunurDurum: tur?.gorunurDurum ?? null,
    sunucuAcar: d.sunucuAcar,
  });

  return (
    <TrainItilenEkran testID="sk-train-ders" baslik={t('sk.cip.lessons')}>
      {ders ? (
        <>
          <SkYuzeyKarti
            testID="train-oynatici-kart"
            baslik={ders.baslik}
            bilgi={dersBilgiKimligi(ders.id)}
            rozet={<SkRozet metin={turAdi(ders.tur)} rol="amber" />}
          >
            <SkYazi rol="satirMetni" renk={r.metin} tekSatir>{ders.vaat}</SkYazi>
            {sureMetni(ders.sure) ? <SkYazi rol="etiket" renk={r.soluk} tekSatir>{sureMetni(ders.sure)}</SkYazi> : null}
            {ders.nasilCalisir.map((satir, i) => (
              <SkYazi key={i} rol="satirMetni" renk={r.soluk} tekSatir>{`› ${satir}`}</SkYazi>
            ))}
          </SkYuzeyKarti>
          {sefer ? (
            <>
              <TrainTurDurumu sefer={sefer} tur={tur} hata={hata} yenidenSor={okumaHatasi ? yenidenSor : undefined} sureDoldu={() => { tazele(); }}
                ikiliTurBoyu={ders.kalip === 'ikili' ? ikiliTurBoyu(ders.sabitler) : undefined} />
              {sefer.durum === 'ACIK' ? <KalipGorunumu baglam={baglam(ders, sefer)} /> : null}
              {/* iOS I-P17b: P17 sefer = 1 tur — sefer sürerken karne yalnız okuma varken (sunucunun `tur.okunan`ı). */}
              {ders.kalip === 'kabul-ret' && sefer.durum === 'ACIK' && !kapanan && p17OkunanVar(sefer.araKarne) ? <TrainKarne sefer={sefer} tur={null} ders={ders} /> : null}
              {/* iOS `SKDersOynatici` :533–534 — P09 / P10 seferi sürerken karne, seferde en az bir okuma / tahmin varken (sayı sunucunun). */}
              {sefer.durum !== 'ACIK' || kapanan || (ders.kalip === 'rejim' && okumaVar(sefer.araKarne)) || (ders.kalip === 'ikili' && ikiliTahminVar(sefer.araKarne)) ? <TrainKarne sefer={sefer} tur={kapanan} ders={ders} /> : null}
              {sefer.durum !== 'ACIK' ? (
                // I-P10b (KARAR 147): P10 biten seferden yeni sefer pilot kare 5 sözüyle (NEXT ROUND).
                <SkAksiyonTusu testID="train-yeni-sefer" etiket={dersOynanirMi(ders) ? t(ders.kalip === 'ikili' ? 'sk.train.p10.sonrakiTur' : 'sk.train.eylem.yeniSefer') : guncelleSozu()} bicim="birincil" acik={dersOynanirMi(ders) && !calisiyor} basildi={seferiGetir} />
              ) : null}
              {/* iOS `SKDersOynatici`: defter kartı para kalıplarında + P16/P17 (olay satırları); süreler ders sabitinden (ROUND_MS · FLAG_MS). */}
              {defterGosterilirMi(ders.kalip) ? <TrainDefter turlar={sefer.turlar} {...dersSureleri(ders.sabitler)} /> : null}
            </>
          ) : (
            <View style={styles.dikey}>
              <SkAksiyonTusu
                testID="train-basla"
                etiket={dersOynanirMi(ders) ? t('sk.train.eylem.basla') : guncelleSozu()}
                bicim="birincil"
                acik={dersOynanirMi(ders) && ders.oyuncuDurumu !== 'kilitli' && !calisiyor}
                basildi={seferiGetir}
              />
              {ders.oyuncuDurumu === 'kilitli' ? <SkYuzeyDurumu metin={ders.kosul ?? t('sk.train.hata.LESSON_LOCKED')} /> : null}
              {hata ? <SkYuzeyDurumu metin={hataMetni(hata)} renk={kararReddiMi(hata) ? r.zarar : undefined} /> : null}
            </View>
          )}
        </>
      ) : (
        <SkYuzeyKarti baslik={t('sk.cip.lessons')} bilgi="train.lesson">
          <SkYuzeyDurumu testID="train-oynatici-durum" metin={durumMetni(yukleme)} />
        </SkYuzeyKarti>
      )}
      <TrainSanalSatiri />
    </TrainItilenEkran>
  );
};

const styles = StyleSheet.create({
  dikey: { gap: 6 },
});
