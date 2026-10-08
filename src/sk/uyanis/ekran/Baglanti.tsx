/**
 * CONNECT + IDENTITY (A-8) — iOS `SKUyanisBaglantiSahnesi.swift`. Kaynak
 * `ConnectStage.tsx` + M0 `connectStage()`.
 *
 * PROTOTİPTEN BİLEREK SAPAN (iOS ile aynı, plan §0.3 Uyanış):
 *  · Sheet: Passkey → Sign in with Apple · Social → Google. Kripto cüzdan
 *    markaları YOK, "yakında" yazılmaz (AI Automation S9 · L238).
 *  · "Starter pack" satırı YOK: sunucu bağlanmada paket vermiyor; vaat yok,
 *    yerine GERÇEK bakiye. Kimlik etiketi hesabın GERÇEK hâli.
 *  · ANDROID: Apple kapısı yalnız `SK_APPLE_OAUTH_ENABLED` açıkken çizilir
 *    (A-3 kuralı: Firebase'de Services ID yokken `operation-not-allowed` alan
 *    düğme olmaz). Google her zaman.
 *
 * ⓘ SHEET'İN İÇİNDE (iOS orkestra denetimi 6): sheet açıkken genel ⓘ paneli
 * ARKADA kalırdı — sayfa sheet'in kendi katmanında açılır.
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { SkBilgiGovdesi } from '../../bilgi/SkBilgiSayfasi';
import { SkBilgiKatalog, bilgiCizilirMi } from '../../bilgi/SkBilgiKatalog';
import { APPLE_OAUTH_BAYRAGI, useFlag } from '../../../store/flagsStore';
import { useAuthStore } from '../../../store/authStore';
import { getProfile } from '../../../services/profile/profile.service';
import { useUyanisServis } from '../servis/servisler';
import type { CuzdanDurumu, CuzdanSaglayici } from '../servis/tipler';
import { CUZDAN_HATA_METNI } from '../cekirdek/kurallar';
import { tamSayi } from '../cekirdek/bicim';
import { seciliParaDili } from '../../para/sanalDolar';
import { KIMLIK, glitch, kimlikHarfi } from '../cekirdek/yazim';
import { ut, utf } from '../metin';
import { fx } from '../../fx/fx';
import type { UyanisAkisi } from '../akis';
import { useAkis } from '../useAkis';
import { SkAiRozeti } from './Ust';
import { Imlec, Kart, SessizDugme, UYazi, alfa, dinamik, r, useKadans } from './parcalar';
import { OLCU } from '../../kabuk/tema';

const SAGLAYICI_METNI: Record<CuzdanSaglayici, string> = { APPLE: 'uyanis.cuzdan.apple', GOOGLE: 'uyanis.cuzdan.google' };

// ── CONNECT ────────────────────────────────────────────────────────────────
export const BaglantiKarti: React.FC<{ akis: UyanisAkisi; bilgiAcik: (acik: boolean) => void }> = ({ akis, bilgiAcik }) => {
  const c = r();
  const acik = useUyanisServis(s => s.cuzdanAcik) === true;
  const gold = useUyanisServis(s => s.gold);
  const not = useAkis(akis, d => d.cuzdanNotu);
  const bekleniyor = useAkis(akis, d => d.kimlikBekleniyor);
  const vurus = useAkis(akis, d => d.vurus);
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    if (vurus !== 'connect') setSheet(false); // bağlanınca sheet kapanır
  }, [vurus]);
  const alt = ut('uyanis.baglanti.alt') + (gold != null ? ' · ' + utf('uyanis.baglanti.gold', tamSayi(gold, seciliParaDili())) : '');
  return (
    <Kart cerceve={c.vurgu}>
      <View style={s.dikey8}>
        <UYazi rol="kartBasligi" renk={c.metin} tekSatir>{ut('uyanis.baglanti.baslik')}</UYazi>
        <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>{alt}</UYazi>
        {not && <UYazi rol="satirMetni" renk={c.zarar} style={s.orta}>{ut(CUZDAN_HATA_METNI[not])}</UYazi>}
        <Pressable
          testID="sk-baglan"
          accessibilityRole="button"
          disabled={!acik || bekleniyor}
          onPress={() => {
            fx.his('medium');
            fx.ses('click');
            setSheet(true);
          }}
          style={[s.bagla, dinamik({ backgroundColor: c.vurgu, opacity: acik ? 1 : 0.4 })]}
        >
          <UYazi rol="dugme" renk={c.vurguUstu} tekSatir>{ut('uyanis.baglanti.bagla')}</UYazi>
        </Pressable>
        <SessizDugme testID="sk-baglan-sonra" etiket={ut('uyanis.baglanti.sonra')} acik={!bekleniyor} basildi={() => akis.baglantiyiErtele()} />
        <SkBilgiDugmesi kimlik="wallet.connect" />
        {!acik && <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>{ut('uyanis.cuzdan.kapali')}</UYazi>}
      </View>
      <CuzdanSheet akis={akis} acik={sheet} kapat={() => setSheet(false)} bilgiAcik={bilgiAcik} />
    </Kart>
  );
};

/** Sheet içi ⓘ — görünüş `SkBilgiDugmesi`nin aynısı, sayfa sheet'in kendi katmanında. */
const IcBilgiDugmesi: React.FC<{ kimlik: string; ac: (k: string) => void }> = ({ kimlik, ac }) => {
  const c = r();
  if (!bilgiCizilirMi(kimlik)) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={SkBilgiKatalog.sayfa(kimlik)?.baslik ?? ''}
      hitSlop={(OLCU.hedef - OLCU.bilgiCapi) / 2}
      onPress={() => {
        fx.his('light');
        ac(kimlik);
      }}
      style={[s.bilgi, { borderColor: c.bilgiCerceve }]}
    >
      <UYazi rol="bilgi" renk={c.bilgi}>i</UYazi>
    </Pressable>
  );
};

const CuzdanSheet: React.FC<{ akis: UyanisAkisi; acik: boolean; kapat: () => void; bilgiAcik: (acik: boolean) => void }> = ({ akis, acik, kapat, bilgiAcik }) => {
  const c = r();
  const not = useAkis(akis, d => d.cuzdanNotu);
  const bekleniyor = useAkis(akis, d => d.kimlikBekleniyor);
  const apple = useFlag(APPLE_OAUTH_BAYRAGI) && Platform.OS === 'android';
  const [sayfa, setSayfa] = useState<string | null>(null);
  useEffect(() => bilgiAcik(sayfa != null), [sayfa, bilgiAcik]);
  const kapi = (sg: CuzdanSaglayici) => (
    <Pressable
      key={sg}
      testID={`sk-cuzdan-${sg.toLowerCase()}`}
      accessibilityRole="button"
      disabled={bekleniyor}
      onPress={() => {
        fx.his('medium');
        akis.bagla(sg);
      }}
      style={[s.kapi, dinamik({ backgroundColor: sg === 'APPLE' ? '#FFFFFF' : '#F2F2F2' })]}
    >
      <UYazi rol="kartBasligi" renk="#111111" tekSatir style={s.kapiYazi}>
        {ut(SAGLAYICI_METNI[sg])}
      </UYazi>
    </Pressable>
  );
  return (
    <Modal visible={acik} transparent animationType="slide" onRequestClose={() => (sayfa ? setSayfa(null) : !bekleniyor && kapat())}>
      <Pressable style={s.arka} onPress={() => !bekleniyor && kapat()} accessibilityElementsHidden />
      <View style={[s.sheet, { backgroundColor: c.zemin, borderColor: c.cizgi }]} testID="sk-cuzdan-sheet">
        <View style={[s.tutamak, { backgroundColor: c.soluk }]} />
        <View style={s.baslik}>
          <UYazi rol="kartBasligi" renk={c.metin} tekSatir>{ut('uyanis.cuzdan.baslik')}</UYazi>
          <IcBilgiDugmesi kimlik="wallet.connect" ac={setSayfa} />
        </View>
        <UYazi rol="satirMetni" renk={c.soluk}>{ut('uyanis.cuzdan.alt')}</UYazi>
        <View style={s.aralik12}>
          {apple && kapi('APPLE')}
          {kapi('GOOGLE')}
        </View>
        {not && <UYazi rol="satirMetni" renk={c.zarar} style={s.orta}>{ut(CUZDAN_HATA_METNI[not])}</UYazi>}
        <SessizDugme etiket={ut('common.cancel')} acik={!bekleniyor} hisTuru={null} basildi={kapat} />
        {bekleniyor && <ActivityIndicator color={c.vurgu} style={StyleSheet.absoluteFill} />}
        {sayfa && SkBilgiKatalog.sayfa(sayfa) && (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: c.zemin }]}>
            <SkBilgiGovdesi id="uyanis-cuzdan" kimlik={sayfa} sayfa={SkBilgiKatalog.sayfa(sayfa)!} canli={[]} kapat={() => setSayfa(null)} />
          </View>
        )}
      </View>
    </Modal>
  );
};

// ── IDENTITY ───────────────────────────────────────────────────────────────
const etiket = (d: CuzdanDurumu | null): string => {
  if (!d || !(d.connected || d.account.linked)) return ut('uyanis.kimlik.misafir');
  if (d.provider === 'APPLE' || d.provider === 'GOOGLE') return ut('uyanis.kimlik.bagli') + ' · ' + ut(SAGLAYICI_METNI[d.provider]);
  return ut('uyanis.kimlik.bagli');
};

export const KimlikSahnesi: React.FC<{ akis: UyanisAkisi; simdi: () => number }> = ({ akis, simdi }) => {
  const c = r();
  const bas = useAkis(akis, d => d.kimlikBaslangic) ?? simdi();
  const durum = useUyanisServis(s => s.cuzdan);
  const gold = useUyanisServis(s => s.gold);
  const uid = useAuthStore(s => s.user?.uid);
  const [ad, setAd] = useState<string | null>(null);
  useEffect(() => {
    // Handle sunucudan (`/users/:id`); yoksa "henüz ad yok" — uydurulmaz.
    if (!uid) return;
    getProfile(uid).then(p => setAd((p as { data?: { username?: string } })?.data?.username ?? null)).catch(() => {});
  }, [uid]);
  useEffect(() => {
    // Sekiz yükselen tık (prototip `play('tick', {gain: 0.25, rate: 1 + i*0.06})`).
    const t: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < KIMLIK.tikSayisi; i++) {
      t.push(setTimeout(() => fx.ses('tick', { kazanc: 0.25, perde: 1 + i * 0.06 }), KIMLIK.tikBaslangicMs + i * KIMLIK.tikAdimiMs));
    }
    return () => t.forEach(clearTimeout);
  }, []);
  const gecen = simdi() - bas;
  useKadans(KIMLIK.harfMs, gecen < KIMLIK.yaziGecikmesiMs + 200 * KIMLIK.harfMs);
  const handle = ad ?? ut('uyanis.kimlik.adsiz');
  const aiMetni = ut('uyanis.kimlik.ai');
  const toplam = Array.from(aiMetni).length;
  const n = kimlikHarfi(gecen, toplam);
  return (
    <View style={s.dikey12}>
      <UYazi rol="etiket" renk={c.soluk} tekSatir>{etiket(durum)}</UYazi>
      <View style={s.satir8}>
        <UYazi rol="sonucDegeri" renk={c.metin} tekSatir accessibilityLabel={handle} style={dinamik({ textShadowColor: alfa(c.vurgu, 0.45), textShadowRadius: 5 })}>
          {glitch(handle, gecen, Date.now())}
        </UYazi>
        <SkBilgiDugmesi kimlik="wallet.handle" />
      </View>
      {gold != null && (
        <View style={s.satir6}>
          <UYazi rol="satirMetni" renk={c.soluk}>{utf('uyanis.kimlik.gold', tamSayi(gold, seciliParaDili()))}</UYazi>
          <SkBilgiDugmesi kimlik="bar.gold" />
        </View>
      )}
      <View style={[s.kutu, { backgroundColor: c.kart, borderColor: c.cizgi }]} accessible accessibilityLabel={aiMetni}>
        <SkAiRozeti />
        <View style={[s.satirSar, s.esnek20]}>
          <UYazi rol="govde" renk={c.veri}>{Array.from(aiMetni).slice(0, n).join('')}</UYazi>
          {n < toplam && <Imlec />}
        </View>
      </View>
      <View style={[s.kutu, dinamik({ backgroundColor: c.kart, borderColor: c.cizgi, justifyContent: 'space-between' })]}>
        <View>
          <UYazi rol="satirMetni" renk={c.metin} tekSatir style={s.kalin}>{ut('uyanis.kimlik.klavye')}</UYazi>
          <UYazi rol="satirMetni" renk={c.soluk} tekSatir>{ut('uyanis.kimlik.klavye.alt')}</UYazi>
        </View>
        <SkBilgiDugmesi kimlik="bar.standard" />
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  dikey8: { alignItems: 'center', gap: 8 },
  dikey12: { alignItems: 'center', gap: 12, alignSelf: 'stretch' },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satirSar: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  orta: { textAlign: 'center' },
  bagla: { minHeight: OLCU.hedef, paddingHorizontal: 20, borderRadius: OLCU.dugmeKosesi, alignItems: 'center', justifyContent: 'center' },
  bilgi: { width: OLCU.bilgiCapi, height: OLCU.bilgiCapi, borderRadius: OLCU.bilgiCapi / 2, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  arka: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { padding: 16, paddingBottom: 32, gap: 16, borderTopWidth: 1, minHeight: '50%' },
  tutamak: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, opacity: 0.5 },
  baslik: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kapi: { borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  kutu: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1, alignSelf: 'stretch' },
  kapiYazi: { textTransform: 'none', letterSpacing: 0 },
  aralik12: { gap: 12 },
  esnek20: { flex: 1, minHeight: 20 },
  kalin: { fontWeight: '700' },
});
