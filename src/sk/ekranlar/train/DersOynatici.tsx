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
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../ekran/SkYuzey';
import { SkYazi } from '../../kabuk/SkYazi';
import { rdl } from '../../kabuk/tema';
import { fx } from '../../fx/fx';
import { t } from './dil';
import { dersBilgiKimligi, guncelleSozu, oynanirMi, sureMetni, turAdi } from './bicim';
import {
  dersOku, durumMetni, hataMetni, kararVer as kararGonder, kokDurumu, seferAc as seferAcIstegi, seferOku,
  turAc as turAcIstegi, yeniAnahtar, type KokDurumu, type TrainHatasi,
} from './servis';
import { trainKalipMi, turBittiMi, type DersDetay, type HamNesne, type Sefer, type Tur } from './tipler';
import { TrainDefter, TrainItilenEkran, TrainKarne, TrainSanalSatiri, TrainTurDurumu } from './bilesen';
import { KalipGorunumu } from './kalip/kayit';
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

/** Sıradaki tazelemeye kadar (ms): sıradaki tur anı 1–30 sn; yoksa süren tur 15 sn; yoksa dur. */
export const ritimMs = (s: Sefer | null, simdi = Date.now()): number | null => {
  if (!s || s.durum !== 'ACIK') return null;
  const an = s.siradakiTur ? Date.parse(s.siradakiTur) : NaN;
  if (Number.isFinite(an)) return Math.min(30_000, Math.max(1_000, an - simdi));
  return s.turlar.some(x => !turBittiMi(x.durum)) ? 15_000 : null;
};

export const DersOynatici: React.FC = () => {
  const r = rdl();
  const dersId = (useRoute().params as { id?: string } | undefined)?.id ?? '';
  const [yukleme, setYukleme] = React.useState<KokDurumu>('soruluyor');
  const [ders, setDers] = React.useState<DersDetay | null>(null);
  const [sefer, setSefer] = React.useState<Sefer | null>(null);
  const [hata, setHata] = React.useState<TrainHatasi | null>(null);
  const [calisiyor, setCalisiyor] = React.useState(false);
  const [ritim, setRitim] = React.useState(0);
  const seferRef = React.useRef<Sefer | null>(null);
  const bekleyenAnahtar = React.useRef<string | null>(null);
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
      // Hata = eski sefer çizilmez (TrainKoku/DersListesi emsali); odak ya da öne geliş
      // `yukle()` ile geri getirir (devam eden sefer `seferAc` idempotent).
      seferSil();
      setHata(c.hata);
      return false;
    }
    const ses = gecisSesi(seferRef.current, c.veri);
    if (ses === 'win') fx.eylem('win', 'success');
    else if (ses === 'loss') fx.eylem('loss', 'uyari');
    else if (ses === 'dismiss') fx.sistem('dismiss', 'light');
    seferYaz(c.veri);
    return true;
  }, []);

  const hataSesi = (h: TrainHatasi) => {
    if (h.tur === 'gecersizKarar') fx.eylem('error', 'uyari');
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
  // Öne geliş: sefer varsa ritim yeniden kurulur; hata seferi sildiyse ders + sefer baştan okunur.
  React.useEffect(() => {
    const abone = AppState.addEventListener('change', s => {
      if (s !== 'active') return;
      if (seferRef.current) setRitim(x => x + 1);
      else yukleRef.current();
    });
    return () => abone.remove();
  }, []);

  // Oturum değişimi: önceki oyuncunun seferi, hatası ve bekleyen tur anahtarı düşer;
  // uçan cevaplar (sayaç + nesil) yazılmaz; yeni oyuncu için ders baştan okunur.
  const oncekiUid = React.useRef(uid);
  React.useEffect(() => {
    if (oncekiUid.current === uid) return;
    oncekiUid.current = uid;
    istek.current += 1;
    nesil.current += 1;
    bekleyenAnahtar.current = null;
    seferSil();
    setHata(null);
    setCalisiyor(false);
    yukleRef.current();
  }, [uid]);

  // Tazeleme ritmi (WS yok): tek zamanlayıcı; sefer değişince ya da öne gelişte yeniden kurulur.
  React.useEffect(() => {
    let iptal = false;
    let id: ReturnType<typeof setTimeout> | undefined;
    const kur = () => {
      const ms = ritimMs(seferRef.current);
      if (ms === null) return;
      id = setTimeout(async () => {
        if (iptal) return;
        if (await tazele()) kur(); // hata DURDURUR (sel yok)
      }, ms);
    };
    if (ritim > 0) tazele().then(ok => { if (ok && !iptal) kur(); });
    else kur();
    return () => { iptal = true; if (id) clearTimeout(id); };
  }, [sefer?.id, sefer?.siradakiTur, ritim, tazele]);

  const turAc = async (karar: HamNesne): Promise<TrainHatasi | null> => {
    const s = seferRef.current;
    // Tanınmayan kalıp istemciden gönderilmez (iOS I-P09c).
    if (!ders || !s || !trainKalipMi(ders.kalip)) return { tur: 'bulunamadi' };
    const n = nesil.current;
    setCalisiyor(true);
    setHata(null);
    fx.eylem('action', 'light');
    const anahtar = bekleyenAnahtar.current ?? yeniAnahtar();
    bekleyenAnahtar.current = anahtar;
    const c = await turAcIstegi(s.id, ders.kalip, karar, anahtar);
    // Oturum değiştiyse cevap önceki oyuncunundur: satır, ses, anahtar ve tazeleme yok.
    if (!yasiyor.current || n !== nesil.current) return c.hata ?? null;
    setCalisiyor(false);
    if (c.hata) {
      // Sunucu cevap verdiyse deneme bitti; ağda düştüyse anahtar kalır.
      if (c.hata.tur !== 'ulasilamadi') bekleyenAnahtar.current = null;
      setHata(c.hata);
      hataSesi(c.hata);
      return c.hata;
    }
    bekleyenAnahtar.current = null;
    fx.eylem('tradeOpen', 'medium');
    await tazele();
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
              <TrainTurDurumu sefer={sefer} tur={tur} hata={hata} sureDoldu={() => { tazele(); }} />
              {sefer.durum === 'ACIK' ? <KalipGorunumu baglam={{ ders, sefer, tur, turAc, kararVer }} /> : null}
              {sefer.durum !== 'ACIK' || kapanan ? <TrainKarne sefer={sefer} tur={kapanan} /> : null}
              {sefer.durum !== 'ACIK' ? (
                <SkAksiyonTusu testID="train-yeni-sefer" etiket={oynanirMi(ders.kalip) ? t('sk.train.eylem.yeniSefer') : guncelleSozu()} bicim="birincil" acik={oynanirMi(ders.kalip) && !calisiyor} basildi={seferiGetir} />
              ) : null}
              <TrainDefter turlar={sefer.turlar} />
            </>
          ) : (
            <View style={styles.dikey}>
              <SkAksiyonTusu
                testID="train-basla"
                etiket={oynanirMi(ders.kalip) ? t('sk.train.eylem.basla') : guncelleSozu()}
                bicim="birincil"
                acik={oynanirMi(ders.kalip) && ders.oyuncuDurumu !== 'kilitli' && !calisiyor}
                basildi={seferiGetir}
              />
              {ders.oyuncuDurumu === 'kilitli' ? <SkYuzeyDurumu metin={ders.kosul ?? t('sk.train.hata.LESSON_LOCKED')} /> : null}
              {hata ? <SkYuzeyDurumu metin={hataMetni(hata)} renk={hata.tur === 'gecersizKarar' ? r.zarar : undefined} /> : null}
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
