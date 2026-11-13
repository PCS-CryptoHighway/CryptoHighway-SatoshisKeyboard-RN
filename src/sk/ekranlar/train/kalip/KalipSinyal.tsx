/**
 * Kalıp `sinyal-seferi` (P02) — iOS `SKKalipSinyal.swift` (TI-3b), Blok 519.
 *
 * P02 "Riskini seç, 30 işleme dayan": kural sabit ve yazılı (20 mum kırılımı,
 * 15m); yönü ve zamanı SUNUCU seçer; oyuncunun tek kararı stop olursa
 * bakiyesinden ne kadar gideceği (% risk). Dört parça:
 *  · SİNYAL ŞERİDİ — açık teklif (yön · sembol · canlı fiyat · kuralın
 *    girdileri `sinyal.kural`dan) ya da açık işlem ya da "bekliyor".
 *  · KARAR KARTI — risk çipleri ve sayıları SUNUCUDAN (`onizleme[]` · `risk`);
 *    kişisel giriş sınırı (≥ MIN_N ölçümden sonra) ya da ölçüm cümlesi; giriş.
 *  · NULL: sabitler okunamazsa `risk`/`olcum.gereken` null → çip yok, cümle yok.
 *  · KAÇIRMA DEFTERİ — `KACIRILDI_GECERLI` / `KACIRILDI_HATA` turları.
 * Tur açılmaz: teklifi sunucu kurar; giriş `POST /tur/:id/karar {riskYuzde, kesme?}`.
 *
 * HESAP YOK: stop/hedef fiyatı, boyut, net, ücret, kaldıraç — `P02Onizleme`den.
 * Çizilen çip yalnız önizlemesi gelen çiptir (serbest kaydırıcı yok).
 *
 * "GÖRÜLDÜ" SÖZLEŞMESİ: `GET /sinyaller` teklifi görüldü damgalar; pencere
 * dolarsa tur KACIRILDI_HATA olur. Bu yüzden uç YALNIZ uygulama öndeyken ve
 * bu görünüm ekrandayken sorulur (odak + AppState; arkada döngü yok).
 */
import React from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useAuthStore } from '../../../../store/authStore';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyEtiketi, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { rdl } from '../../../kabuk/tema';
import { fx } from '../../../fx/fx';
import { carpanMetni, fiyatDolar, kaldiracMetni, oranMetni, sayiMetni, seciliParaDili } from '../../../sayi/sayi';
import { yasYazisi } from '../../../terminal/grafik/cevrimdisi';
import { buyukHarf } from '../../../harf/harf';
import { cogulTf, t, tf } from '../dil';
import { para, pnl } from '../bicim';
import { hataMetni, sinyallerOku, type TrainHatasi } from '../servis';
import type { AcikSinyal, HamNesne, KisiselSure, P02Onizleme, SinyalYonu, Tur } from '../tipler';
import { GeriSayim } from '../bilesen';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import { aralik as grafikAraligi } from '../grafik/sunum';
import type { TrainCizgisi } from '../grafik/kopru';
import { kisaAd } from '../defter/sunum';
import { gorunurOku } from '../tipler/sinyal-seferi';
import { grafikCizgisi, seviyeCizgisi, type P01Rol } from './tpSlTur/P01Parcalar';
import { GunVeSonSinyal, MiniSeferKarti, SonucDizisi, gunDoldu, kapananlar, sonucDizisi, toplam } from './SinyalParcalar';
import type { KalipBaglami } from './kayit';

const gunDolduMu = (k: unknown): boolean => gunDoldu(k) !== null;

const tam = (n: number) => sayiMetni(n, seciliParaDili(), { min: 0, max: 0 });
/** Risk yüzdesi — EN "2%" · TR "%2" (KARAR 52; tek kapı `oranMetni`, sondaki sıfır düşer). */
const yuzde = (r: number) => oranMetni(r, seciliParaDili(), 1);
const fiyat = (f: number) => fiyatDolar(f, seciliParaDili());

const yonMetni = (y: SinyalYonu) => t(y === 'LONG' ? 'sk.terminal.long' : 'sk.terminal.short');
const turYonu = (tur: Tur): SinyalYonu | null => (tur.karar.yon === 'LONG' || tur.karar.yon === 'SHORT' ? tur.karar.yon : null);

/** Kuralın girdileri (KARAR 5) — gelmeyen girdi çizilmez. */
const KURAL_GIRDILERI: Array<[string, string]> = [
  ['kanalTepe', 'sk.train.p02.kural.kanalTepe'],
  ['kanalDip', 'sk.train.p02.kural.kanalDip'],
  ['seviye', 'sk.train.p02.kural.seviye'],
  ['kapanis', 'sk.train.p02.kural.kapanis'],
];

/** Çizilecek önizleme = seçilen risk; seçilmediyse oyuncunun son riski; yoksa ilk. */
export const seciliOnizleme = (s: AcikSinyal, secilen: number | null): P02Onizleme | null => {
  if (!s.onizleme || s.onizleme.length === 0) return null;
  const hedef = secilen ?? s.risk?.son;
  if (hedef === undefined) return s.onizleme[0];
  return s.onizleme.find(o => o.riskYuzde === hedef) ?? s.onizleme[0];
};

/** Giriş gövdesi: risk + (oyuncu değiştirdiyse) kesme. */
export const girisKarari = (s: AcikSinyal, o: P02Onizleme, kesme: string | null): HamNesne => {
  const k: HamNesne = { riskYuzde: o.riskYuzde };
  if (kesme && kesme !== s.kesme) k.kesme = kesme;
  return k;
};

const Satir: React.FC<{ etiket: string; deger?: string; rol?: string }> = ({ etiket, deger, rol }) => {
  const r = rdl();
  return (
    <View style={styles.satir}>
      <SkYazi rol="etiket" renk={r.soluk} tekSatir>{etiket}</SkYazi>
      <View style={styles.esnek} />
      {deger ? <SkYazi rol="satirMetni" renk={rol ?? r.metin} tekSatir>{deger}</SkYazi> : null}
    </View>
  );
};

/**
 * P02 kişisel süre (tetikten girişe, KARAR 14) — iOS `SKKisiselSureSatiri`.
 * Sayılar sunucudan; ölçüm yoksa değer "—" (sayı uydurulmaz).
 */
export const kisiselSureMetni = (s: KisiselSure | null): string =>
  s
    ? `${t('sk.train.etiket.ortalama')} ${yasYazisi(s.ortalamaMs)} · ${t('sk.train.etiket.medyan')} ${yasYazisi(s.medyanMs)}`
    : '—';

export const KisiselSureSatiri: React.FC<{ sure: KisiselSure | null }> = ({ sure }) => {
  const r = rdl();
  return (
    <View testID="train-p02-kisisel-sure" style={styles.satir}>
      <View style={styles.dikey}>
        <SkYuzeyEtiketi metin={t('sk.train.etiket.kisiselSure')} bilgi="train.ders.p02" />
        {sure ? <SkYuzeyDurumu metin={tf('sk.train.etiket.olcum', tam(sure.olcum))} /> : null}
      </View>
      <View style={styles.esnek} />
      <SkYazi rol="satirMetni" renk={sure ? r.metin : r.soluk} tekSatir>{kisiselSureMetni(sure)}</SkYazi>
    </View>
  );
};

/**
 * R-9 (iOS `kanalCizgileri` · Blok 544): açık teklifin kanal tepe/dip'i grafikte veri kesik — yalnız sunucunun `kural`ındaki
 * sayılar; gelmeyen çizilmez.
 */
export const kanalCizgileri = (s: AcikSinyal | null, renk: (r: P01Rol) => string): TrainCizgisi[] => {
  if (!s) return [];
  const k = s.sinyal.kural;
  return ([['kanalTepe', 'sk.train.p02.kural.kanalTepe'], ['kanalDip', 'sk.train.p02.kural.kanalDip']] as const).flatMap(([alan, anahtar]) =>
    typeof k[alan] === 'number' && Number.isFinite(k[alan]) ? [{ id: `train.p02.${alan}`, fiyat: k[alan] as number, renk: renk('veri'), stil: 'kesik' as const, baslik: t(anahtar) }] : []);
};
/** R3 I6 (iOS `islemCizgileri`): açık işlemde giriş veri · TP amber · SL zarar; fiyatlar yalnız sunucunun `gorunurDurum.giris`inden. */
export const islemCizgileri = (tur: Pick<Tur, 'gorunurDurum'> | null, renk: (r: P01Rol) => string): TrainCizgisi[] => {
  const g = tur ? gorunurOku(tur.gorunurDurum)?.giris ?? null : null;
  if (!g) return [];
  return [seviyeCizgisi('giris', g.fiyat), seviyeCizgisi('tp', g.tp), seviyeCizgisi('sl', g.sl)].map(c => grafikCizgisi(c, renk));
};
/** Grafiğin sembolü: teklif → açık işlem → dersin `SYM` sabiti (teklif yokken de grafik ayakta); taban ad (iOS `temizle`). */
export const grafikSembolu = (s: AcikSinyal | null, acik: Pick<Tur, 'sembol'> | null, sabitler: Readonly<Record<string, { deger: unknown } | undefined>>): string | null => {
  const sym = sabitler.SYM?.deger;
  const ham = s?.sinyal.sembol ?? acik?.sembol ?? (typeof sym === 'string' && sym !== '' ? sym : null);
  return ham === null ? null : kisaAd(ham);
};

/** Bir `GET /sinyaller` turu; `kalanMs` = bu dersin teklifinin penceresi (döngü cevaptan okur, state'ten değil). */
type Okuma = { durum: 'dolu' | 'kalici' | 'hata' | 'eski'; kalanMs?: number };

export const KalipSinyal: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const r = rdl();
  const odakta = useIsFocused();
  const uid = useAuthStore(s => s.user?.uid);
  // Açılışta durum bilinmeyebilir (`unknown`/null): yalnız açıkça arkadaysa sorma.
  const [onde, setOnde] = React.useState(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
  const [sinyaller, setSinyaller] = React.useState<AcikSinyal[] | null>(null);
  const [okumaHatasi, setOkumaHatasi] = React.useState<TrainHatasi | null>(null);
  const [okunduAn, setOkunduAn] = React.useState(Date.now());
  const [secilenRisk, setSecilenRisk] = React.useState<number | null>(null);
  const [secilenKesme, setSecilenKesme] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  // İstek sırası (DersListesi deseni): yalnız en son isteğin cevabı yazılır.
  const istek = React.useRef(0);
  // Oturum nesli: uid değişince uçan girişin (POST) sonucu yeni oyuncuda satır/ses doğurmaz.
  const nesil = React.useRef(0);

  const { sefer, ders } = baglam;
  // Okuma hatasında eski teklif çizilmez (veri zaten silinir; çift kapı).
  const teklif = okumaHatasi ? null : sinyaller?.find(s => s.sinyal.dersId === ders.id) ?? null;
  const acikIslem = [...sefer.turlar].reverse().find(x => x.kalip === 'sinyal-seferi' && x.durum === 'ACIK') ?? null;
  const kacanlar = sefer.turlar
    .filter(x => x.kalip === 'sinyal-seferi' && (x.durum === 'KACIRILDI_GECERLI' || x.durum === 'KACIRILDI_HATA'))
    .reverse();
  const kacanSayisi = React.useRef(kacanlar.length);
  React.useEffect(() => {
    if (kacanlar.length > kacanSayisi.current) fx.sistem('dismiss', 'light');
    kacanSayisi.current = kacanlar.length;
  }, [kacanlar.length]);

  React.useEffect(() => {
    const abone = AppState.addEventListener('change', s => setOnde(s === 'active'));
    return () => abone.remove();
  }, []);

  // Oturum değişince önceki oyuncunun teklifi ve seçimleri düşer; uçan cevap da (sayaç artar).
  const oncekiUid = React.useRef(uid);
  React.useEffect(() => {
    if (oncekiUid.current === uid) return;
    oncekiUid.current = uid;
    istek.current += 1;
    nesil.current += 1;
    setSinyaller(null);
    setOkumaHatasi(null);
    setSecilenRisk(null);
    setSecilenKesme(null);
    setKararHatasi(null);
    setMesgul(false);
  }, [uid]);

  const dersId = ders.id;
  const yukle = React.useCallback(async (): Promise<Okuma> => {
    const no = ++istek.current;
    const c = await sinyallerOku();
    if (no !== istek.current) return { durum: 'eski' };
    if (c.hata) {
      setSinyaller(null);
      setOkumaHatasi(c.hata);
      return { durum: c.hata.tur === 'modulKapali' || c.hata.tur === 'hesapGerekli' ? 'kalici' : 'hata' };
    }
    setSinyaller(c.veri);
    setOkunduAn(Date.now());
    setOkumaHatasi(null);
    return { durum: 'dolu', kalanMs: c.veri.find(s => s.sinyal.dersId === dersId)?.kalanMs };
  }, [dersId]);

  // Döngü yalnız ekrandayken ve öndeyken. Teklif varsa 15 sn (ya da pencere dolunca);
  // yoksa sıradaki kapanışta; hata sürdükçe aralık seyrelir (tavan 30 sn); kalıcı hata biter.
  // Bekleme cevabın `kalanMs`inden hesaplanır: her cevapta azalan sayı effect'i yeniden
  // KURMAZ (yoksa her cevap hemen yeni istek doğurur — sel).
  const siradakiTur = baglam.sefer.siradakiTur;
  React.useEffect(() => {
    if (!odakta || !onde) return;
    let iptal = false;
    let id: ReturnType<typeof setTimeout> | undefined;
    let deneme = 0;
    let kalan: number | undefined;
    const tur = async () => {
      const s = await yukle();
      if (iptal || s.durum === 'kalici') return;
      if (s.durum === 'dolu') { deneme = 0; kalan = s.kalanMs; }
      else if (s.durum === 'hata') { deneme += 1; kalan = undefined; }
      const siradaki = siradakiTur ? Date.parse(siradakiTur) : NaN;
      let bekle = kalan !== undefined
        ? Math.min(15_000, Math.max(1_000, kalan + 1_000))
        : Number.isFinite(siradaki) ? Math.min(60_000, Math.max(5_000, siradaki - Date.now() + 5_000)) : 60_000;
      if (deneme > 0) bekle = Math.max(bekle, Math.min(30_000, 1_000 * 2 ** deneme));
      id = setTimeout(tur, bekle);
    };
    tur();
    return () => { iptal = true; if (id) clearTimeout(id); };
  }, [odakta, onde, yukle, siradakiTur, uid]);

  const gir = async (s: AcikSinyal, o: P02Onizleme | null) => {
    if (!o || mesgul) return;
    const n = nesil.current;
    fx.eylem('action', 'medium');
    setMesgul(true);
    const h = await baglam.kararVer(s.tur.id, girisKarari(s, o, secilenKesme));
    if (n !== nesil.current) return;
    setMesgul(false);
    setKararHatasi(h);
    if (!h) {
      fx.eylem('tradeOpen', 'success');
      setSecilenKesme(null);
    }
    await yukle();
  };

  const seritRozeti = (): React.ReactNode => {
    switch (sefer.durum) {
      case 'BITTI': return <SkRozet metin={t('sk.train.durum.bitti')} />;
      case 'IFLAS': return <SkRozet metin={t('sk.train.durum.iflas')} rol="zarar" />;
      case 'VOID': return <SkRozet metin={t('sk.train.durum.void')} />;
      default:
        if (acikIslem) return <SkRozet metin={t('sk.train.durum.acik')} rol="veri" nokta />;
        if (teklif) return <SkRozet metin={t('sk.train.durum.bekliyor')} rol="amber" nokta />;
        return null;
    }
  };

  const yonRozeti = (y: SinyalYonu) => <SkRozet metin={yonMetni(y)} rol={y === 'LONG' ? 'veri' : 'zarar'} bicim="dolgu" />;

  const seritGovdesi = (): React.ReactNode => {
    if (teklif) {
      const k = teklif.sinyal.kural;
      const n = typeof k.n === 'number' ? k.n : null;
      return (
        <View style={styles.dikey}>
          <View style={styles.satir}>
            {yonRozeti(teklif.sinyal.yon)}
            <SkYazi rol="satir" renk={r.metin} tekSatir>{teklif.sinyal.sembol}</SkYazi>
            <View style={styles.esnek} />
            <SkYazi rol="etiket" renk={r.soluk} tekSatir>{t('sk.train.p02.kesme')}</SkYazi>
            <GeriSayim bitis={okunduAn + teklif.kalanMs} rol="buyukDeger" />
          </View>
          {teklif.canli ? (
            <Satir etiket={teklif.sinyal.sembol} deger={fiyat(teklif.canli.fiyat)} />
          ) : (
            <SkYuzeyDurumu metin={hataMetni({ tur: 'fiyatYok' })} renk={r.zarar} />
          )}
          {n !== null ? (
            <View style={styles.dikey}>
              <SkYuzeyEtiketi metin={tf('sk.train.p02.kural', tam(n))} bilgi="train.ders.p02" />
              {KURAL_GIRDILERI.map(([alan, anahtar]) =>
                typeof k[alan] === 'number' ? <Satir key={alan} etiket={t(anahtar)} deger={fiyat(k[alan] as number)} /> : null,
              )}
              {typeof k.atr === 'number' && typeof k.atrN === 'number' ? (
                <Satir etiket={tf('sk.train.p02.kural.atr', tam(k.atrN))} deger={fiyat(k.atr)} />
              ) : null}
            </View>
          ) : null}
        </View>
      );
    }
    if (acikIslem) {
      const y = turYonu(acikIslem);
      const g = acikIslem.dolumlar[0];
      const gf = g ? Number(g.fiyat) : NaN;
      return (
        <View style={styles.dikey}>
          <View style={styles.satir}>
            {y ? yonRozeti(y) : null}
            <SkYazi rol="satir" renk={r.metin} tekSatir>{acikIslem.sembol}</SkYazi>
          </View>
          {g ? (
            <>
              <Satir etiket={t('sk.m3.piyasa.grafik.giris')} deger={Number.isFinite(gf) ? fiyat(gf) : g.fiyat} />
              <Satir etiket={buyukHarf(t('sk.terminal.k.size'), 'dil')} deger={g.adet} />
              <Satir etiket={tf('sk.train.etiket.ucret', para(g.ucretP1x))} />
            </>
          ) : null}
        </View>
      );
    }
    if (okumaHatasi) return <SkYuzeyDurumu metin={hataMetni(okumaHatasi)} />;
    if (sinyaller === null) return <SkYuzeyDurumu metin={t('sk.m3.durum.soruluyor')} />;
    if (sefer.durum === 'ACIK') {
      const siradaki = sefer.siradakiTur ? Date.parse(sefer.siradakiTur) : NaN;
      // Pilot P02:600 (iOS `bekliyorGovdesi`): gün sınırı dolduysa yalnız «Day done · n/n»; değilse bekliyor + son sinyal.
      if (gunDolduMu(sefer.araKarne)) return <GunVeSonSinyal araKarne={sefer.araKarne} turlar={sefer.turlar} />;
      return (
        <View style={styles.dikey}>
          <View style={styles.satir}>
            <SkRozet metin={t('sk.train.durum.bekliyor')} />
            <View style={styles.esnek} />
            {Number.isFinite(siradaki) ? <GeriSayim bitis={siradaki} /> : null}
          </View>
          <GunVeSonSinyal araKarne={null} turlar={sefer.turlar} />
        </View>
      );
    }
    return null;
  };

  const kararKarti = (s: AcikSinyal) => {
    const o = seciliOnizleme(s, secilenRisk);
    const dil = seciliParaDili();
    const riskler = s.onizleme?.map(x => x.riskYuzde) ?? s.risk?.cipler ?? [];
    const kesme = secilenKesme ?? s.kesme;
    const kapanis = t('sk.train.p02.kesme.kapanis');
    const long = s.sinyal.yon === 'LONG';
    return (
      <SkYuzeyKarti testID="train-p02-karar">
        {/* R3 I6 · pilot k3 (:650): son 5 kapanan işlemin işareti, karar anında göz önünde. */}
        <SonucDizisi sonuclar={sonucDizisi(kapananlar(sefer.turlar))} />
        <View style={styles.satir}>
          <SkYuzeyEtiketi metin={t('sk.train.p02.risk')} bilgi="train.ders.p02" />
          <View style={styles.esnek} />
          {o ? <SkYazi rol="satir" renk={r.metin} tekSatir>{para(o.riskP1x)}</SkYazi> : null}
        </View>
        <View style={styles.satir}>
          {riskler.map(x => (
            <View key={x} style={styles.esnek}>
              <SkAksiyonTusu
                testID={`train-p02-risk-${x}`}
                etiket={yuzde(x)}
                renk={o?.riskYuzde === x ? r.vurgu : r.soluk}
                asgariYukseklik={36}
                acik={!!s.onizleme && !mesgul}
                basildi={() => { setSecilenRisk(x); setKararHatasi(null); }}
              />
            </View>
          ))}
        </View>
        {o ? (
          <View style={styles.dikey}>
            <Satir etiket={t('sk.terminal.sl')} deger={`${fiyat(o.sl)} · ${pnl(o.stopNetP1x)}`} rol={r.zarar} />
            <Satir etiket={t('sk.terminal.tp')} deger={`${fiyat(o.tp)} · ${pnl(o.hedefNetP1x)}`} rol={r.amber} />
            <Satir etiket={tf('sk.train.etiket.ucret', para(o.stopUcretP1x))} />
            <Satir etiket={buyukHarf(t('sk.terminal.k.size'), 'dil')} deger={`${sayiMetni(o.adet, dil, { min: 0, max: 5 })} · ${kaldiracMetni(o.kaldiracKati, dil)}`} />
          </View>
        ) : (
          <SkYuzeyDurumu metin={hataMetni({ tur: 'fiyatYok' })} renk={r.zarar} />
        )}
        <View style={styles.dikey}>
          <View style={styles.satir}>
            <SkYuzeyEtiketi metin={t('sk.train.p02.kesme')} bilgi="train.ders.p02" />
            <View style={styles.esnek} />
            {s.kesmeSecenekleri.length === 0 ? (
              s.kesme === 'close' ? <SkRozet metin={kapanis} /> : null
            ) : (
              <>
                {s.kesmeSecenekleri.map(k => (
                  <KesmeCipi
                    key={k.kesme}
                    metin={`${carpanMetni(k.carpan, dil, { min: 0, max: 1 })} · ${yasYazisi(k.dakika * 60_000)}`}
                    secili={kesme === k.kesme}
                    bas={() => { if (!mesgul) { fx.his('secim'); setSecilenKesme(k.kesme); setKararHatasi(null); } }}
                  />
                ))}
                <KesmeCipi metin={kapanis} secili={kesme === 'close'} bas={() => { if (!mesgul) { fx.his('secim'); setSecilenKesme('close'); setKararHatasi(null); } }} />
              </>
            )}
          </View>
          {s.kesmeSecenekleri.length === 0 && s.olcum.gereken !== null ? (
            <SkYuzeyDurumu metin={cogulTf('sk.train.p02.olcum', s.olcum.gereken, tam(s.olcum.gereken), tam(s.olcum.n), tam(s.olcum.gereken))} />
          ) : null}
        </View>
        {s.kisiselSure ? <KisiselSureSatiri sure={s.kisiselSure} /> : null}
        <SkAksiyonTusu
          testID="train-p02-giris"
          etiket={t(long ? 'sk.m3.piyasa.bilet.longAc' : 'sk.m3.piyasa.bilet.shortAc')}
          renk={long ? r.veri : r.zarar}
          asgariYukseklik={44}
          acik={!!o && !!s.canli && !mesgul && sefer.durum === 'ACIK'}
          basildi={() => { gir(s, o); }}
        />
        {kararHatasi ? <SkYuzeyDurumu metin={hataMetni(kararHatasi)} renk={r.zarar} /> : null}
      </SkYuzeyKarti>
    );
  };

  const cizgiRengi = (rol: P01Rol): string => (r as unknown as Record<string, string>)[rol];
  const sembol = grafikSembolu(teklif, acikIslem, ders.sabitler);
  return (
    <View style={styles.dikey12}>
      {/* 544 K2: grafik teklif gelip gidince yeniden kurulmaz — sembol sabit, teklif/işlem yalnız çizgileri değiştirir. */}
      {sembol ? (
        <TrainGrafigi sembol={sembol} aralik={grafikAraligi(typeof ders.sabitler.IV?.deger === 'string' ? ders.sabitler.IV.deger : null)} cizgiler={[...kanalCizgileri(teklif, cizgiRengi), ...islemCizgileri(acikIslem, cizgiRengi)]} />
      ) : null}
      <SkYuzeyKarti testID="train-p02-serit" baslik={t('sk.cip.signal')} bilgi="train.ders.p02" rozet={seritRozeti()}>
        {seritGovdesi()}
        {kacanlar.length > 0 ? (
          <View style={styles.dikey}>
            <View style={[styles.cizgi, { backgroundColor: r.cizgi }]} />
            {kacanlar.map(k => {
              const y = turYonu(k);
              const an = Date.parse(k.kapandi ?? k.olusturuldu);
              return (
                <View key={k.id} style={styles.satir}>
                  {k.durum === 'KACIRILDI_HATA' ? (
                    <SkRozet metin={t('sk.train.durum.kacirildiHata')} rol="zarar" />
                  ) : (
                    <SkRozet metin={t('sk.train.durum.kacirildiGecerli')} />
                  )}
                  {y ? <SkYazi rol="satirMetni" renk={r.soluk} tekSatir>{yonMetni(y)}</SkYazi> : null}
                  <View style={styles.esnek} />
                  {Number.isFinite(an) ? <SkYazi rol="satirMetni" renk={r.soluk} tekSatir>{yasYazisi(Date.now() - an)}</SkYazi> : null}
                </View>
              );
            })}
          </View>
        ) : null}
      </SkYuzeyKarti>
      <MiniSeferKarti sefer={sefer} toplam={toplam(ders.sabitler)} />
      {teklif ? kararKarti(teklif) : null}
    </View>
  );
};

const KesmeCipi: React.FC<{ metin: string; secili: boolean; bas: () => void }> = ({ metin, secili, bas }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ selected: secili }} onPress={bas} hitSlop={8}>
    <SkRozet metin={metin} rol={secili ? 'vurgu' : 'soluk'} bicim={secili ? 'dolgu' : 'cerceve'} />
  </Pressable>
);

const styles = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dikey: { gap: 6 },
  dikey12: { gap: 12 },
  esnek: { flex: 1 },
  cizgi: { height: 1 },
});
