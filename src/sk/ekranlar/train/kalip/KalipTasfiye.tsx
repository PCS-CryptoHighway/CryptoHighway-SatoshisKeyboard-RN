/**
 * TRAIN · kalıp `tasfiye` (P08) (R-7) — iOS `SKKalipTasfiye.swift` eşi (1731cd52; pilot `P08-T004-tasfiye.html` kare 1–3).
 * Web ikizi `patterns/Liquidation.tsx` (W-7).
 *
 * · Pozisyon yokken YENİ POZİSYON kutusu: yön · teminat · kaldıraç YALNIZ ders sabitlerinden (`TEMINATLAR` ·
 *   `KALDIRAC_MIN/MAX/ADIM` · varsayılanlar). BÜYÜKLÜK · LIQ · ÜCRET sunucunun önizlemesinden (S-P08 açılış dalı), yalnız
 *   seçim değişince (400 ms erteleme). OPEN kapısı: önizleme → canlı (KARAR 97) → RED → saat başı 409 → bakiye.
 *   OPEN → `POST /sefer/:id/tur {yon, kaldirac, teminat}` (Server `P08IstemciAcisSemasi`).
 * · Pozisyon açıkken satır yalnız `gorunurDurum`dan (S-P08 (a)): K/Z · mesafe · bant · ücret · ATR (kesikse söylenir) ·
 *   FONLAMA + geri sayım. `GET /sefer` 1 sn'de bir (yalnız `baglam.etkin` ve okuma hatası yokken). Kaydırıcı: sürüklerken
 *   kaldıraç önizlemesi en çok 4/sn (kısıldı · RED), bırakınca `{islem:'kaldirac'}`; RED'de karar gitmez. CLOSE tek
 *   dokunuş `{islem:'kapat'}`.
 * · Ara hâller baştan: LIQUIDATING… (`tasfiyeBekliyor`) · funding kaydı bekleniyor · saat başı 409 (OPEN 5 sn bekler +
 *   satır) · tuş meşgul.
 * · Grafik: 1h mum PERP MARK kaynağı (`/market/mark-klines`); canlı nokta `markFiyat` (spot WS değil). ENTRY veri düz +
 *   LIQ zarar kesik; kutuda LIQ önizlemesi noktalı.
 * · Kare 5 (son kapanış) karnenin tur bölümünde (`karne/kalipKarnesi` › `KALIP_TUR_BOLUMLERI.P08`), karne bölümü
 *   `KALIP_KARNELERI.P08`.
 * HESAP YOK (KARAR 61): sayılar sunucunun; bu dosya seçer, biçimler (`tasfiye/sunum.ts`), çizer.
 * SES/HAPTİK: tur açma / karar sesi oynatıcının `turAc`/`kararVer`inde; segment ve kaydırıcı adımı hafif haptik.
 */
import React from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SkYuzeyDurumu } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import type { SkRol } from '../../../ekran/tema';
import { t, tf } from '../dil';
import { guncelleSozu } from '../bicim';
import { ONIZLEME_KALICI, hataMetni, kararReddiMi, type TrainHatasi } from '../servis';
import type { Tur } from '../tipler';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import { aralik as grafikAraligi, gecikme } from '../grafik/sunum';
import type { TrainCizgisi } from '../grafik/kopru';
import { kisaAd } from '../defter/sunum';
import { grafikCizgisi, seviyeCizgisi } from './tpSlTur/P01Parcalar';
import type { KalipBaglami } from './kayit';
import { fiyatHane, usd } from './zamanaYayma/sunum';
import { P08PozisyonKutusu, P08PozisyonSatiri, useRenk } from './tasfiye/P08Parcalar';
import {
  KAYDIRICI_ONIZLEME_SN, ONIZLEME_ERTELEMESI_MS, POZISYON_TAZELEME_SN, SAAT_OTURMA_SN, acilisBeklemesi, acilisGovdesi, atrEtiketi,
  canliMi, eslesir, gorunurDurumu, ikinciKatmanAcilis, ikinciKatmanPozisyon, kaldiracGonderilir, kaldiracGovdesi, kaldiracNotu,
  kapatGovdesi, onizlemeDurumu, tasfiyeKurulumu, ucretEtiketi,
  type AcilisOnizlemesi, type Gorunur, type KaldiracNotu, type KaldiracOnizlemesi, type TasfiyeKurulumu, type Yon,
} from './tasfiye/sunum';

/** P08'de 409 MARKET_OFFLINE (`CANLI_BAYAT` · `PERP_EKSIK`) dersin kendi OFFLINE satırı (iOS `hataMetni`, iniş d1 Z3). */
export const p08HataMetni = (h: TrainHatasi): string => (h.tur === 'fiyatYok' ? t('sk.train.p08.akisYok') : hataMetni(h));
/** Reddedilen karar (400) kırmızı; ara hâller (saat başı · funding kaydı) amber; öbür 409 soluk (iOS `hataRengi`). */
export const p08HataRolu = (h: TrainHatasi): SkRol =>
  kararReddiMi(h) ? 'zarar' : h.tur === 'saatOturuyor' || h.tur === 'fundingBekliyor' ? 'amber' : 'soluk';

/** Açık ya da bekleyen tur (iOS `acikTur`). */
export const acikTurOf = (tur: Tur | null): Tur | null => (tur && (tur.durum === 'ACIK' || tur.durum === 'BEKLIYOR') ? tur : null);

/** Şerit + grafik çizgileri — yalnız sunucunun fiyatları (iOS `cizgiler`): açıkken ENTRY + LIQ (1x LONG'da çizgi yok); kutuda önizlemenin LIQ'i noktalı. */
export const p08Cizgileri = (g: Gorunur | null, o: AcilisOnizlemesi | null, renk: (r: SkRol) => string): TrainCizgisi[] => {
  const liq = t('sk.train.p08.liq');
  if (g) {
    const c = [grafikCizgisi(seviyeCizgisi('giris', g.giris), r => renk(r as SkRol))];
    if (g.tasfiyeFiyati > 0) c.push({ id: 'train.liq', fiyat: g.tasfiyeFiyati, renk: renk('zarar'), stil: 'kesik', baslik: liq });
    return c;
  }
  if (!o || o.tasfiyeFiyati === null || !(o.tasfiyeFiyati > 0)) return [];
  return [{ id: 'train.liq.onizleme', fiyat: o.tasfiyeFiyati, renk: renk('zarar'), stil: 'noktali', baslik: liq }];
};

export const KalipTasfiye: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const k = tasfiyeKurulumu(baglam.ders.sabitler);
  // İçe aktarım döngüsü: kayıt yalnız tip olarak alınır; iskelet satırı burada (tpSlTur emsali).
  return k ? <Tasfiye baglam={baglam} k={k} /> : <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;
};

const Tasfiye: React.FC<{ baglam: KalipBaglami; k: TasfiyeKurulumu }> = ({ baglam, k }) => {
  const { sefer } = baglam;
  const renk = useRenk();
  const [yon, setYon] = React.useState<Yon | null>(null);
  const [kaldirac, setKaldirac] = React.useState<number | null>(null);
  const [teminat, setTeminat] = React.useState<number | null>(null);
  const [onizleme, setOnizleme] = React.useState<AcilisOnizlemesi | null>(null);
  const [onizlemeHatasi, setOnizlemeHatasi] = React.useState<TrainHatasi | null>(null);
  const [kOnizleme, setKOnizleme] = React.useState<KaldiracOnizlemesi | null>(null);
  const [taslak, setTaslak] = React.useState<number | null>(null);
  const [surukleniyor, setSurukleniyor] = React.useState(false);
  const [sonNot, setSonNot] = React.useState<KaldiracNotu | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [saatOturuyor, setSaatOturuyor] = React.useState(false);

  // Başka sefer: eski seçim, önizleme ve satırlar düşer.
  React.useEffect(() => {
    setYon(null); setKaldirac(null); setTeminat(null); setOnizleme(null); setOnizlemeHatasi(null);
    setKOnizleme(null); setTaslak(null); setSurukleniyor(false); setSonNot(null); setKararHatasi(null); setSaatOturuyor(false);
  }, [sefer.id]);

  const acik = acikTurOf(baglam.tur);
  const acikId = acik?.id ?? null;
  const g = acik ? gorunurDurumu(acik.gorunurDurum) : null;
  const y = yon ?? 'long';
  const l = kaldirac ?? k.kaldiracVarsayilan;
  const m = teminat ?? k.teminatVarsayilan;
  const eslesen = onizleme && eslesir(onizleme, y, l, m) ? onizleme : null;
  const ucretSozu = ucretEtiketi(k);

  // §3 ders 5: arka plandan dönünce yeniden okunur (K/Z · mesafe · funding).
  const yenidenSor = baglam.yenidenSor;
  React.useEffect(() => {
    const a = AppState.addEventListener('change', s => { if (s === 'active') yenidenSor(); });
    return () => a.remove();
  }, [yenidenSor]);

  // Açılış önizlemesi: seçim değişince (400 ms ertelemeyle) bir kez; sefer açık · pozisyon yok · ekranda + önde.
  const acilisEtkin = baglam.etkin && sefer.durum === 'ACIK' && acik === null;
  const onizlemeSor = baglam.onizleme;
  React.useEffect(() => {
    if (!acilisEtkin) return;
    let iptal = false;
    const z = setTimeout(async () => {
      const s = await onizlemeSor(v => onizlemeDurumu(v), { yon: y, kaldirac: l, teminat: m });
      if (iptal) return;
      if (s.hata) { setOnizleme(null); setOnizlemeHatasi(s.hata); return; }
      setOnizleme(s.veri.dal === 'acilis' ? (s.veri as AcilisOnizlemesi) : null);
      setOnizlemeHatasi(null);
    }, ONIZLEME_ERTELEMESI_MS);
    return () => { iptal = true; clearTimeout(z); };
  }, [acilisEtkin, onizlemeSor, sefer.id, y, l, m]);

  // Saat başı 409: OPEN `SAAT_OTURMA_SN` bekler, satır görünür.
  React.useEffect(() => {
    if (!saatOturuyor) return;
    const z = setTimeout(() => setSaatOturuyor(false), SAAT_OTURMA_SN * 1000);
    return () => clearTimeout(z);
  }, [saatOturuyor]);

  // §3 ders 5: pozisyon açıkken `GET /sefer` 1 sn'de bir; okuma hatası gelince ya da arkadayken durur.
  const tazeleEtkin = acik !== null && g !== null && baglam.etkin && baglam.okumaHatasi === null;
  React.useEffect(() => {
    if (!tazeleEtkin) return;
    const id = setInterval(() => yenidenSor(), POZISYON_TAZELEME_SN * 1000);
    return () => clearInterval(id);
  }, [tazeleEtkin, yenidenSor, acikId]);

  // Tur değişince kaydırıcı satırları düşer.
  React.useEffect(() => { setTaslak(null); setKOnizleme(null); setSonNot(null); setKararHatasi(null); }, [acikId]);

  // §4 S4: sürüklerken kaldıraç önizlemesi en çok 4/sn — yalnız taslak değiştiyse sorar; bırakınca biter.
  const taslakRef = React.useRef<number | null>(null);
  taslakRef.current = taslak;
  React.useEffect(() => {
    if (!surukleniyor || acikId === null) return;
    let sorulan: number | null = null;
    let ucan = false;
    let durdu = false;
    let deneme = 0;
    let sonraki = 0;
    const id = setInterval(async () => {
      const hedef = taslakRef.current;
      if (ucan || hedef === null || hedef === sorulan || Date.now() < sonraki) return;
      ucan = true;
      const s = await onizlemeSor(v => {
        const p = onizlemeDurumu(v);
        return p && p.dal === 'kaldirac' ? p : null;
      }, { kaldirac: hedef });
      ucan = false;
      if (durdu) return;
      if (s.hata) {
        setKOnizleme(null);
        // Kalıcı hata (modül · hesap · kayıt · sefer kapalı) → biter; 429 tek tik; öteki geri çekilir (iOS `kaydiriciOnizlemesi`).
        if (ONIZLEME_KALICI.has(s.hata.tur)) { durdu = true; clearInterval(id); return; }
        deneme = s.hata.tur === 'sinirli' ? 0 : deneme + 1;
        sonraki = Date.now() + (deneme === 0 ? 0 : Math.max(KAYDIRICI_ONIZLEME_SN * 1000, gecikme(deneme, false, Math.random()) * 1000));
        return;
      }
      deneme = 0;
      sorulan = hedef;
      setKOnizleme(s.veri);
    }, KAYDIRICI_ONIZLEME_SN * 1000);
    return () => { durdu = true; clearInterval(id); };
  }, [surukleniyor, acikId, onizlemeSor]);

  const ac = async () => {
    if (mesgul) return;
    setMesgul(true);
    const h = await baglam.turAc(acilisGovdesi(y, l, m));
    setMesgul(false);
    // §3 ders 4: saat başı 409 → OPEN birkaç saniye bekler + satır (sebep satırı kutunun içinde).
    if (h?.tur === 'saatOturuyor') { setSaatOturuyor(true); setKararHatasi(null); } else setKararHatasi(h);
  };
  const kapat = async (tur: Tur) => {
    if (mesgul) return;
    setMesgul(true);
    setKararHatasi(await baglam.kararVer(tur.id, kapatGovdesi()));
    setMesgul(false);
  };
  /** Bırakınca tek karar (§4 S4); önizleme o değer için RED dediyse karar gitmez, pozisyon değişmez, not kalır. */
  const kaldiracBirak = async (tur: Tur, gd: Gorunur, hedef: number) => {
    setSurukleniyor(false);
    setSonNot(kaldiracNotu(kOnizleme, hedef));
    if (mesgul || !kaldiracGonderilir(kOnizleme, hedef, gd.kaldirac)) { setTaslak(null); return; }
    setMesgul(true);
    setKararHatasi(await baglam.kararVer(tur.id, kaldiracGovdesi(hedef)));
    setMesgul(false);
    setTaslak(null);
  };

  const karar = kararHatasi ? { metin: p08HataMetni(kararHatasi), rol: p08HataRolu(kararHatasi) } : null;
  const canliVar = g !== null && canliMi(g) && baglam.okumaHatasi === null;
  // Şerit (iniş d1 D1, KARAR 97): açıkken `gorunurDurum`dan ve canlıysa veri renginde; pozisyon yokken yalnız eşleşen önizlemeden ve SOLUK.
  const canliSon = g && canliMi(g) ? g.sonIslem : null;
  const son = g === null ? eslesen?.canli?.sonIslem ?? null : canliSon;
  const atr = g?.atr.deger ?? eslesen?.atr ?? null;
  const not = surukleniyor ? kaldiracNotu(kOnizleme, taslak) : sonNot;
  const onizlemeCizgi = surukleniyor && kOnizleme && kOnizleme.istenen === taslak ? kOnizleme.tasfiyeFiyati : null;

  return (
    <View testID="p08" style={styles.govde}>
      <View testID="p08-serit" style={styles.serit}>
        <View style={styles.satir}>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.p08.son', kisaAd(k.sembol))}</SkYazi>
          <View style={styles.esnek} />
          <SkYazi testID="p08-son" rol="buyukDeger" renk={renk(canliSon === null ? 'soluk' : 'veri')} mono tekSatir>{son === null ? '—' : fiyatHane(son, 2)}</SkYazi>
        </View>
        <View style={styles.satir}>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{atrEtiketi(k)}</SkYazi>
          <View style={styles.esnek} />
          <SkYazi testID="p08-atr" rol="satirMetni" renk={renk('metin')} mono tekSatir>{atr === null ? '—' : usd(atr)}</SkYazi>
        </View>
        {g?.atr.kesik ? <SkYuzeyDurumu testID="p08-atr-kesik" metin={t('sk.train.p08.atrKesik')} renk={renk('amber')} /> : null}
      </View>
      <TrainGrafigi
        sembol={k.taban}
        aralik={grafikAraligi(k.atrAraligi)}
        cizgiler={p08Cizgileri(g, onizleme, renk)}
        kaynak={{ tur: 'perpMark', canli: g?.markFiyat ?? null }}
      />
      {acik ? (
        g ? (
          <P08PozisyonSatiri
            sembol={k.sembol}
            g={g}
            ucretEtiketi={ucretSozu}
            kaldiracAraligi={{ min: k.kaldiracMin, max: k.kaldiracMax, adim: k.kaldiracAdim }}
            onizlemeCizgi={onizlemeCizgi}
            canliVar={canliVar}
            kaldiracTaslak={taslak}
            not={not}
            mesgul={mesgul}
            karar={karar}
            bilgiCanli={ikinciKatmanPozisyon(g, canliVar, k)}
            kaldiracDegisiyor={v => { if (!surukleniyor) setSonNot(null); setSurukleniyor(true); setTaslak(v); }}
            kaldiracBirakildi={v => { kaldiracBirak(acik, g, v); }}
            kapat={() => { kapat(acik); }}
          />
        ) : (
          // İniş d1 Z1: açık tur var ama görünür durum çözülemedi → kutu çizilmez (OPEN 400 verirdi); iskelet + karar satırı.
          <>
            <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />
            {karar ? <SkYuzeyDurumu testID="p08-karar" metin={karar.metin} renk={renk(karar.rol)} /> : null}
          </>
        )
      ) : sefer.durum === 'ACIK' ? (
        <P08PozisyonKutusu
          taban={k.taban}
          teminatlar={k.teminatlar}
          kaldiracAraligi={{ min: k.kaldiracMin, max: k.kaldiracMax, adim: k.kaldiracAdim }}
          ucretEtiketi={ucretSozu}
          yon={y}
          kaldirac={l}
          teminat={m}
          onizleme={eslesen}
          bekleme={acilisBeklemesi(eslesen, saatOturuyor)}
          mesgul={mesgul}
          onizlemeNotu={onizlemeHatasi ? hataMetni(onizlemeHatasi) : null}
          karar={karar}
          bilgiCanli={eslesen ? ikinciKatmanAcilis(eslesen, k) : []}
          yonSec={setYon}
          teminatSec={setTeminat}
          kaldiracDegisiyor={setKaldirac}
          kaldiracBirakildi={setKaldirac}
          ac={() => { ac(); }}
        />
      ) : karar ? (
        <SkYuzeyDurumu testID="p08-karar" metin={karar.metin} renk={renk(karar.rol)} />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  govde: { gap: 12 },
  serit: { gap: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
});
