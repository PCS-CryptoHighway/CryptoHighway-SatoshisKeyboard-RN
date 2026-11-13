/**
 * TRAIN · P09 (kalıp `rejim`) parçaları (R-8) — iOS `SKP09Parcalari` + `SKP09Karnesi` görünümleri (02ef7a50).
 *   · `P09Sayac`            — kare 1: OPEN READS n/3 · SCORED · READ RIGHT r/n (`gorunurDurum.sayac`).
 *   · `P09KuralAnahtari`    — kare 2 pilot `.kural`: İÇERİDE = YATAY · 1 ATR DIŞARI = TREND · ARASI = KARARSIZ + «puan yok».
 *   · `P09Rozet`/`P09Ilerleme` — sonuç rozeti (renk yalnız doğruluktan) · pencere çubuğu «k / pencereMum».
 *   · `P09OkumaSatiri`      — pilot `.zr`: #n · kutu · OKUMAN · BAŞLAR hh:mm / k/16 · konum + çubuk ya da sonuç rozeti.
 *   · `P09OkumaAyrintisi`   — kare 3: KİLİT hh:mm · DOĞRU/YANLIŞ · ölçüler · PENCERE · konum · eşikler · PUANLANIYOR.
 *   · `P09BosListe`         — pilot `.bos`: kesikli çerçeve, başlık + tek satır.
 *   · `P09Karnesi`          — kare 4 tur karnesi + kare 5 okuma sonuçları (`SKP09Karnesi`, `rejimEki.karne`).
 * Hiçbir parça hesap yapmaz (KARAR 61): her sayı `gorunurDurum` ya da karneden (`sunum.ts`). Yeni renk rolü yok.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkParaCipi, SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { OLCU, renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { t } from '../../dil';
import { KarneSatiri } from '../../karne/TrainKarne';
import { KarakterSatiri } from '../../karne/OgretmenCumlesi';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import {
  BOS, atrMetni, dersKarnesi, dogru, durumMetni, fiyatMetni, kararMetni, konumMetni, kutuMetni, pencerePayi, payMetni, saatMetni,
  sayacHucreleri, sayimMetni, sonucRolu, suruyor, surenHucresi, turKarnesi,
  type Bekliyor, type Hucre, type KarneRolu, type Okuma, type Sayac,
} from './sunum';

export const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

// ── Kare 1 · sayaç ───────────────────────────────────────────────────────

export const P09Sayac: React.FC<{ sayac: Sayac | null; maxo: number | null }> = ({ sayac, maxo }) => {
  const renk = useRenk();
  const [a, p, d] = sayacHucreleri(sayac, maxo);
  const hucre = (e: string, v: string, id: string) => (
    <View key={id} testID={id} style={styles.sayacHucresi} accessible accessibilityLabel={`${e}, ${v}`}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{e}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>{v}</SkYazi>
    </View>
  );
  return (
    <View testID="p09-sayac" style={styles.satir8}>
      {hucre(t('sk.train.p09.sayac.acik'), a, 'p09-sayac-acik')}
      {hucre(t('sk.train.p09.puanlanan'), p, 'p09-sayac-puanlanan')}
      {hucre(t('sk.train.p09.dogruOkuma'), d, 'p09-sayac-dogru')}
    </View>
  );
};

// ── Kare 2 · kural anahtarı ──────────────────────────────────────────────

export const P09KuralAnahtari: React.FC = () => {
  const renk = useRenk();
  const sutun = (a: string, b: string) => (
    <View key={a} style={styles.sayacHucresi} accessible accessibilityLabel={`${a} = ${b}`}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{`${a} =`}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{b}</SkYazi>
    </View>
  );
  return (
    <View testID="p09-kural" style={styles.dikey6}>
      <View style={styles.satir6}>
        {sutun(t('sk.train.p09.kural.iceride'), kararMetni('YATAY'))}
        {sutun(t('sk.train.p09.kural.disari'), kararMetni('TREND'))}
        {sutun(t('sk.train.p09.kural.arasi'), durumMetni('mixed'))}
      </View>
      <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p09.kural.puanYok')}</SkYazi>
    </View>
  );
};

// ── Rozet · ilerleme ─────────────────────────────────────────────────────

export const P09Rozet: React.FC<{ okuma: Okuma }> = ({ okuma }) => {
  const renk = useRenk();
  return (
    <SkYazi testID={`p09-rozet-${okuma.st}`} rol="rozet" renk={renk(sonucRolu(okuma))} tekSatir>{durumMetni(okuma.st)}</SkYazi>
  );
};

export const P09Ilerleme: React.FC<{ k: number; pencereMum: number; genislik?: number }> = ({ k, pencereMum, genislik }) => {
  const renk = useRenk();
  const pay = pencerePayi(k, pencereMum);
  return (
    <View
      testID="p09-ilerleme"
      accessible
      accessibilityLabel={t('sk.train.p09.pencere')}
      accessibilityValue={{ text: `${Math.min(k, pencereMum)} / ${pencereMum}` }}
      style={[styles.ray, { backgroundColor: renk('cizgi') }, genislik !== undefined ? { width: genislik } : null]}
    >
      {/* Çizim payı: dolu kısım `pay`, kalan `1 − pay` (iki esnek kutu; sayı sunucunun k / pencereMum'u). */}
      <View testID="p09-ilerleme-dolu" style={{ flex: pay, backgroundColor: renk('veri') }} />
      <View style={{ flex: 1 - pay }} />
    </View>
  );
};

// ── Okuma satırı (pilot `.zr`) ───────────────────────────────────────────

/** Saniyelik gösterim saati (BAŞLAR → k/16 geçişi); istek atmaz. */
const useSimdi = (aktif: boolean): number => {
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    if (!aktif) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [aktif]);
  return simdi;
};

export const P09OkumaSatiri: React.FC<{ okuma: Okuma; kayitBekleniyor: boolean }> = ({ okuma, kayitBekleniyor }) => {
  const renk = useRenk();
  const suren = suruyor(okuma);
  const simdi = useSimdi(suren && !kayitBekleniyor && okuma.k < 1);
  return (
    <View testID="p09-okuma" style={[styles.satir8, styles.okumaSatiri]}>
      <SkYazi rol="rozet" renk={renk(suren ? 'veri' : 'soluk')} tekSatir>{`#${okuma.n}`}</SkYazi>
      <View style={styles.dikey2}>
        <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>{kutuMetni(okuma.ust, okuma.alt)}</SkYazi>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{kararMetni(okuma.rejim)}</SkYazi>
      </View>
      <View style={styles.esnek} />
      {suren ? (
        <View style={styles.sagDikey4}>
          <SkYazi testID="p09-okuma-durum" rol="etiket" renk={renk('soluk')} mono tekSatir>
            {kayitBekleniyor ? BOS : surenHucresi(okuma, simdi)}
          </SkYazi>
          <P09Ilerleme k={okuma.k} pencereMum={okuma.pencereMum} genislik={72} />
        </View>
      ) : <P09Rozet okuma={okuma} />}
    </View>
  );
};

export const P09BosListe: React.FC = () => {
  const renk = useRenk();
  return (
    <View testID="p09-bos" style={[styles.bos, { borderColor: renk('cizgi') }]}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p09.henuzYok')}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('soluk')} style={styles.ortala}>{t('sk.train.p09.bos')}</SkYazi>
    </View>
  );
};

// ── Kare 3 · okuma ayrıntısı ─────────────────────────────────────────────

export const P09OkumaAyrintisi: React.FC<{ okuma: Okuma; bekliyor: Bekliyor | null }> = ({ okuma, bekliyor }) => {
  const renk = useRenk();
  const suren = suruyor(okuma);
  const kayit = suren && bekliyor === 'KAYIT_BEKLENIYOR';
  const d = dogru(okuma);
  const satir = (e: string, v: string) => <KarneSatiri key={e} etiket={e} deger={v} rol="metin" />;
  return (
    <View testID="p09-ayrinti" style={[styles.kart, { backgroundColor: renk('kart') }]}>
      <View style={styles.satir8}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{`#${okuma.n} · ${t('sk.train.p09.kilitli')} ${saatMetni(okuma.lockT)}`}</SkYazi>
        <View style={styles.esnek} />
        {d !== null ? (
          <SkYazi testID="p09-dogru-yanlis" rol="rozet" renk={renk(d ? 'kazanc' : 'zarar')} tekSatir>
            {t(d ? 'sk.train.p09.dogru' : 'sk.train.p09.yanlis')}
          </SkYazi>
        ) : null}
        <P09Rozet okuma={okuma} />
      </View>
      {okuma.st === 'mixed' ? <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p09.mixedAciklama')}</SkYazi> : null}
      {satir(t('sk.train.p09.okuman'), kararMetni(okuma.rejim))}
      {satir(t('sk.train.p09.kutu'), kutuMetni(okuma.ust, okuma.alt))}
      {satir(t('sk.train.p09.kutuYuksekligi'), atrMetni(okuma.yukseklikAtr))}
      {satir(t('sk.train.p09.yonPayi'), payMetni(okuma.yonPayi))}
      {satir(t('sk.train.p09.sahteKirilim'), kayit ? BOS : sayimMetni(okuma.sahte))}
      <View style={styles.dikey4}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p09.pencere')}</SkYazi>
        <SkYazi testID="p09-pencere" rol="buyukDeger" renk={renk(sonucRolu(okuma))} mono tekSatir>
          {kayit ? BOS : `${Math.min(okuma.k, okuma.pencereMum)} / ${okuma.pencereMum}`}
        </SkYazi>
        <P09Ilerleme k={okuma.k} pencereMum={okuma.pencereMum} />
      </View>
      {satir(t(suren ? 'sk.train.p09.fiyatKutu' : 'sk.train.p09.sonKapanisKutu'), konumMetni(suren ? okuma.konum : okuma.sonKonum))}
      {satir(t('sk.train.p09.trendUst'), fiyatMetni(okuma.trendUst))}
      {satir(t('sk.train.p09.trendAlt'), fiyatMetni(okuma.trendAlt))}
      {suren && bekliyor === 'PUANLANIYOR' && okuma.k >= okuma.pencereMum ? (
        <SkYazi testID="p09-puanlaniyor" rol="satirMetni" renk={renk('amber')}>{t('sk.train.p09.puanlaniyor')}</SkYazi>
      ) : null}
    </View>
  );
};

// ── Kare 4 · kare 5 · karne ──────────────────────────────────────────────

/** Rol → tema rolü (tek tablo; P06/P07/P08 karnesiyle aynı roller). */
const KARNE_ROLU: Readonly<Record<KarneRolu, SkRol>> = { metin: 'metin', soluk: 'soluk', veri: 'veri', kazanc: 'kazanc', zarar: 'zarar', vurgu: 'vurgu' };
/** Pilot `.tablo` ızgarası (# · READ · BOX · RESULT · işaret): #, okuma ve sonuç rozetli; kutu ve işaret düz. */
const GENISLIK = [36, 72, 36, 104, 52];
const ROZETLI = new Set([0, 1, 3]);

const TabloSatiri: React.FC<{ hucreler: Hucre[]; baslik?: boolean }> = ({ hucreler, baslik }) => {
  const renk = useRenk();
  return (
    <View
      testID={baslik ? 'p09-tablo-baslik' : 'p09-tablo-satiri'}
      style={styles.satir6}
      accessible
      accessibilityLabel={hucreler.map(h => h.metin).filter(Boolean).join(', ')}
    >
      {hucreler.map((h, i) => (
        <View key={i} style={[i === 3 ? styles.esnek : { width: GENISLIK[Math.min(i, GENISLIK.length - 1)] }, i < 2 ? styles.sol : styles.sag]}>
          {!baslik && ROZETLI.has(i) && h.metin !== BOS ? (
            <SkRozet metin={h.metin} rol={KARNE_ROLU[h.rol]} />
          ) : (
            <SkYazi rol={baslik ? 'etiket' : 'satirMetni'} renk={renk(KARNE_ROLU[h.rol])} mono tekSatir>{h.metin}</SkYazi>
          )}
        </View>
      ))}
    </View>
  );
};

export const P09Karnesi: React.FC<KalipKarnesiProps> = ({ sefer, karne }) => {
  const renk = useRenk();
  const gold = typeof sefer.odul?.gold === 'number' ? sefer.odul.gold : null;
  const tk = turKarnesi(karne, gold);
  const dk = dersKarnesi(karne);
  const deger = (s: { deger: string; rol: KarneRolu }): SkRol => (s.deger === BOS ? 'soluk' : KARNE_ROLU[s.rol]);
  const seri = tk.rozet.rol === 'kazanc';
  return (
    <View testID="p09-karne" style={styles.dikey8}>
      <View testID="p09-karne-tur" style={styles.dikey4}>
        <SkYazi testID="p09-karne-baslik" rol="etiket" renk={renk('soluk')} mono tekSatir>{tk.baslik}</SkYazi>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p09.okumalarin')}</SkYazi>
        <TabloSatiri baslik hucreler={[
          { metin: '#', rol: 'soluk' }, { metin: t('sk.train.p09.okuma'), rol: 'soluk' }, { metin: t('sk.train.p09.kutu'), rol: 'soluk' },
          { metin: t('sk.train.p09.sonuc'), rol: 'soluk' }, { metin: '', rol: 'soluk' },
        ]} />
        {tk.okumalar.map((o, i) => <TabloSatiri key={i} hucreler={[o.no, o.okuma, o.kutu, o.sonuc, o.isaret]} />)}
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p09.kilitteKutuYuksekligi')}</SkYazi>
        {tk.sayilar.map(s => <KarneSatiri key={s.etiket} etiket={s.etiket} deger={s.deger} rol={deger(s)} />)}
        <View style={[styles.satir6, styles.ust4]}>
          <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p09.turKapanisi')}</SkYazi>
          <View style={styles.esnek} />
          <SkRozet testID="p09-karne-rozet" metin={tk.rozet.metin} rol={KARNE_ROLU[tk.rozet.rol]} />
        </View>
        {tk.aciklama !== null || (seri && gold !== null) ? (
          <View style={styles.satir8}>
            {tk.aciklama !== null ? (
              <SkYazi testID="p09-karne-aciklama" rol="satirMetni" renk={renk(seri ? 'metin' : 'soluk')} style={styles.esnek}>{tk.aciklama}</SkYazi>
            ) : <View style={styles.esnek} />}
            {seri && gold !== null ? <SkParaCipi deger={`+${gold}`} birim="gold" /> : null}
          </View>
        ) : null}
        <KarneSatiri etiket={t('sk.train.p09.tumTurlar')} deger={tk.tumTurlar} rol={tk.tumTurlar === BOS ? 'soluk' : 'metin'} />
      </View>
      <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />
      <View testID="p09-karne-ders" style={styles.dikey4}>
        <SkYazi testID="p09-karne-ders-baslik" rol="etiket" renk={renk('soluk')} mono tekSatir>{dk.baslik}</SkYazi>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p09.dogruOkuma')}</SkYazi>
        <SkYazi testID="p09-karne-dogru" rol="buyukDeger" renk={renk(KARNE_ROLU[dk.dogru.rol])} mono tekSatir style={styles.alt4}>{dk.dogru.metin}</SkYazi>
        {dk.sayilar.map(s => <KarneSatiri key={s.etiket} etiket={s.etiket} deger={s.deger} rol={deger(s)} />)}
        {dk.bos !== null ? <KarakterSatiri metin={dk.bos} /> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dikey2: { gap: 2 },
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  sagDikey4: { gap: 4, alignItems: 'flex-end' },
  esnek: { flex: 1 },
  sol: { alignItems: 'flex-start' },
  sag: { alignItems: 'flex-end' },
  ust4: { paddingTop: 4 },
  alt4: { paddingBottom: 4 },
  sayacHucresi: { flex: 1, gap: 2 },
  okumaSatiri: { paddingVertical: 6 },
  ray: { height: 4, borderRadius: 2, overflow: 'hidden', flexDirection: 'row' },
  kart: { gap: 8, padding: 12, borderRadius: OLCU.cipKosesi },
  bos: { alignItems: 'center', gap: 8, paddingVertical: 16, paddingHorizontal: 12, borderWidth: 1, borderStyle: 'dashed', borderRadius: 8 },
  ortala: { textAlign: 'center' },
  cizgi: { height: 1 },
});
