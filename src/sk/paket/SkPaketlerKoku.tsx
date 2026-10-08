/**
 * Keyboard › Workshop › PACKS (`SKYol.skPacks`; iOS `SKPaketlerKoku` @ origin/sk).
 *
 * Açık oranlı SK paketleri: başlık (PACKS · "Open a crate" · tek satır + ⓘ ·
 * bakiye) · durum satırı · paket kartları · RECENT OPENINGS (roll · nonce) ·
 * "Store bundles ›" · sandık.
 *
 * ═══ BİR AD = BİR ANLAM (M2 §2.2) ═══
 * Buradaki "pack" oyun içi parayla açılan açık oranlı sandıktır. Mağazanın
 * gerçek parayla satılan paketleri STORE'da durur; alttaki "Store bundles ›"
 * kabuğun `packs` yoluna gider (bugün dürüst boş kök, A-16 doldurur).
 *
 * ═══ ÖNCE ONAY ═══
 * OPEN tek dokunuşta harcamaz: onay diyaloğu fiyatı, zincir ücretini ve
 * oyuncunun BAKİYESİNİ gösterir; harcama çağrısı (`paketAc`) yalnız
 * diyaloğun "Aç" gövdesindedir. Diyalog bir frendir — baskı dili yok.
 *
 * ═══ BAKİYE ÖNCEDEN (KARAR 55 e; iOS d57474b2) ═══
 * Bakiye `/sk/wallet`tan (gold · H2O · KEYS) OPEN'dan önce okunur; kart
 * yetmeyen bakiyede düğmeyi basılmadan kapatır. KEYS sütunu ve bakiyesi
 * yalnız katalog `keys` verdiğinde görünür (sunucu yüklemi).
 *
 * ═══ HEDİYE PAKETİ (S2-k, KARAR 55 h) ═══
 * Cosmetic Pack'te `gift.available` doğruysa "OPEN GIFT PACK"; aynı onay
 * diyaloğundan geçer (fiyat satırı yok — ücretsiz; ⓘ `packs.gift` cümlesi).
 *
 * ═══ DÜRÜST BOŞ HÂL ═══
 * OFFLINE (adres yok) · oturum yok · modül kapalı (404: `SK_PACKS_ENABLED`
 * kapalı doğar → "Packs are not open on this server yet.") · hesap bağlanmalı
 * (409) · ulaşılamadı: her biri tek satır; uydurma paket, örnek oran yok.
 *
 * ═══ HESAP BAĞLA (KARAR 36, RN-5) ═══
 * Açılış 409 `ACCOUNT_REQUIRED` derse (bağlı = yalnız Apple/Google kanıtı;
 * e-posta hesabı da buraya düşer) Apple/Google sheet'i açılır — e-posta
 * seçeneği yok. Bağlanınca `/sk/wallet` yeniden okunur, bakiye ve paket
 * listesi tazelenir; açılış KENDİLİĞİNDEN tekrarlanmaz (para: oyuncu yeniden
 * onaylar).
 *
 * İki yerde çizilir (boş kökle aynı ayrım): DÜNYA İÇİNDE (`dunya` verilir;
 * kaydırma kanalı o dünyanınki, başlığı ray taşır) ve İTİLEN
 * (`SkPaketlerEkrani`: geri + "Packs" başlığı).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import i18next from 'i18next';
import { OLCU_SABIT, temaStili, useTema } from '../tema';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { bilgiSayfasiAc } from '../bilgi/SkBilgiSayfasi';
import { useSkKaydirma } from '../kabuk/kaydirma';
import { yolYurut } from '../kabuk/yol';
import type { SkDunyaAdi } from '../kabuk/sozlesme';
import { useUserItem } from '../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../constants/items';
import { useAuthStore } from '../../store/authStore';
import { cuzdanSorgulari } from '../../providers/WebSocketProvider/cuzdanDurtusu';
import { PaketIkon, PaketYazi, nadirlikRengi, paketHissi, usePaketDeposu, usePaketServisi } from './ortak';
import { SkPaketKarti } from './SkPaketKarti';
import { SkSandik } from './SkSandik';
import { SkHesapBaglaSheet } from '../hesap/SkHesapBaglaSheet';
import { hataMetni, paketAdi, paketDili, paketT } from './dil';
import {
  bakiyeDegeri,
  nadirlikOku,
  paketParalari,
  paraMetni,
  paraOku,
  type Paket,
  type PaketAcilisi,
  type PaketBakiyesi,
  type PaketHatasi,
  type PaketParasi,
} from './sozlesme';
import type { PaketDurumu } from './servis';

/** `hediye`: S2-k hediye paketi — ücretsiz, cüzdan başına bir kez (iOS `SKPaketIstegi.hediye`). */
type Istek = { paket: Paket; para: PaketParasi; hediye?: boolean };
type AcikSandik = { istek: Istek; acilis?: PaketAcilisi };

const useStil = temaStili(t => ({
  govde: { gap: 16, padding: 12 },
  baslik: { gap: 4 },
  altSatir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kart: { ...t.rol.kart },
  defter: { ...t.rol.kart, gap: 6 },
  defterBaslik: { flexDirection: 'row', alignItems: 'center' },
  defterSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bos: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bosMetin: { flex: 1, gap: 2 },
  kapi: { minHeight: OLCU_SABIT.hedef, justifyContent: 'center' },
  magaza: { height: OLCU_SABIT.hedef, flexDirection: 'row', alignItems: 'center' },
}));

// ── Saf metinler (iOS `durumMetni` · `defterAdi` · `zarMetni` · onay) ─────

export const durumMetni = (durum: PaketDurumu, paketVar: boolean): string | undefined => {
  switch (durum.tur) {
    case 'bilinmiyor':
    case 'yukleniyor':
      return paketVar ? undefined : paketT('sk.paket.yukleniyor', 'Loading packs…');
    case 'offline':
      return paketT('sk.paket.offline', 'OFFLINE — packs open when the server is reachable.');
    case 'oturumYok':
      return paketT('sk.paket.oturum', 'Sign in to open packs.');
    case 'kapali':
      return hataMetni(durum.hata);
    case 'hazir':
      return paketVar ? undefined : paketT('sk.paket.bos', 'No packs on this server.');
  }
};

export const defterAdi = (a: PaketAcilisi): string => {
  const o = a.reward;
  if (o.type === 'cosmetic') return o.name ?? paketT('sk.paket.kozmetik', 'Cosmetic');
  return `${o.copy ?? 0} Copy · ${o.boost ?? 0} Boost`;
};

export const zarMetni = (a: PaketAcilisi): string => {
  const s: string[] = [];
  if (a.roll?.bps !== undefined) s.push(`roll ${a.roll.bps}`);
  if (a.roll?.nonce !== undefined) s.push(`nonce ${a.roll.nonce}`);
  if (a.soldBackAt !== undefined) s.push(paketT('sk.paket.satildi', 'sold back'));
  return s.join(' · ');
};

/**
 * Bakiye: gold oyuncunun envanterindeki yığın (üst çubukla aynı kaynak,
 * `useUserItem(GOLD)`) ya da son sunucu cevabı. H2O ve KEYS yalnız sunucunun
 * söylediği (`/sk/wallet` ya da açılış cevabı); bilinmiyorsa `undefined`
 * (uydurma sayı yok — iOS `bakiyeSayisi`).
 */
export const bakiyeSayisi = (
  para: PaketParasi,
  envanterGold: number | undefined,
  sunucu: PaketBakiyesi | undefined,
): number | undefined => (para === 'gold' && envanterGold !== undefined ? envanterGold : bakiyeDegeri(sunucu, para));

export const bakiyeMetni = (
  para: PaketParasi,
  envanterGold: number | undefined,
  sunucu: PaketBakiyesi | undefined,
  dil: string,
): string => {
  const deger = bakiyeSayisi(para, envanterGold, sunucu);
  return deger === undefined ? '—' : paraMetni(para, deger, dil);
};

export const onayMesaji = (i: Istek, bakiye: string, dil: string): string => {
  const satirlar = [paketAdi(i.paket)];
  if (i.hediye) {
    // Ücretsiz: fiyat ve bakiye satırı yok; ⓘ `packs.gift` cümlesi (iOS `onayMesaji`).
    satirlar.push(paketT('paket.hediye.onay', 'One Cosmetic Pack is free, once per account.'));
    satirlar.push(paketT('sk.paket.onay.geriAlim', 'You can sell the item back for 85% right after opening.'));
    return satirlar.join('\n');
  }
  const f = i.paket.price[i.para];
  if (f !== undefined) {
    let fiyat = `${paketT('sk.paket.onay.fiyat', 'Price')}: ${paraMetni(i.para, f, dil)}`;
    const u = i.paket.chainFee?.[i.para];
    if (u !== undefined) fiyat += ` + ${paraMetni(i.para, u, dil)} ${paketT('sk.paket.onay.ucret', 'chain fee')}`;
    satirlar.push(fiyat);
  }
  satirlar.push(`${paketT('sk.paket.bakiye', 'Balance')}: ${bakiye}`);
  satirlar.push(paketT('sk.paket.onay.geriAlim', 'You can sell the item back for 85% right after opening.'));
  return satirlar.join('\n');
};

export const onayDugmesi = (i: Istek, dil: string): string => {
  const ac = paketT('sk.paket.onay.ac', 'Open');
  const f = i.paket.price[i.para];
  return i.hediye || f === undefined ? ac : `${ac} · ${paraMetni(i.para, f, dil)}`;
};

/** Prototip `Crate` başlığı: `COSMETIC PACK · GIFT` (`Packs.tsx:154`; iOS `sandikAdi`). */
export const sandikAdi = (a: { istek: Istek; acilis?: PaketAcilisi }): string =>
  (a.acilis?.gift ?? a.istek.hediye) ? `${paketAdi(a.istek.paket)} · ${paketT('paket.hediye.etiket', 'GIFT')}` : paketAdi(a.istek.paket);

// ── Kök ──────────────────────────────────────────────────────────────────

type Props = {
  /** Dünya içinde çizilirken kaydırma kanalı o dünyanınki (üst cam içerikle kayar). */
  dunya?: SkDunyaAdi;
  altPay?: number;
};

export const SkPaketlerKoku: React.FC<Props> = ({ dunya, altPay = 0 }) => {
  const s = useStil();
  const { renk } = useTema();
  const dil = paketDili();
  const depo = usePaketDeposu();
  const durum = usePaketServisi(d => d.durum);
  const paketler = usePaketServisi(d => d.paketler);
  const acilislar = usePaketServisi(d => d.acilislar);
  const sunucuBakiyesi = usePaketServisi(d => d.bakiye);
  const keysEarnable = usePaketServisi(d => d.keysEarnable);
  const kaydirma = useSkKaydirma(dunya ?? 'keyboard');
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const qc = useQueryClient();
  const uid = useAuthStore(d => d.user?.uid);
  const { data: goldEsyasi } = useUserItem(ITEM_CODES.GOLD);
  const envanterGold = (goldEsyasi as { availableQuantity?: number } | undefined)?.availableQuantity;

  const [paralar, setParalar] = useState<Record<string, PaketParasi>>({});
  const [hatalar, setHatalar] = useState<Record<string, PaketHatasi | undefined>>({});
  const [sandik, setSandik] = useState<AcikSandik | null>(null);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [baglaAcik, setBaglaAcik] = useState(false);

  useEffect(() => {
    depo.getState().yukle();
  }, [depo]);

  const yenile = useCallback(async () => {
    setYenileniyor(true);
    await depo.getState().yukle();
    setYenileniyor(false);
  }, [depo]);

  /** iOS `getUserItems(forceRefresh:)` — bakiyeyi gösteren sorgular REST'ten yeniden okunur. */
  const bakiyeyiTazele = useCallback(() => {
    if (uid) cuzdanSorgulari(uid).forEach(queryKey => qc.invalidateQueries({ queryKey }));
  }, [qc, uid]);

  /**
   * Seçilen para katalogda artık yoksa (ör. KEYS sütunu 409 PACK_CURRENCY_CLOSED
   * sonrası kalktı) ilk sunulan paraya düşer (iOS `secilenPara`).
   */
  const secilenPara = (p: Paket): PaketParasi => {
    const s0 = paralar[p.id];
    const sunulan = paketParalari(p);
    return s0 !== undefined && sunulan.includes(s0) ? s0 : (sunulan[0] ?? 'gold');
  };
  const bakiye = (p: PaketParasi) => bakiyeMetni(p, envanterGold, sunucuBakiyesi, dil);
  /**
   * KEYS kaynak satırının hâli: `/sk/wallet keysEarnable`; cüzdan okunamadıysa
   * kataloğun kendisi (sunucu `keys` fiyatını yalnız AYNI yüklem doğruyken verir; iOS `keysKazanilir`).
   */
  const keysKazanilir = (p: Paket): boolean => keysEarnable ?? paketParalari(p).includes('keys');

  const ac = async (istek: Istek) => {
    setSandik({ istek });
    const sonuc = await depo.getState().paketAc(istek.paket, istek.para, istek.hediye === true);
    if (sonuc.tamam) {
      setSandik(onceki => (onceki ? { ...onceki, acilis: sonuc.deger } : onceki));
      bakiyeyiTazele();
    } else {
      setSandik(null);
      setHatalar(h => ({ ...h, [istek.paket.id]: sonuc.hata }));
      if (sonuc.hata.tur === 'hesapGerekli') setBaglaAcik(true);
    }
  };

  /** Bağlandı: hesap satırları düşer, bakiye + paket durumu sunucudan yeniden okunur. */
  const baglandi = () => {
    setHatalar(h => Object.fromEntries(Object.entries(h).filter(([, v]) => v?.tur !== 'hesapGerekli')));
    bakiyeyiTazele();
    depo.getState().yukle();
  };

  /** Onay bir ALERT'tir: iki seçenek (Vazgeç · Aç) + mesajda fiyat, ücret, bakiye. */
  const onayIste = (istek: Istek) => {
    Alert.alert(
      paketT('sk.paket.onay.baslik', 'Open this pack?'),
      onayMesaji(istek, bakiye(istek.para), dil),
      [
        { text: paketT('sk.paket.onay.vazgec', 'Cancel'), style: 'cancel' },
        { text: onayDugmesi(istek, dil), onPress: () => ac(istek) },
      ],
      { cancelable: true },
    );
  };

  const odenen = (a: AcikSandik): string | undefined => {
    // Hediyede ödenen yok (fiyat 0) — makbuz satırı çizilmez (iOS `odenenMetni`).
    if (a.acilis?.gift ?? a.istek.hediye) return undefined;
    const para = (a.acilis && paraOku(a.acilis.currency)) ?? a.istek.para;
    const f = a.acilis?.price ?? a.istek.paket.price[para];
    return f === undefined ? undefined : paraMetni(para, f, dil);
  };

  const durumSatiri = durumMetni(durum, paketler.length > 0);
  const h2oBiliniyor = bakiyeDegeri(sunucuBakiyesi, 'h2o') !== undefined;
  // KEYS bakiyesi yalnız katalog KEYS sütununu verdiğinde başlıkta (KARAR 55 e).
  const keysGorunur =
    paketler.some(p => paketParalari(p).includes('keys')) && bakiyeDegeri(sunucuBakiyesi, 'keys') !== undefined;

  return (
    <View testID="sk-paketler" style={styles.kok}>
      <ScrollView
        {...(dunya ? kaydirma : null)}
        style={{ backgroundColor: renk.zemin }}
        contentContainerStyle={[s.govde, { paddingBottom: 12 + altPay }]}
        refreshControl={<RefreshControl refreshing={yenileniyor} onRefresh={yenile} tintColor={renk.soluk} />}
      >
        <View style={s.baslik}>
          <PaketYazi rol="etiket" renk={renk.soluk} tekSatir>{paketT('sk.paket.etiket', 'PACKS')}</PaketYazi>
          <PaketYazi rol="ekranDegeri" renk={renk.metin} tekSatir>{paketT('sk.paket.baslik', 'Open a crate')}</PaketYazi>
          <View style={s.altSatir}>
            <PaketYazi rol="satirMetni" renk={renk.soluk} tekSatir style={styles.daral}>
              {paketT('sk.paket.alt', 'Public odds, verifiable rolls, 85% back at opening.')}
            </PaketYazi>
            <SkBilgiDugmesi kimlik="packs.odds" />
          </View>
          <PaketYazi testID="sk-paket-bakiye" rol="satirMetni" renk={renk.metin} tekSatir mono>
            {`${paketT('sk.paket.bakiye', 'Balance')}: ${bakiye('gold')}${h2oBiliniyor ? ` · ${bakiye('h2o')}` : ''}${keysGorunur ? ` · ${bakiye('keys')}` : ''}`}
          </PaketYazi>
        </View>

        {durumSatiri ? (
          <View style={s.kart}>
            <PaketYazi testID="sk-paket-durum" rol="satirMetni" renk={renk.soluk} tekSatir>{durumSatiri}</PaketYazi>
          </View>
        ) : null}

        {paketler.map(p => (
          <SkPaketKarti
            key={p.id}
            paket={p}
            para={secilenPara(p)}
            bakiye={bakiyeSayisi(secilenPara(p), envanterGold, sunucuBakiyesi)}
            keysKazanilir={keysKazanilir(p)}
            paraSec={para => {
              setParalar(m => ({ ...m, [p.id]: para }));
              setHatalar(h => ({ ...h, [p.id]: undefined }));
            }}
            hata={hatalar[p.id]}
            ac={() => {
              setHatalar(h => ({ ...h, [p.id]: undefined }));
              onayIste({ paket: p, para: secilenPara(p) });
            }}
            hediyeAc={() => {
              setHatalar(h => ({ ...h, [p.id]: undefined }));
              onayIste({ paket: p, para: 'gold', hediye: true });
            }}
          />
        ))}

        {durum.tur === 'hazir' ? (
          <View testID="sk-paket-defter" style={s.defter}>
            <View style={s.defterBaslik}>
              <PaketYazi rol="etiket" renk={renk.soluk} tekSatir style={styles.esnek}>
                {paketT('sk.paket.defter', 'RECENT OPENINGS')}
              </PaketYazi>
              <SkBilgiDugmesi kimlik="packs.odds" />
            </View>
            {acilislar.length === 0 ? (
              // Boş hâl dört parça: glif · başlık · SEBEP · kapı (uydurma satır yok).
              <View testID="sk-paket-defter-bos" style={s.bos}>
                <PaketIkon ad="shippingbox" boy={16} renk={renk.soluk} />
                <View style={s.bosMetin}>
                  <PaketYazi rol="satir" renk={renk.metin} tekSatir>{paketT('sk.paket.defterBosBaslik', 'No openings yet')}</PaketYazi>
                  <PaketYazi rol="satirMetni" renk={renk.soluk} tekSatir>
                    {paketT('sk.paket.defterBos', 'Your openings appear here with their roll and nonce.')}
                  </PaketYazi>
                  <Pressable
                    testID="sk-paket-defter-kapi"
                    accessibilityRole="button"
                    onPress={() => {
                      paketHissi('light');
                      bilgiSayfasiAc({ kimlik: 'packs.odds', canli: [] });
                    }}
                    style={s.kapi}
                  >
                    <PaketYazi rol="satirMetni" renk={renk.vurgu} tekSatir>
                      {paketT('sk.paket.defterBosKapi', 'How rolls are checked ›')}
                    </PaketYazi>
                  </Pressable>
                </View>
              </View>
            ) : (
              acilislar.slice(0, 6).map(a => (
                <View
                  key={a.id}
                  testID={`sk-paket-defter-${a.id}`}
                  style={s.defterSatiri}
                  accessible
                  accessibilityLabel={`${defterAdi(a)} ${zarMetni(a)}`}
                >
                  <View style={[styles.nokta, { backgroundColor: nadirlikRengi(renk, nadirlikOku(a.rarity)) }]} />
                  <PaketYazi rol="satirMetni" renk={renk.metin} tekSatir style={styles.esnek}>{defterAdi(a)}</PaketYazi>
                  <PaketYazi rol="satirMetni" renk={renk.soluk} tekSatir mono>{zarMetni(a)}</PaketYazi>
                </View>
              ))
            )}
          </View>
        ) : null}

        <Pressable
          testID="sk-paket-magaza"
          accessibilityRole="button"
          onPress={() => {
            paketHissi('light');
            yolYurut('packs', navigation);
          }}
          style={s.magaza}
        >
          <PaketYazi rol="satir" renk={renk.metin} tekSatir style={styles.esnek}>{paketT('sk.paket.magaza', 'Store bundles')}</PaketYazi>
          <PaketIkon ad="chevron.right" boy={16} renk={renk.soluk} />
        </Pressable>
      </ScrollView>

      <SkHesapBaglaSheet acik={baglaAcik} kapat={() => setBaglaAcik(false)} baglandi={baglandi} />

      {sandik ? (
        <SkSandik
          paketAdi={sandikAdi(sandik)}
          acilis={sandik.acilis}
          odenen={odenen(sandik)}
          kapat={() => setSandik(null)}
        />
      ) : null}
    </View>
  );
};

/** Çekmece/ray çipinden İTİLEN hâl — geri tuşu + "Packs" başlığı (iOS `pageTitle`). */
export const SkPaketlerEkrani: React.FC = () => {
  const { renk } = useTema();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <View style={[styles.kok, { backgroundColor: renk.zemin, paddingTop: insets.top }]}>
      <View style={[styles.baslikCubugu, { borderBottomColor: renk.cizgi }]}>
        <Pressable
          testID="sk-paket-geri"
          accessibilityRole="button"
          // iOS'ta sistemin geri tuşu; burada uygulamanın mevcut EN/TR anahtarı (boş kökle aynı).
          accessibilityLabel={i18next.t('tradeCards.goBack')}
          hitSlop={8}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
          style={styles.geri}
        >
          <PaketYazi rol="bolum" renk={renk.metin}>‹</PaketYazi>
        </Pressable>
        <PaketYazi rol="bolum" renk={renk.metin} tekSatir style={styles.esnek}>{paketT('sk.paket.sayfa', 'Packs')}</PaketYazi>
      </View>
      {/* Kapsül payı yığının `sceneStyle`ında (SkNavigator); burada ek pay yok. */}
      <SkPaketlerKoku />
    </View>
  );
};

const styles = StyleSheet.create({
  kok: { flex: 1 },
  esnek: { flex: 1 },
  daral: { flexShrink: 1 },
  nokta: { width: 8, height: 8, borderRadius: 4 },
  baslikCubugu: { height: OLCU_SABIT.hedef, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { width: OLCU_SABIT.hedef - 12, height: OLCU_SABIT.hedef, justifyContent: 'center' },
});
