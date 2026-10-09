/**
 * SK › STREAK sayfası (sk-rn-sk-streak; iOS 9a1a34fe `SK/Ekranlar/SKStreakKoku.swift`;
 * 2. dilim sk-rn-streak-2 ← iOS `sk-streak-2` 67889f23).
 *
 * M0 `streak` rotası (SK › Streak & Quests; prototip `Streak.tsx`): SK dünyasında üst
 * çubuk 🔥 ve çekmece MORE · SK STREAK buraya gelir. CH'nin Streak Protocol ekranı
 * (`StreakHubEkrani`, M0 `ch-streak`) Pro rayı STREAK çipinde AYNEN kalır — iki ekran,
 * iki kapı (plan K1; nöbet `tools/nobet/sk_streak.py`).
 *
 * SIRA (M0, telefona dizilmiş): alev → DAILY STREAK ⓘ → Day N → tutma cümlesi →
 * council satırı → YOUR FIRST STEPS (GET /sk/path `all`) → DAILY GOLD (GET /sk/streak +
 * claim) → LAST 28 DAYS (GET /sk/streak `days`) → MILESTONES → görev şeridi (`QuestStrip`,
 * Activity ile aynı bileşen) → THE FIRST WEEK (GET /sk/path `week`) → NOTIFICATIONS.
 * 28 gün ve ilk hafta YALNIZ sunucu alanından; istemci gün türetmez (nöbet K8). `kept`/`done`
 * null = ölçülemedi → "—" kutusu / "not counted" satırı; "kaçırıldı" diye çizilmez. Alan
 * gelmezse (eski sunucu) ya da 28 gün değilse blok yok.
 *
 * SAYI: her sayı sunucunun (`currentStreak` · `todayCounted` · `goldToday` ·
 * `claimedToday` · `milestones` · `progress`). Okunmadıysa "—", bayrak kapalıysa
 * "NOT OPEN ON THIS SERVER", ağ yoksa OFFLINE. Gold kutuları `goldPenceresi`
 * (sunucunun `streakGold`u ile aynı kaynak) — görünümde formül yok.
 *
 * METİN: iOS `SKIlerleme.strings` anahtarları birebir (`ilerleme.*`, `locales`); değerler
 * iOS biçiminde (`%d` · `%@`), `iT` sırayla doldurur. Adım başlık/gövdesi SUNUCUNUN
 * (Accept-Language) — veri, çevrilecek nesir değil.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import i18next from 'i18next';
import { EkranKabugu } from './ortak';
import { IlerlemeIkon } from './ikon';
import { SezonIkon, saydam } from '../sezon/parcalar';
import { DayClock } from './kurallar';
import { alevOlcegi, goldPenceresi, seriHali } from './seriCumlesi';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../ekran/SkYuzey';
import { renkCozucu, useSkTemaAdi, type RenkFn } from '../../ekran/tema';
import { SkYazi } from '../../kabuk/SkYazi';
import { skT } from '../../kabuk/dil';
import { his } from '../../kabuk/his';
import { yolAdi, type SkYol } from '../../kabuk/sozlesme';
import { yolYurut } from '../../kabuk/yol';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { SkHesapBaglaSheet } from '../../hesap/SkHesapBaglaSheet';
import { SifirYasasi } from '../../sifir/sifir';
import { tamSayiMetni, seciliParaDili } from '../../sayi/sayi';
import { tT } from '../../terminal/dil';
import { yay } from '../../tema/roller';
import { HAREKET_IOS } from '../../tema/tokens';
import { izinDurumu, type IzinDurumu } from '../ayarlar/bildirimIzni';
import QuestStrip from '../../../screens/ActivityScreen/components/QuestStrip';
import { useSkIlerleme } from '../../../store/skIlerlemeStore';
import { GUN_SAYISI } from '../../../services/skIlerleme/skIlerleme.service';
import type { GunKaydi, HaftaSatiri, IlerlemeHali, SeriDurumu, SeriTasi, TalepHatasi, YolAdimi } from '../../../services/skIlerleme/skIlerleme.service';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

/** iOS biçimli değer (`%d` · `%@` sırayla, `%N$d` · `%N$@` konumla — Blok 164b) → doldurulmuş metin. */
export const iT = (anahtar: string, ...a: Array<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(String(i18next.t(anahtar as never)), a, i18next.language ?? 'en').replace(
    /%(?:(\d+)\$)?(d|@)/g,
    (_, konum: string | undefined) => String(a[konum ? Number(konum) - 1 : sira++] ?? ''),
  );
};

/** iOS `SKM3KokDurumu` — veri yokken tek satır (SkBosKok ile aynı anahtarlar). */
const durumMetni = (h: IlerlemeHali<unknown>): string | undefined => {
  switch (h.tur) {
    case 'soruluyor':
      return skT('sk.m3.durum.soruluyor', 'CONNECTING…');
    case 'offline':
      return skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED');
    case 'kapali':
      return skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
    default:
      return undefined;
  }
};

const hataMetni = (h: TalepHatasi): string => {
  switch (h) {
    case 'gunKapandi':
      return iT('ilerleme.hata.gunKapandi');
    case 'oynanmadi':
      return iT('ilerleme.hata.oynanmadi');
    case 'zatenAlindi':
      return iT('ilerleme.hata.zatenAlindi');
    case 'kapali':
      return skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
    case 'hesapGerekli':
      return tT('sk.terminal.hata.hesapBagla');
    default:
      return iT('ilerleme.hata.ulasilamadi');
  }
};

/** Sunucunun web rotası → bugün var olan SK yolu (iOS `SKStreakKoku.yol(_:)`). Eşleşmeyen rota kapı taşımaz. */
const ROTA_YOLU: ReadonlyArray<[string, SkYol]> = [
  ['/arcade', 'arcade'],
  ['/forge', 'quantumForge'],
  ['/packs', 'skPacks'],
  ['/merge-fall', 'mergeFall'],
  ['/arena/duel', 'arenaDuel'],
  ['/arena/royale', 'arenaRoyale'],
  ['/lfa', 'lfa'],
  ['/manipulation', 'manipulation'],
  ['/leaderboards', 'skBoards'],
];
export const rotaYolu = (rota: string | null): SkYol | undefined =>
  rota ? ROTA_YOLU.find(([on]) => rota.startsWith(on))?.[1] : undefined;

type Nav = NavigationProp<Record<string, object | undefined>>;
type P = { r: RenkFn };

// ── Alev ───────────────────────────────────────────────────────────────────

/** Prototip `Streak.tsx:32` log10 ölçeği; hareket iOS `RDLMotion.panel` yayı; azaltılmış harekette anlık. */
const Alev: React.FC<P & { gun: number | undefined }> = ({ r, gun }) => {
  const canli = gun !== undefined && gun > 0;
  const hedef = canli ? alevOlcegi(gun) : 1;
  const olcek = useRef(new Animated.Value(hedef)).current;
  const [az, setAz] = useState(false);
  useEffect(() => {
    let acik = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(v => {
        if (acik) setAz(v);
      })
      .catch(() => undefined);
    return () => {
      acik = false;
    };
  }, []);
  useEffect(() => {
    if (az) {
      olcek.setValue(hedef);
      return;
    }
    Animated.spring(olcek, { toValue: hedef, ...yay(HAREKET_IOS.yay.panel), useNativeDriver: true }).start();
  }, [az, hedef, olcek]);
  return (
    <View testID="sk-streak-alev" style={stiller.alev} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ transform: [{ scale: olcek }] }}>
        <IlerlemeIkon ad="flame.fill" boy={44} renk={canli ? r('zarar', '') : r('soluk', '')} />
      </Animated.View>
    </View>
  );
};

// ── Etiket · gün · cümle · council ─────────────────────────────────────────

const EtiketSatiri: React.FC<P> = ({ r }) => (
  <View testID="sk-streak-etiket" style={stiller.etiket}>
    <SkYazi rol="etiket" renk={r('soluk', '')} tekSatir>
      {iT('ilerleme.streak.etiket')}
    </SkYazi>
    <SkBilgiDugmesi kimlik="streak.page" />
  </View>
);

const GunBasligi: React.FC<P & { seri: SeriDurumu | undefined }> = ({ r, seri }) => (
  <SkYazi testID="sk-streak-gun" rol="sonucDegeri" renk={r('amber', '')} tekSatir mono>
    {/* Okunmadı — sayı da sıfır sözü de yok. */}
    {seri ? iT('ilerleme.streak.gun', seri.currentStreak) : SifirYasasi.unknownTight}
  </SkYazi>
);

/** Geri sayım yaprağı: yalnız `koru` hâlinde, saniyede bir (iOS `TimelineView(.countdown)`). */
const KoruCumlesi: React.FC<P> = ({ r }) => {
  const [simdi, setSimdi] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setSimdi(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <SkYazi rol="satirMetni" renk={r('amber', '')} mono>
      {iT('ilerleme.cumle.koru', DayClock.localResetClock(simdi), DayClock.countdownText(simdi))}
    </SkYazi>
  );
};

/** Üç hâl, tek satır (iOS `SKSeriCumlesi`); okunmadıysa cümle yerine durum satırı. */
const TutmaCumlesi: React.FC<P & { seriHal: IlerlemeHali<SeriDurumu> }> = ({ r, seriHal }) => {
  const s = seriHal.tur === 'hazir' ? seriHal.veri : undefined;
  const hal = seriHali(s?.currentStreak, s?.todayCounted);
  let govde: React.ReactNode = null;
  if (hal.tur === 'okunmadi') {
    const d = durumMetni(seriHal);
    govde = d ? <SkYuzeyDurumu metin={d} /> : null;
  } else if (hal.tur === 'tutuldu') {
    govde = (
      <SkYazi rol="satirMetni" renk={r('veri', '')}>
        {iT('ilerleme.cumle.tutuldu', hal.yarinGold)}
      </SkYazi>
    );
  } else if (hal.tur === 'basla') {
    govde = (
      <SkYazi rol="satirMetni" renk={r('amber', '')}>
        {iT('ilerleme.cumle.basla')}
      </SkYazi>
    );
  } else {
    govde = <KoruCumlesi r={r} />;
  }
  return <View testID="sk-streak-cumle">{govde}</View>;
};

const CouncilSatiri: React.FC<P & { git: (y: SkYol) => void }> = ({ r, git }) => (
  <Pressable
    testID="sk-streak-council"
    accessibilityRole="button"
    onPress={() => {
      his(); // iOS SKStreakKoku: hapticFeedback()
      git('council');
    }}
    style={stiller.council}
  >
    <SkYazi rol="satirMetni" renk={r('soluk', '')} style={stiller.esnek}>
      {iT('ilerleme.cumle.council')}
    </SkYazi>
    <IlerlemeIkon ad="chevron.right" boy={10} renk={r('soluk', '')} />
  </Pressable>
);

// ── İlk adımlar (GET /sk/path) ─────────────────────────────────────────────

/** M0 satırı: "N." · (✓) başlık · gövde · TRY 5 MIN / rota. Biten satır %70 (M0 `opacity-70`). */
const AdimSatiri: React.FC<P & { adim: YolAdimi; sira: number; git: (y: SkYol) => void; dene: (k: string) => void }> = ({ r, adim, sira, git, dene }) => {
  const hedef = rotaYolu(adim.route);
  const baslikRengi = adim.done ? r('veri', '') : adim.current ? r('metin', '') : r('soluk', '');
  return (
    <View testID="sk-streak-adim" style={[stiller.adim, adim.done ? stiller.adimBitti : null]}>
      <SkYazi rol="satir" renk={adim.current ? r('vurgu', '') : r('solukIkincil', '')} style={stiller.adimSira} tekSatir mono>
        {`${sira}.`}
      </SkYazi>
      <View style={stiller.esnek}>
        <View style={stiller.adimBaslik}>
          {adim.done ? (
            <SkYazi rol="dugme" renk={baslikRengi}>
              ✓
            </SkYazi>
          ) : null}
          <SkYazi rol="dugme" renk={baslikRengi} tekSatir style={stiller.esnek}>
            {adim.title}
          </SkYazi>
        </View>
        <SkYazi rol="satirMetni" renk={r('solukIkincil', '')} numberOfLines={2}>
          {adim.body}
        </SkYazi>
      </View>
      {adim.replay ? (
        <Pressable
          testID="sk-streak-adim-dene"
          accessibilityRole="button"
          onPress={() => {
            his('light');
            dene(adim.replay as string);
          }}
          style={[stiller.dene, { borderColor: r('vurgu', '', 0.6) }]}
        >
          <SkYazi rol="rozet" renk={r('vurgu', '')} tekSatir>
            {iT('ilerleme.adimlar.dene')}
          </SkYazi>
        </Pressable>
      ) : hedef ? (
        <Pressable
          testID={`sk-streak-adim-git-${adim.id}`}
          accessibilityRole="button"
          accessibilityLabel={adim.title}
          onPress={() => {
            his('light');
            git(hedef);
          }}
          style={stiller.hedef}
        >
          <IlerlemeIkon ad="chevron.right" boy={10} renk={r('soluk', '')} />
        </Pressable>
      ) : null}
    </View>
  );
};

/** Rehber bitti — tek boş-durum reçetesi: glif · başlık + sebep · kapı (DAILY QUESTS). */
const AdimlarBitti: React.FC<P & { git: (y: SkYol) => void }> = ({ r, git }) => (
  <View style={stiller.bitti}>
    <View style={stiller.satir}>
      <SkYazi rol="satirMetni" renk={r('veri', '')}>✓</SkYazi>
      <SkYazi rol="satirMetni" renk={r('metin', '')} style={stiller.esnek}>
        {iT('ilerleme.adimlar.bitti')}
      </SkYazi>
    </View>
    <SkYazi rol="satirMetni" renk={r('soluk', '')}>
      {iT('ilerleme.adimlar.bitti.sebep')}
    </SkYazi>
    <Pressable
      testID="sk-streak-adimlar-bitti-kapi"
      accessibilityRole="button"
      onPress={() => {
        his(); // iOS SKStreakKoku: hapticFeedback()
        git('dailyQuests');
      }}
      style={stiller.kapi}
    >
      <SkYazi rol="rozet" renk={r('vurgu', '')} tekSatir>
        {iT('ilerleme.adimlar.bitti.kapi')}
      </SkYazi>
      <IlerlemeIkon ad="chevron.right" boy={10} renk={r('vurgu', '')} />
    </Pressable>
  </View>
);

/** M0 YOUR FIRST STEPS: tam liste (`all`, numaralı, biten ✓). Eski sunucu `all` göndermez →
 *  pencere (`steps`, en çok 3). Sayı hep `progress`; "15" yazılmaz. */
const IlkAdimlar: React.FC<P & { git: (y: SkYol) => void }> = ({ r, git }) => {
  const yolHal = useSkIlerleme(d => d.yol);
  const tekrarla = useSkIlerleme(d => d.tekrarla);
  const tekrarHatasi = useSkIlerleme(d => d.tekrarHatasi);
  const y = yolHal.tur === 'hazir' ? yolHal.veri : undefined;
  const d = durumMetni(yolHal);
  const liste = y ? y.all ?? y.steps : [];
  const hepsiBitti = y !== undefined && y.progress.total > 0 && y.progress.done >= y.progress.total;
  const rozet = y ? (
    <SkRozet metin={iT('ilerleme.adimlar.ilerleme', y.progress.done, y.progress.total)} rol="veri" bicim="ciplak" />
  ) : undefined;
  return (
    <SkYuzeyKarti testID="sk-streak-adimlar" baslik={iT('ilerleme.adimlar.baslik')} bilgi="trial.path" rozet={rozet}>
      {d ? <SkYuzeyDurumu metin={d} /> : null}
      {y && liste.length === 0 ? (
        y.progress.total > 0 ? <AdimlarBitti r={r} git={git} /> : <SkYuzeyDurumu metin={iT('ilerleme.adimlar.yok')} />
      ) : null}
      {y && liste.length > 0 ? (
        <View style={stiller.liste}>
          {liste.map((adim, i) => (
            <AdimSatiri key={adim.id} r={r} adim={adim} sira={i + 1} git={git} dene={k => tekrarla(k).catch(() => undefined)} />
          ))}
          {hepsiBitti ? <AdimlarBitti r={r} git={git} /> : null}
          {tekrarHatasi ? <SkYuzeyDurumu metin={hataMetni(tekrarHatasi)} renk={r('amber', '')} /> : null}
        </View>
      ) : null}
    </SkYuzeyKarti>
  );
};

// ── Günlük gold (GET /sk/streak · POST /sk/streak/claim) ───────────────────

const ClaimSatiri: React.FC<P & { s: SeriDurumu }> = ({ r, s }) => {
  const talepEt = useSkIlerleme(d => d.talepEt);
  const talepSuruyor = useSkIlerleme(d => d.talepSuruyor);
  const talepHatasi = useSkIlerleme(d => d.talepHatasi);
  const hesapBaglaAc = useSkIlerleme(d => d.hesapBaglaAc);
  let ust: React.ReactNode;
  if (s.claimedToday) {
    ust = <SkRozet metin={iT('ilerleme.gold.alindi')} rol="veri" nokta />;
  } else if (!s.todayCounted) {
    ust = <SkYuzeyDurumu metin={iT('ilerleme.gold.oyna')} />;
  } else {
    ust = (
      <SkAksiyonTusu
        testID="sk-streak-gold-al"
        etiket={iT('ilerleme.gold.al', s.goldToday)}
        renk={r('amber', '')}
        asgariYukseklik={44}
        acik={!talepSuruyor}
        basildi={() => {
          his('medium');
          talepEt().catch(() => undefined);
        }}
      />
    );
  }
  return (
    <>
      {ust}
      {talepHatasi === 'hesapGerekli' ? (
        // KARAR 53 (d/e): şart emekten önce, tek satır; seri yine sayar. Metin Server aynası.
        <Pressable
          testID="sk-odul-duvari-streak"
          accessibilityRole="button"
          onPress={() => {
            his(); // iOS SKOdulDuvari: hapticFeedback()
            hesapBaglaAc();
          }}
          // iOS `SKOdulDuvari`: `ScaleButtonStyle` (0.95) · çerçeve amber %60 · ikon · tek metin · ›.
          style={({ pressed }) => [stiller.duvar, { borderColor: saydam(r('amber', ''), 0.6), transform: [{ scale: pressed ? 0.95 : 1 }] }]}
        >
          <SezonIkon ad="person.crop.circle.badge.exclamationmark" boy={14} renk={r('amber', '')} />
          <SkYazi rol="satirMetni" renk={r('amber', '')} style={stiller.esnek}>
            {hataMetni('hesapGerekli')}
          </SkYazi>
          <IlerlemeIkon ad="chevron.right" boy={10} renk={r('amber', '')} />
        </Pressable>
      ) : talepHatasi ? (
        <SkYuzeyDurumu metin={hataMetni(talepHatasi)} renk={r('amber', '')} />
      ) : null}
    </>
  );
};

const GunlukGold: React.FC<P & { seriHal: IlerlemeHali<SeriDurumu> }> = ({ r, seriHal }) => {
  const d = durumMetni(seriHal);
  const s = seriHal.tur === 'hazir' ? seriHal.veri : undefined;
  const dil = seciliParaDili();
  return (
    <SkYuzeyKarti testID="sk-streak-gold" baslik={iT('ilerleme.gold.baslik')} bilgi="streak.gold">
      {d ? <SkYuzeyDurumu metin={d} /> : null}
      {s ? (
        <View style={stiller.liste}>
          <View style={stiller.kutular}>
            {goldPenceresi(s.currentStreak, s.todayCounted).map(k => (
              <View
                key={k.gun}
                testID="sk-streak-gold-kutu"
                style={[stiller.kutu, k.dolu ? { borderColor: r('amber', ''), backgroundColor: r('girdi', '') } : { borderColor: r('cizgi', '') }]}
              >
                <SkYazi rol="satir" renk={r('soluk', '')} tekSatir>
                  {iT('ilerleme.gold.gun', k.gun)}
                </SkYazi>
                <SkYazi rol="buyukDeger" renk={r('amber', '')} tekSatir mono>
                  {tamSayiMetni(k.gold, dil)}
                </SkYazi>
              </View>
            ))}
          </View>
          <ClaimSatiri r={r} s={s} />
          <SkYazi rol="satirMetni" renk={r('solukIkincil', '')}>
            {iT('ilerleme.gold.dipnot')}
          </SkYazi>
        </View>
      ) : null}
    </SkYuzeyKarti>
  );
};

// ── Son 28 gün (GET /sk/streak `days`) ─────────────────────────────────────

type GunHali = 'tutuldu' | 'tutulmadi' | 'olculmedi';
/** Sunucunun `kept`i olduğu gibi: null "tutulmadı"ya katılmaz. */
const gunHali = (kept: boolean | null): GunHali => {
  switch (kept) {
    case true:
      return 'tutuldu';
    case false:
      return 'tutulmadi';
    case null:
      return 'olculmedi';
  }
};

/** Kutu: true yanık (M0 `border-amber bg-amber/60`) · false sönük · null "—"; son kutu bugün çerçevesi. */
const GunKutusu: React.FC<P & { gun: GunKaydi; bugun: boolean }> = ({ r, gun, bugun }) => {
  const hal = gunHali(gun.kept);
  const cerceve = bugun ? r('amber', '', 0.5) : r('cizgi', '');
  return (
    <View
      testID={`sk-streak-gun-${hal}${bugun ? '-bugun' : ''}`}
      style={[
        stiller.gunKutusu,
        hal === 'tutuldu' ? { borderColor: r('amber', ''), backgroundColor: r('amber', '', 0.6) } : { borderColor: cerceve },
      ]}
    >
      {hal === 'olculmedi' ? (
        <SkYazi rol="satir" renk={r('solukIkincil', '')} tekSatir>
          {SifirYasasi.unknownTight}
        </SkYazi>
      ) : null}
    </View>
  );
};

/** 7 sütun × 4 satır, eskiden yeniye. Erişilebilirlik: tek öğe, üç hâl ayrı sayılır. */
const Takvim: React.FC<P & { gunler: GunKaydi[]; daysSince: string | null | undefined }> = ({ r, gunler, daysSince }) => {
  const sayim = { tutuldu: 0, tutulmadi: 0, olculmedi: 0 };
  for (const g of gunler) sayim[gunHali(g.kept)] += 1;
  const satirlar: GunKaydi[][] = [];
  for (let i = 0; i < gunler.length; i += 7) satirlar.push(gunler.slice(i, i + 7));
  const son = gunler[gunler.length - 1]?.day;
  return (
    <View style={stiller.takvim}>
      <View
        testID="sk-streak-takvim-izgara"
        accessible
        accessibilityLabel={iT('ilerleme.takvim.baslik')}
        accessibilityValue={{ text: iT('ilerleme.takvim.ozet', sayim.tutuldu, sayim.tutulmadi, sayim.olculmedi) }}
        style={stiller.izgara}
      >
        {satirlar.map(satir => (
          <View key={satir[0].day} style={stiller.kutular}>
            {satir.map(g => (
              <GunKutusu key={g.day} r={r} gun={g} bugun={g.day === son} />
            ))}
          </View>
        ))}
      </View>
      {sayim.olculmedi > 0 && daysSince ? (
        <SkYazi rol="satirMetni" renk={r('solukIkincil', '')}>
          {iT('ilerleme.takvim.kapsam', daysSince)}
        </SkYazi>
      ) : null}
    </View>
  );
};

const SonYirmiSekizGun: React.FC<P & { seriHal: IlerlemeHali<SeriDurumu> }> = ({ r, seriHal }) => {
  const d = durumMetni(seriHal);
  const s = seriHal.tur === 'hazir' ? seriHal.veri : undefined;
  // Bozuk cevap (≠ 28 gün) çizilmez; alan yoksa (eski sunucu) blok yok.
  const gunler = s?.days && s.days.length === GUN_SAYISI ? s.days : undefined;
  if (!d && !gunler) return null;
  return (
    <SkYuzeyKarti testID="sk-streak-takvim" baslik={iT('ilerleme.takvim.baslik')} bilgi="streak.page">
      {d ? <SkYuzeyDurumu metin={d} /> : null}
      {gunler ? <Takvim r={r} gunler={gunler} daysSince={s?.daysSince} /> : null}
    </SkYuzeyKarti>
  );
};

// ── Kilometre taşları (sunucunun `milestones`) ─────────────────────────────

const TasSatiri: React.FC<P & { tas: SeriTasi; seri: number }> = ({ r, tas, seri }) => {
  const alindi = tas.reachedAt !== null;
  const oran = tas.day > 0 ? Math.min(1, seri / tas.day) : 0;
  const kalan = Math.max(0, tas.day - seri);
  return (
    <View style={stiller.tas} accessible>
      <View style={stiller.satir}>
        <SkYazi rol="buyukDeger" renk={alindi ? r('amber', '') : r('metin', '')} tekSatir>
          {iT('ilerleme.taslar.gun', tas.day)}
        </SkYazi>
        <SkYazi rol="satir" renk={r('soluk', '')} style={stiller.esnek}>
          {iT('ilerleme.taslar.odul')}
        </SkYazi>
        <SkYazi rol="satir" renk={alindi ? r('veri', '') : r('soluk', '')} tekSatir>
          {alindi ? iT('ilerleme.taslar.envanterde') : iT('ilerleme.taslar.kaldi', kalan)}
        </SkYazi>
      </View>
      <View style={[stiller.cubuk, { backgroundColor: r('girdi', '') }]}>
        <View style={[stiller.cubuk, { width: `${oran * 100}%`, backgroundColor: r('amber', '') }]} />
      </View>
    </View>
  );
};

const KilometreTaslari: React.FC<P & { seriHal: IlerlemeHali<SeriDurumu> }> = ({ r, seriHal }) => {
  const d = durumMetni(seriHal);
  const s = seriHal.tur === 'hazir' ? seriHal.veri : undefined;
  return (
    <SkYuzeyKarti testID="sk-streak-taslar" baslik={iT('ilerleme.taslar.baslik')} bilgi="streak.milestones">
      {d ? <SkYuzeyDurumu metin={d} /> : null}
      {s ? (
        <View style={stiller.liste}>
          {s.milestones.map(tas => (
            <TasSatiri key={tas.day} r={r} tas={tas} seri={s.currentStreak} />
          ))}
        </View>
      ) : null}
    </SkYuzeyKarti>
  );
};

// ── İlk hafta (GET /sk/path `week`) ────────────────────────────────────────

type HaftaHali = 'bitti' | 'acik' | 'olculmedi';
const haftaHali = (done: boolean | null): HaftaHali => {
  switch (done) {
    case true:
      return 'bitti';
    case false:
      return 'acik';
    case null:
      return 'olculmedi';
  }
};

/** M0 satırı: "DAY N" rozeti + başlık (SUNUCUNUN, Accept-Language). `done` null = bu sunucuda
 *  sayacı yok (Ranked) → başlık soluk + "not counted"; ✓ uydurulmaz. */
const HaftaSatiriGorunumu: React.FC<P & { satir: HaftaSatiri }> = ({ r, satir }) => {
  const hal = haftaHali(satir.done);
  const baslikRengi = hal === 'bitti' ? r('veri', '') : hal === 'olculmedi' ? r('soluk', '') : r('amber', '');
  return (
    <View testID={`sk-streak-hafta-${hal}`} style={stiller.satir} accessible>
      <View style={[stiller.haftaRozeti, { borderColor: hal === 'bitti' ? r('veri', '') : r('cizgi', '') }]}>
        <SkYazi rol="rozet" renk={hal === 'bitti' ? r('veri', '') : r('soluk', '')} tekSatir>
          {iT('ilerleme.hafta.gun', satir.day)}
        </SkYazi>
      </View>
      <View style={stiller.esnek}>
        <View style={stiller.adimBaslik}>
          {hal === 'bitti' ? (
            <SkYazi rol="satirMetni" renk={baslikRengi}>
              ✓
            </SkYazi>
          ) : null}
          <SkYazi rol="satirMetni" renk={baslikRengi} tekSatir style={stiller.esnek}>
            {satir.title}
          </SkYazi>
        </View>
        {hal === 'olculmedi' ? (
          <SkYazi rol="satir" renk={r('solukIkincil', '')}>
            {iT('ilerleme.hafta.sayilmiyor')}
          </SkYazi>
        ) : null}
      </View>
    </View>
  );
};

const IlkHafta: React.FC<P> = ({ r }) => {
  const yolHal = useSkIlerleme(d => d.yol);
  const d = durumMetni(yolHal);
  const hafta = yolHal.tur === 'hazir' && yolHal.veri.week && yolHal.veri.week.length > 0 ? yolHal.veri.week : undefined;
  if (!d && !hafta) return null;
  return (
    <SkYuzeyKarti testID="sk-streak-hafta" baslik={iT('ilerleme.hafta.baslik')} bilgi="week.page">
      {d ? <SkYuzeyDurumu metin={d} /> : null}
      {hafta ? (
        <View style={stiller.liste}>
          {hafta.map(satir => (
            <HaftaSatiriGorunumu key={satir.id} r={r} satir={satir} />
          ))}
        </View>
      ) : null}
    </SkYuzeyKarti>
  );
};

// ── Bildirim satırı (sistem izni; ayar değiştirmez, ayarlara götürür) ──────

const BildirimSatiri: React.FC<P & { izin: IzinDurumu | undefined; git: (y: SkYol) => void }> = ({ r, izin, git }) => {
  const metin =
    izin === 'izinli'
      ? iT('ilerleme.bildirim.acik')
      : izin === 'reddedildi'
        ? iT('ilerleme.bildirim.kapali')
        : izin === 'sorulmadi'
          ? iT('ilerleme.bildirim.sorulmadi')
          : SifirYasasi.unknownTight;
  return (
    <SkYuzeyKarti testID="sk-streak-bildirim" baslik={iT('ilerleme.bildirim.baslik')}>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          his(); // iOS SKStreakKoku: hapticFeedback()
          git('notificationsSettings');
        }}
        style={stiller.satir}
      >
        <SkYazi rol="satirMetni" renk={r('metin', '')} style={stiller.esnek}>
          {metin}
        </SkYazi>
        <IlerlemeIkon ad="chevron.right" boy={10} renk={r('soluk', '')} />
      </Pressable>
    </SkYuzeyKarti>
  );
};

// ── Sayfa ──────────────────────────────────────────────────────────────────

export const SkStreakEkrani: React.FC = () => {
  useTranslation(); // dil değişince sayfa yeniden çizilir
  const r = renkCozucu(useSkTemaAdi());
  const navigation = useNavigation<Nav>();
  const seriHal = useSkIlerleme(d => d.seri);
  const yenile = useSkIlerleme(d => d.yenile);
  const hesapBaglaAcik = useSkIlerleme(d => d.hesapBaglaAcik);
  const hesapBaglaKapat = useSkIlerleme(d => d.hesapBaglaKapat);
  const [izin, setIzin] = useState<IzinDurumu | undefined>(undefined);
  const [yenileniyor, setYenileniyor] = useState(false);
  const ad = yolAdi('skStreak');
  const seri = seriHal.tur === 'hazir' ? seriHal.veri : undefined;
  const git = useCallback((y: SkYol) => {
    yolYurut(y, navigation);
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      yenile().catch(() => undefined);
      izinDurumu()
        .then(setIzin)
        .catch(() => setIzin(undefined));
    }, [yenile]),
  );

  return (
    <EkranKabugu
      testID="sk-streak"
      baslik={ad ? skT(ad.dilAnahtari, ad.ad) : 'STREAK'}
      yenileniyor={yenileniyor}
      yenile={() => {
        setYenileniyor(true);
        yenile()
          .catch(() => undefined)
          .finally(() => setYenileniyor(false));
      }}
    >
      <View style={stiller.govde}>
        <SkYuzeyKarti style={{ borderColor: r('amber', '', 0.35) }}>
          <Alev r={r} gun={seri?.currentStreak} />
          <EtiketSatiri r={r} />
          <GunBasligi r={r} seri={seri} />
          <TutmaCumlesi r={r} seriHal={seriHal} />
          <CouncilSatiri r={r} git={git} />
        </SkYuzeyKarti>
        <IlkAdimlar r={r} git={git} />
        <GunlukGold r={r} seriHal={seriHal} />
        <SonYirmiSekizGun r={r} seriHal={seriHal} />
        <KilometreTaslari r={r} seriHal={seriHal} />
        <QuestStrip />
        <IlkHafta r={r} />
        <BildirimSatiri r={r} izin={izin} git={git} />
      </View>
      <SkHesapBaglaSheet
        acik={hesapBaglaAcik}
        kapat={hesapBaglaKapat}
        baglandi={() => {
          hesapBaglaKapat();
          yenile().catch(() => undefined);
        }}
      />
    </EkranKabugu>
  );
};

const stiller = StyleSheet.create({
  govde: { padding: 12, gap: 12, paddingBottom: 40 },
  alev: { height: 120, alignItems: 'center', justifyContent: 'center' },
  etiket: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  council: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  esnek: { flex: 1 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
  liste: { gap: 8 },
  adim: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  adimSira: { minWidth: 22, paddingTop: 2 },
  adimBaslik: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  adimBitti: { opacity: 0.7 },
  dene: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, minHeight: 32, justifyContent: 'center' },
  hedef: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  bitti: { gap: 6 },
  kapi: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  kutular: { flexDirection: 'row', gap: 4 },
  kutu: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 6, borderRadius: 6, borderWidth: 1 },
  // iOS `SKOdulDuvari`: HStack 8 · yatay/dikey iç boşluk 12 · köşe 12.
  duvar: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, minHeight: 44 },
  tas: { gap: 4 },
  cubuk: { height: 4, borderRadius: 2 },
  takvim: { gap: 6 },
  izgara: { gap: 4 },
  gunKutusu: { flex: 1, height: 24, borderRadius: 2, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  haftaRozeti: { minWidth: 52, minHeight: 24, paddingHorizontal: 8, borderRadius: 2, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
