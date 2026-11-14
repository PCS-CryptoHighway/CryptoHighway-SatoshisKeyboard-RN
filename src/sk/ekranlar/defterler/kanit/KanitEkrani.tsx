/**
 * 🥇 PROOF COSMETICS — KANIT KOZMETİKLERİ (`kanitKozmetikleri` yolunun Android
 * ekranı; A-17; iOS `KanitKozmetikleriView.swift` sayfa kabuğu +
 * `Components/Kanit/KanitRafiView.swift` raf yüzeyi).
 *
 * Üç raf: GILT GROUND · PERIOD SEAL · REFORGE MARK. Her rafın kendi n/N sayacı
 * ve kendi besleyicisi var; hiçbiri satılmaz; kilitli karo ŞARTIYLA görünür.
 *
 * ÜÇ HÂL, İKİ DİL — üçü de çizilir, kilitli karo silinmez:
 *   · KİLİTLİ   → kesik çizgi + NOT YET + ŞART + KAPI (karo düğmedir).
 *   · ELDE      → çerçeve açık; çip YOK, cümle YOK (satın alınan aşağılanmaz, sessizdir).
 *   · KAZANILDI → altın kanıt çipi + altın zemin. Altın YALNIZ burada doğar.
 *
 * HAREKET: üç rafın tek atışlık varışı (`Varis`, 0/35/70 ms). Döngü yok,
 * parıltı yok, kutlama yok — raf bir ödül değil bir SİCİLDİR.
 *
 * Kaynaklar: `GET /users/:id/items` (yaldız + forge) ve
 * `GET /statistics/:id/lfa` (mühür). "Yerel" depo YOK (iOS'ta da yok).
 * Okuma düşerse sayaç SAYI BASMAZ ("0" bir yokluk iddiasıdır):
 * `kanit.record.reading` / `kanit.record.silent`.
 */
import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../../harf/Metin';
import { useNavigation, type NavigationProp, type ParamListBase } from '@react-navigation/native';
import { renkDizesi, useTema } from '../../../tema';
import { his } from '../../../kabuk/his';
import { yolYurut } from '../../../kabuk/yol';
import { DefterEkrani, SkMetin, Varis, YuzeyKarti } from '../ortak/DefterKabugu';
import { inter, mono } from '../ortak/stil';
import { dt, dtf } from '../ortak/metin';
import { Glif } from '../sicil/Glif';
import { saydam } from '../sicil/saydam';
import { olcekStili } from '../sicil/SicilKaidesi';
import { useAuthStore } from '../../../../store/authStore';
import { envanterOkuIfStale, useEnvanter, useEnvanterDeposu } from '../sicil/envanter.servis';
import { useIstatistik, useIstatistikDeposu } from './istatistik.servis';
import { EsyaIkonu, KADEME_KENARI, TierCercevesi } from './TierCercevesi';
import { KIMLIK_AKSANI } from './kimlikRenkleri';
import {
  KANIT_RAF_TANIMI,
  SIFIR_YASASI,
  altSatir,
  cerceveMotifi,
  elde,
  kanitRaflari,
  karoAdi,
  sart,
  sayacDegeri,
  type KanitKarosu,
  type KanitRafDurumu,
  type KaynakDurumu,
} from './kanitKozmetikleri';

/** iOS `KanitTip` puntoları (Dynamic Type RN'de `allowFontScaling` ile büyür). */
const YAZI = {
  baslik: { ...mono(11, 700), letterSpacing: 2 },
  altBaslik: inter(12, 'regular'),
  rafAdi: { ...mono(11, 700), letterSpacing: 2 },
  sayac: { ...mono(9, 700), letterSpacing: 1 },
  kural: inter(12, 'regular'),
  kanal: { ...mono(8, 700), letterSpacing: 1 },
  karoAdi: { ...mono(8, 700), letterSpacing: 1 },
  altSatir: mono(8, 700),
  damga: { ...mono(7, 700), letterSpacing: 1 },
  sira: mono(12, 700),
  eldeSayi: mono(10, 700),
  eldeKural: inter(11, 'regular'),
  mantra: { ...mono(9, 700), letterSpacing: 1.5 },
};

/** Okumanın hâli: veri var · okunuyor (henüz hiç okunmadı dahil) · sessiz (düştü). */
const kaynakDurumu = (veriVar: boolean, yukleniyor: boolean, sonOkuma: number | undefined): KaynakDurumu =>
  veriVar ? 'var' : yukleniyor || sonOkuma === undefined ? 'okunuyor' : 'sessiz';

export const KanitEkrani: React.FC = () => {
  const r = useTema().renk;
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  const esyalar = useEnvanter();
  const esyaHata = useEnvanterDeposu(s => s.hata);
  const esyaYukleniyor = useEnvanterDeposu(s => s.yukleniyor);
  const esyaSonOkuma = useEnvanterDeposu(s => s.sonOkuma);
  const istatistik = useIstatistik();
  const istYukleniyor = useIstatistikDeposu(s => s.yukleniyor);
  const istSonOkuma = useIstatistikDeposu(s => s.sonOkuma);

  const uid = useAuthStore(s => s.user?.uid);
  // iOS `onAppear`: envanter paylaşılan kaynaktır (60 sn), mühür kaydı her açılışta okunur.
  useEffect(() => {
    envanterOkuIfStale();
    useIstatistikDeposu.getState().oku();
  }, [uid]);

  /** Raflar veri değişiminde BİR KEZ kurulur; gövdede filtre işi yok. */
  const raflar = useMemo(() => kanitRaflari(esyalar ?? [], istatistik ? istatistik.sealed : null), [esyalar, istatistik]);
  const esyaKaynagi = kaynakDurumu(esyalar !== undefined, esyaYukleniyor, esyaSonOkuma);
  const muhurKaynagi = kaynakDurumu(istatistik !== undefined, istYukleniyor, istSonOkuma);

  const kapiyiAc = (k: KanitKarosu) => {
    his('light');
    yolYurut(KANIT_RAF_TANIMI[k.raf].kapi, navigation);
  };

  return (
    <DefterEkrani yol="kanitKozmetikleri" testID="sk-defter-kanit">
      <View style={styles.baslik}>
        <SkMetin stil={YAZI.baslik} renk={r.metin} baslikRolu>{dt('kanit.title')}</SkMetin>
        <SkMetin stil={YAZI.altBaslik} renk={r.metin} saydamlik={0.6}>{dt('kanit.subtitle')}</SkMetin>
      </View>

      {/* Envanter düştü: "boş" DENMEZ — sunucunun cümlesi + rafların sayacı sessiz. */}
      {esyaHata !== undefined ? <YuzeyKarti testID="kanit-hata" mesaj={esyaHata} /> : null}

      {raflar.map((raf, i) => (
        <Varis key={raf.raf} sira={i}>
          <RafKarti
            raf={raf}
            kaynak={raf.raf === 'muhur' ? muhurKaynagi : esyaKaynagi}
            kapiyiAc={kapiyiAc}
          />
        </Varis>
      ))}

      <SkMetin testID="kanit-mantra" stil={YAZI.mantra} renk={r.solukIkincil}>{dt('kanit.mantra')}</SkMetin>
      <View style={styles.dip} />
    </DefterEkrani>
  );
};

const RafKarti: React.FC<{ raf: KanitRafDurumu; kaynak: KaynakDurumu; kapiyiAc: (k: KanitKarosu) => void }> = ({
  raf,
  kaynak,
  kapiyiAc,
}) => {
  const r = useTema().renk;
  const tanim = KANIT_RAF_TANIMI[raf.raf];
  const eldeAdet = elde(raf);
  return (
    <View testID={`kanit-raf-${raf.raf}`} style={[styles.raf, { backgroundColor: r.girdi, borderColor: saydam(r.solukIkincil, 0.16) }]}>
      <View style={styles.rafBasligi}>
        <Glif ad={tanim.glif} boy={12} renk={r.solukIkincil} />
        <SkMetin stil={YAZI.rafAdi} renk={r.metin}>{dt(tanim.adKey)}</SkMetin>
        <View style={styles.bosluk} />
        {/* n/N SAYACI — NÖTR: bir sayıdır, kanıt rozeti değil. */}
        <SkMetin testID={`kanit-sayac-${raf.raf}`} stil={YAZI.sayac} renk={r.solukIkincil} tekSatir>
          {sayacDegeri(raf, kaynak)}
        </SkMetin>
      </View>

      <SkMetin stil={YAZI.kural} renk={r.metin} saydamlik={0.62}>{dt(tanim.kuralKey)}</SkMetin>
      {/* KANAL SATIRI — bu raf NASIL kazanılır, adıyla. Kanalsız raf ölü raftır. */}
      <SkMetin testID={`kanit-kanal-${raf.raf}`} stil={YAZI.kanal} renk={saydam(r.brandCyan, 0.85)}>
        {dt(tanim.kanalKey)}
      </SkMetin>

      <View style={styles.karolar}>
        {raf.karolar.map(k =>
          k.durum === 'kazanildi' ? (
            <AcikKaro key={k.id} karo={k} />
          ) : k.durum === 'elde' ? (
            <EldeKaro key={k.id} karo={k} />
          ) : (
            <KilitliKaro key={k.id} karo={k} kaynak={kaynak} kapiyiAc={kapiyiAc} />
          ),
        )}
      </View>

      {eldeAdet > 0 ? <EldeSeridi adet={eldeAdet} /> : null}
    </View>
  );
};

/** KAZANILMIŞ KARO — altın çip + altın zemin. Bakılır, dokunulmaz. */
const AcikKaro: React.FC<{ karo: KanitKarosu }> = ({ karo }) => {
  const r = useTema().renk;
  return (
    <View
      testID={`kanit-karo-${karo.id}`}
      accessible
      accessibilityLabel={dtf('kanit.a11y.earned', karoAdi(karo))}
      style={[styles.karo, styles.esnek, { backgroundColor: saydam(r.brandGold, 0.07), borderColor: saydam(r.brandGold, 0.35) }]}
    >
      <KaroGorseli karo={karo} acik />
      <KaroAdi karo={karo} />
      <SkMetin stil={YAZI.altSatir} renk={r.metin} saydamlik={0.62} style={styles.orta}>{altSatir(karo)}</SkMetin>
      {/* KANIT ÇİPİ — kazanılmış karonun tek rozeti. */}
      <View testID="kanit-cip" style={[styles.cip, { borderColor: saydam(r.brandGold, 0.7) }]}>
        <SkMetin stil={YAZI.damga} renk={r.altinMetin}>{dt('kanit.state.earned')}</SkMetin>
      </View>
    </View>
  );
};

/** ELDE KARO — çerçeve açık, kanıt YOK. Ne çip, ne cümle; nötr zemin. */
const EldeKaro: React.FC<{ karo: KanitKarosu }> = ({ karo }) => {
  const r = useTema().renk;
  return (
    <View
      testID={`kanit-karo-${karo.id}`}
      accessible
      accessibilityLabel={dtf('kanit.a11y.held', karoAdi(karo))}
      style={[styles.karo, styles.esnek, { backgroundColor: saydam(r.girdi, 0.6), borderColor: saydam(r.soluk, 0.25) }]}
    >
      <KaroGorseli karo={karo} acik />
      <KaroAdi karo={karo} />
      <SkMetin stil={YAZI.altSatir} renk={r.soluk} style={styles.orta}>{altSatir(karo)}</SkMetin>
    </View>
  );
};

/** KİLİTLİ KARO — SİLİNMEZ. Kesik çizgi + NOT YET + ŞART + KAPI; karonun kendisi düğmedir. Altın YOK. */
const KilitliKaro: React.FC<{ karo: KanitKarosu; kaynak: KaynakDurumu; kapiyiAc: (k: KanitKarosu) => void }> = ({
  karo,
  kaynak,
  kapiyiAc,
}) => {
  const r = useTema().renk;
  const sartMetni = sart(karo, kaynak);
  return (
    <Pressable
      testID={`kanit-karo-${karo.id}`}
      accessibilityRole="button"
      accessibilityLabel={dtf('kanit.a11y.locked', karoAdi(karo), sartMetni)}
      accessibilityHint={dt(KANIT_RAF_TANIMI[karo.raf].kapiIpucuKey)}
      onPress={() => kapiyiAc(karo)}
      style={state => [styles.esnek, olcekStili(state)]}
    >
      <View style={[styles.karo, styles.kesik, { borderColor: saydam(r.solukIkincil, 0.35) }]}>
        <KaroGorseli karo={karo} acik={false} />
        <KaroAdi karo={karo} />
        {/* `verbatim:` — ZeroLaw damgası, depo-geneli EN kanon; çevrilmez. */}
        <SkMetin stil={YAZI.damga} renk={r.solukIkincil}>{SIFIR_YASASI.notYet}</SkMetin>
        <SkMetin testID="kanit-sart" stil={YAZI.altSatir} renk={r.soluk} style={styles.orta}>{sartMetni}</SkMetin>
        <Glif ad="arrow.up.right" boy={8} renk={saydam(r.brandCyan, 0.8)} />
      </View>
    </Pressable>
  );
};

const KaroAdi: React.FC<{ karo: KanitKarosu }> = ({ karo }) => {
  const r = useTema().renk;
  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.7}
      style={[YAZI.karoAdi, styles.orta, { color: r.metin }]}
    >
      {karoAdi(karo)}
    </Text>
  );
};

/** Karonun görseli: çerçeve (tier dili) · plaka (sıra) · zemin (hat). Kilitliyken SÖNÜK silüet. */
const KaroGorseli: React.FC<{ karo: KanitKarosu; acik: boolean }> = ({ karo, acik }) => {
  const r = useTema().renk;
  const g = karo.govde;
  if (g.tur === 'forge') {
    if (acik && g.itemCode) {
      return (
        <TierCercevesi tier={g.tier} motif={cerceveMotifi(g.itemCode)}>
          <EsyaIkonu imageUrl={g.imageUrl} itemCode={g.itemCode} boy={40 - 2 * KADEME_KENARI[g.tier]} />
        </TierCercevesi>
      );
    }
    return (
      <TierCercevesi tier={g.tier} saydamlik={0.45}>
        <Glif ad="circle.dashed" boy={16} renk={r.solukIkincil} />
      </TierCercevesi>
    );
  }
  if (g.tur === 'muhur') {
    return (
      <View style={[styles.plaka, { backgroundColor: r.girdi, borderColor: saydam(r.solukIkincil, acik ? 0.5 : 0.25) }]}>
        {g.enIyiSira !== null ? (
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[YAZI.sira, { color: r.metin }]}>
            {`#${g.enIyiSira}`}
          </Text>
        ) : (
          <Glif ad="seal" boy={16} renk={r.solukIkincil} />
        )}
      </View>
    );
  }
  return (
    <View style={[styles.zemin, { backgroundColor: renkDizesi(KIMLIK_AKSANI[g.set], acik ? 0.18 : 0.06) }]}>
      <View style={acik ? null : styles.sonuk}>
        <EsyaIkonu imageUrl={g.heroImageUrl} boy={40} yaldizli={acik} />
      </View>
    </View>
  );
};

/** SAHİP OLMAK ≠ KAZANMAK — kardeş rafın (`SicilNotrOzet`) grameri, kendi tablosunda. Altın YOK. */
const EldeSeridi: React.FC<{ adet: number }> = ({ adet }) => {
  const r = useTema().renk;
  return (
    <View testID="kanit-elde-seridi" style={styles.elde}>
      <Glif ad="square.stack" boy={11} renk={r.soluk} />
      <SkMetin stil={YAZI.eldeSayi} renk={r.soluk}>{dtf('kanit.held.count', adet)}</SkMetin>
      <SkMetin stil={YAZI.eldeKural} renk={r.soluk} saydamlik={0.75} tekSatir style={styles.daralir}>
        {dt('kanit.held.rule')}
      </SkMetin>
    </View>
  );
};

const styles = StyleSheet.create({
  baslik: { gap: 4, paddingTop: 6, width: '100%' },
  raf: { padding: 12, gap: 8, borderRadius: 8, borderWidth: 1, width: '100%' },
  rafBasligi: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bosluk: { flex: 1, minWidth: 0 },
  karolar: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  esnek: { flex: 1 },
  karo: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 6,
    paddingVertical: 8,
    minHeight: 44,
    borderRadius: 8,
    borderWidth: 1,
  },
  kesik: { borderStyle: 'dashed' },
  orta: { textAlign: 'center' },
  cip: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, borderWidth: 1 },
  plaka: { width: 40, height: 40, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  zemin: { padding: 4, borderRadius: 8 },
  /** Kilitli zeminin silüeti — sahte kıtlık değil, sönük hedef. */
  sonuk: { opacity: 0.25 },
  elde: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  daralir: { flexShrink: 1 },
  dip: { height: 32 },
});
