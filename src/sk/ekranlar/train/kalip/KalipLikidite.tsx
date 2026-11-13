/**
 * TRAIN · kalıp `likidite` (P07) (R-6) — iOS `SKKalipLikidite.swift` eşi (1731cd52); pilot `P07-A017-likidite.html` kare 2.
 *
 * Pariteleri SUNUCU seçer: oyuncu turu açar (`POST /sefer/:id/tur`, gövde `{}`), tur BEKLIYOR gelir. Sütun sırası YALNIZ
 * `gorunurDurum.sira` (karışık gösterim sırası; grup sırası cevabı sızdırır — `Tur.sembol` okunmaz). Merdivenler sunucunun
 * önizlemesinden (S-P07 (b), `YENILEME_TUR_MS`'de bir, yalnız ekranda + öndeyken — `baglam.etkin`); istemci defter toplamaz,
 * ölçek seçmez (KARAR 61 · T1). Tahmin yalnız sunucunun `merdiven` basamaklarından; üç tahmin girilmeden LOCK bekler; bir
 * paritenin defteri yoksa LOCK bekler + sebep satırı (KARAR 97). LOCK → `POST /tur/:id/karar {tahminler}`; istek sürerken
 * sayaç (kilit anı + `KILIT_SN`), sonra tur ACIK ise sunucunun `dolumEnErkenMs`ine sayar, 0'da sonuç gelmediyse «READING THE
 * BOOK…». ACIK'ta `GET /sefer` 1 sn'de bir en çok `DOLUM_YOKLAMA_SINIRI` kez (`baglam.yenidenSor`). KAPANDI → karnenin tur
 * bölümünde kare 3/4 (`TrainKarne` › `P07TurBolumu`); VOID → tek satır + NEXT ROUND. Defteri gelmeyen parite OFFLINE.
 * SES: tur aç / karar oynatıcının `turAc` / `kararVer`inde; burada yalnız merdiven dokunuşu ve ▲▼ `light` haptiği.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkYuzeyDurumu } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { sayiMetni, seciliParaDili } from '../../../sayi/sayi';
import { cogulTf, t, tf } from '../dil';
import { guncelleSozu } from '../bicim';
import { dersle, hataMetni, onizlemeRitmi, type TrainHatasi } from '../servis';
import type { Tur } from '../tipler';
import { onizlemeEtiketle } from '../tipler/likidite';
import type { LikiditeOnizlemeDto } from '../sozlesme/sunucu';
import * as S from '../likidite/sunum';
import { SayacOrtusu, TahminSutunu } from './DefterMerdiveni';
import type { KalipBaglami } from './kayit';

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** Turun görünür durumu yalnız BEKLIYOR/ACIK iken tanıma ekranıdır. */
export const tanimaTuru = (tur: Tur | null) => {
  if (!tur || (tur.durum !== 'BEKLIYOR' && tur.durum !== 'ACIK')) return null;
  const g = S.gorunurOku(tur.gorunurDurum);
  return g ? { tur, g } : null;
};

export const KalipLikidite: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const k = S.kurulum(baglam.ders.sabitler);
  // Kalıp kaydının yedeğiyle aynı satır ve kimlik (kayda döngüsel içe aktarım yok — tpSlTur emsali).
  if (!k) return <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;
  const tn = tanimaTuru(baglam.tur);
  return tn ? <Tanima key={tn.tur.id} baglam={baglam} k={k} tur={tn.tur} /> : <TurBasi baglam={baglam} k={k} />;
};

const Baslik: React.FC<{ k: S.Kurulum }> = ({ k }) => {
  const renk = useRenk();
  return (
    <View style={styles.dikey4}>
      <SkYazi testID="p07-baslik" rol="kartBasligi" renk={renk('metin')} tekSatir>{tf('sk.train.p07.baslik', sayiMetni(k.tutar, seciliParaDili(), { min: 0, max: 0 }))}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('metin')}>{t('sk.train.p07.alt')}</SkYazi>
    </View>
  );
};

/** Tur yok / bitti: PLAY ROUND · NEXT ROUND; VOID tek satır. */
const TurBasi: React.FC<{ baglam: KalipBaglami; k: S.Kurulum }> = ({ baglam, k }) => {
  const renk = useRenk();
  const [mesgul, setMesgul] = React.useState(false);
  const [hata, setHata] = React.useState<TrainHatasi | null>(null);
  const ac = async () => {
    if (mesgul) return;
    setMesgul(true);
    const h = await baglam.turAc({});
    setHata(h ? dersle(h, baglam.ders) : null);
    setMesgul(false);
  };
  return (
    <View testID="kalip-p07" style={styles.dikey12}>
      <Baslik k={k} />
      {baglam.tur?.durum === 'VOID' ? <SkYuzeyDurumu testID="p07-void" metin={t('sk.train.p07.void')} renk={renk('amber')} /> : null}
      {baglam.sefer.durum === 'ACIK' ? (
        <>
          {hata ? <SkYuzeyDurumu testID="p07-hata" metin={hataMetni(hata)} renk={renk('zarar')} /> : null}
          <SkAksiyonTusu testID="p07-oyna" bicim="birincil" asgariYukseklik={52} acik={!mesgul}
            etiket={baglam.tur === null ? t('sk.train.p07.oyna') : t('sk.train.p07.sonraki')} basildi={() => { ac().catch(() => undefined); }} />
        </>
      ) : null}
    </View>
  );
};

/** Kare 2 · tanıma turu. */
const Tanima: React.FC<{ baglam: KalipBaglami; k: S.Kurulum; tur: Tur }> = ({ baglam, k, tur }) => {
  const renk = useRenk();
  const g = S.gorunurOku(tur.gorunurDurum)!;
  const [tahminler, setTahminler] = React.useState<Record<string, number>>(() => S.tahminHafizasi.oku(tur.id));
  const [onizleme, setOnizleme] = React.useState<LikiditeOnizlemeDto | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [hata, setHata] = React.useState<TrainHatasi | null>(null);
  const [kilitAniMs, setKilitAniMs] = React.useState<number | null>(null);
  const tahminAsamasi = tur.durum === 'BEKLIYOR' && g.asama === 'tahmin';
  const gosterilen = tahminAsamasi ? tahminler : (g.tahminler ?? {});
  const defterVar = new Set((onizleme?.pariteler ?? []).filter(p => p.defter).map(p => p.sembol));
  const bekleme = S.bekleme(g.sira, gosterilen, defterVar, g.merdiven);
  const onizlemeEtkin = tahminAsamasi && baglam.etkin && kilitAniMs === null && baglam.sefer.durum === 'ACIK';
  const dolumEtkin = !tahminAsamasi && baglam.etkin && baglam.okumaHatasi === null;

  // Önizleme ritmi (`YENILEME_TUR_MS`); 409 WINDOW_CLOSED = tur kilitlendi → döngü biter, defter silinmez, OFFLINE denmez.
  const onizlemeSor = baglam.onizleme;
  React.useEffect(() => {
    if (!onizlemeEtkin) return;
    let durdur: (() => void) | null = null;
    durdur = onizlemeRitmi<LikiditeOnizlemeDto>({
      sor: () => onizlemeSor(v => { const e = onizlemeEtiketle('P07', v); return e ? e.veri : null; }),
      yaz: s => {
        if (!s.hata) { setOnizleme(s.veri); return; }
        if (s.hata.tur === 'pencereKapali') { durdur?.(); return; }
        setOnizleme(null);
      },
      bekle: () => k.yenilemeMs,
    });
    return () => durdur?.();
  }, [onizlemeEtkin, onizlemeSor, k.yenilemeMs, tur.id]);

  // Kilitten sonra dolum yoklaması: 1 sn'de bir, en çok `DOLUM_YOKLAMA_SINIRI` kez; okuma hatasında / arkada durur.
  const yenidenSor = baglam.yenidenSor;
  React.useEffect(() => {
    if (!dolumEtkin) return;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      if (n > S.DOLUM_YOKLAMA_SINIRI) { clearInterval(id); return; }
      yenidenSor();
    }, 1000);
    return () => clearInterval(id);
  }, [dolumEtkin, yenidenSor, tur.id]);

  const sec = (s: string, b: number) => {
    setTahminler(o => {
      const y = { ...o, [s]: b };
      S.tahminHafizasi.yaz(tur.id, y);
      return y;
    });
  };
  const kilitle = async () => {
    const govde = S.kilitGovdesi(g.sira, tahminler, g.merdiven);
    if (mesgul || !govde) return;
    setMesgul(true);
    setKilitAniMs(Date.now());
    const h = await baglam.kararVer(tur.id, { tahminler: govde });
    setKilitAniMs(null);
    setMesgul(false);
    setHata(h ? dersle(h, baglam.ders) : null);
    if (!h) S.tahminHafizasi.sil(tur.id);
  };
  const hedef = kilitAniMs !== null ? S.yerelHedefMs(kilitAniMs, k.kilitSn) : !tahminAsamasi ? g.dolumEnErkenMs : null;

  return (
    <View testID="kalip-p07" style={styles.dikey8}>
      <Baslik k={k} />
      <View style={styles.sutunlar}>
        {g.sira.map(s => (
          <TahminSutunu key={s} sembol={s} parite={onizleme?.pariteler.find(p => p.sembol === s) ?? null} olcek={onizleme?.olcek ?? null}
            merdiven={g.merdiven} tahmin={gosterilen[s] ?? null} acik={tahminAsamasi && !mesgul} sec={b => sec(s, b)} />
        ))}
      </View>
      <SkYazi rol="satirMetni" renk={renk('soluk')}>{tf('sk.train.p07.merdivenNotu', sayiMetni(k.tutar, seciliParaDili(), { min: 0, max: 0 }))}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p07.ipucu')}</SkYazi>
      {hata ? <SkYuzeyDurumu testID="p07-hata" metin={hataMetni(hata)} renk={renk('zarar')} /> : null}
      {tahminAsamasi && kilitAniMs === null ? (
        <>
          <SkAksiyonTusu testID="p07-kilitle" bicim="birincil" asgariYukseklik={52} acik={bekleme === null && !mesgul}
            etiket={bekleme === 'eksikTahmin' ? cogulTf('sk.train.p07.tahminGir', g.sira.length, String(g.sira.length)) : t('sk.train.p07.kilitle')}
            basildi={() => { kilitle().catch(() => undefined); }} />
          {bekleme === 'cevrimdisi' ? <SkYuzeyDurumu testID="p07-cevrimdisi" metin={t('sk.train.p07.cevrimdisi')} renk={renk('amber')} /> : null}
        </>
      ) : (
        <SkAksiyonTusu testID="p07-satiliyor" bicim="birincil" asgariYukseklik={52} acik={false} etiket={t('sk.train.p07.satiliyor')} basildi={() => undefined} />
      )}
      {hedef !== null ? <SayacOrtusu hedefMs={hedef} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  dikey4: { gap: 4 },
  dikey8: { gap: 8 },
  dikey12: { gap: 12 },
  sutunlar: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
});
