/**
 * 🥇 PROOF SHELF — KAZANIM SİCİLİ (`kazanimSicili` yolunun Android ekranı;
 * A-17; iOS `View/Main/Profile/ProfileSubViews/KazanimSiciliView.swift`).
 *
 * Tek bir raf, üstünde ÜÇ kaide; her kaide bir KAZANIM KANALI (LFA DROP ·
 * LEADERBOARD · EVENT). Rafa düşen her satır oyuncunun bir anını mülke
 * çeviren yazıdır: neyi, hangi kanaldan, ne zaman kazandığı.
 *
 * iOS'tan taşınan kararlar:
 *   · RAF ÜCRETSİZDİR, ÜSTÜNDEKİ SATIR DEĞİL — ekran hiçbir kapının arkasında
 *     değil; boş rafı saklamak hedefi gizlemektir.
 *   · SATILMAZ — `PURCHASED_*` · `GRANT_SUB` · `UNKNOWN` rafa düşmez
 *     (`rozetBasar`, sunucu `kazanilmisMi` aynası).
 *   · RAF CÜMLESİ (`sicil.empty.shelfFree`) kapsamı RAFTIR: bir kez, yalnız
 *     boş bir kaide varken.
 *   · NÖTR ÖZET — sahip olunan ama kazanılmamış satırlar ayrı, altınsız gövde.
 *   · Perdenin kapısı perde TAMAMEN kapandıktan sonra yürür (zamanlayıcı yok).
 *   · Ekran rota BİLMEZ: kapıyı yürütür (`kapiYolu` · `kaideKapisiYolu` → `yolYurut`).
 *
 * Kaynak: `GET /users/:id/items` (sayfalı, `envanter.servis.ts`). Okuma
 * düşerse hata cümlesi basılır; "henüz kazanılmadı" DENMEZ.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp, type ParamListBase } from '@react-navigation/native';
import { useTema } from '../../../tema';
import { SkYazi } from '../../../kabuk/SkYazi';
import { yolYurut } from '../../../kabuk/yol';
import type { SkYol } from '../../../kabuk/sozlesme';
import { DefterBasligi, DefterEkrani, SkMetin, YuzeyKarti } from '../ortak/DefterKabugu';
import { inter } from '../ortak/stil';
import { dt } from '../ortak/metin';
import { SicilKaidesi, SicilNotrOzet } from './SicilKaidesi';
import { SicilDetayPerdesi } from './SicilDetayPerdesi';
import { useAuthStore } from '../../../../store/authStore';
import { envanterOkuIfStale, useEnvanter, useEnvanterDeposu } from './envanter.servis';
import {
  SICIL_HATLARI,
  bosKaideVar,
  kaideKapisiYolu,
  kapiAcikMi,
  kapiYolu,
  kayitKapisi,
  notrAdet,
  sicilRafi,
  type KokenKapisi,
  type SicilSatiri,
} from './kazanimIzi';

export const SicilEkrani: React.FC = () => {
  const r = useTema().renk;
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const uid = useAuthStore(s => s.user?.uid);
  const esyalar = useEnvanter();
  const hata = useEnvanterDeposu(s => s.hata);
  // Hesap değişirse pencere beklenmez (`envanterOkuIfStale` sıfırlar).
  useEffect(() => {
    envanterOkuIfStale();
  }, [uid]);

  /** Raf her envanter değişiminde BİR KEZ kurulur; kaideler hazır dizi alır. */
  const raf = useMemo(() => sicilRafi(esyalar ?? []), [esyalar]);
  const bilinir = esyalar !== undefined;
  const notr = useMemo(() => (esyalar ? notrAdet(esyalar) : 0), [esyalar]);

  const [acikSatir, setAcikSatir] = useState<SicilSatiri | null>(null);
  /** Kayıt perdesi kapanırken yürütülecek kapı — zamanlayıcı DEĞİL, perdenin kapanışı tetikler. */
  const bekleyenKapi = useRef<KokenKapisi | null>(null);

  const yolaGit = useCallback(
    (yol: SkYol) => {
      yolYurut(yol, navigation);
    },
    [navigation],
  );

  /** Perde kapandı — bekleyen kapı varsa şimdi yürür (iOS `kapiyiYurut`). */
  const kapiyiYurut = useCallback(() => {
    const kapi = bekleyenKapi.current;
    if (!kapi) return;
    bekleyenKapi.current = null;
    const yol = kapiYolu(kapi);
    if (yol) yolaGit(yol);
  }, [yolaGit]);

  // Android `Modal` `onDismiss` çağırmaz: perde görünmez olduğu karede yürür.
  useEffect(() => {
    if (acikSatir === null && Platform.OS !== 'ios') kapiyiYurut();
  }, [acikSatir, kapiyiYurut]);

  /** KAYIT PERDESİNİN KAPISI — kapalı kapı (`yok`) için `null`: perde düğme ÇİZMEZ. */
  const perdeKapisi = (s: SicilSatiri | null): (() => void) | null => {
    if (!s) return null;
    const kapi = kayitKapisi(s.hat);
    if (!kapiAcikMi(kapi)) return null;
    return () => {
      bekleyenKapi.current = kapi;
      setAcikSatir(null);
    };
  };

  return (
    <DefterEkrani yol="kazanimSicili" testID="sk-defter-sicil">
      <DefterBasligi baslik={dt('sicil.title')} altBaslik={dt('sicil.subtitle')} />
      {hata !== undefined ? <YuzeyKarti testID="sicil-hata" mesaj={hata} /> : null}

      {SICIL_HATLARI.map(hat => (
        <SicilKaidesi
          key={hat}
          hat={hat}
          satirlar={raf[hat]}
          bilinir={bilinir}
          kapiyaGit={() => yolaGit(kaideKapisiYolu(hat))}
          satiraDokun={setAcikSatir}
        />
      ))}

      {/* RAF CÜMLESİ — bir kez; yalnız (okunmuş) BOŞ bir kaide varken. */}
      {bilinir && bosKaideVar(raf) ? (
        <SkMetin testID="sicil-raf-cumlesi" stil={RAF_CUMLESI} renk={r.metin} saydamlik={0.6}>
          {dt('sicil.empty.shelfFree')}
        </SkMetin>
      ) : null}

      {notr > 0 ? <SicilNotrOzet adet={notr} /> : null}

      <SkYazi testID="sicil-mantra" rol="mantra" renk={r.solukIkincil} style={styles.mantra}>
        {dt('sicil.mantra')}
      </SkYazi>
      <View style={styles.dip} />

      <SicilDetayPerdesi
        satir={acikSatir}
        kapiyaGit={perdeKapisi(acikSatir)}
        kapat={() => setAcikSatir(null)}
        kapandi={kapiyiYurut}
      />
    </DefterEkrani>
  );
};

/** `.inter(12, .regular)` · metin %60. */
const RAF_CUMLESI = inter(12, 'regular');

const styles = StyleSheet.create({
  mantra: { marginTop: 4, width: '100%' },
  dip: { height: 32 },
});
