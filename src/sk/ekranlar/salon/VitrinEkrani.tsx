/**
 * SHOWCASE (A-21) — iOS `ShowcaseManagement`. SKYol `showcaseManagement` (çekmece SHOWCASE).
 *
 * Üç kayıtlı kusurun dersi burada yapısal:
 *   1. TAVAN TEK KAYNAKTAN: yuva sayısı `/users/me/cosmetics › showcase.slots`
 *      (`vitrinTavani`). Bu ekranda başka hiçbir yerde slot sayısı yazılmaz —
 *      sabit sayı satın alınmış yuvayı sessizce öldürürdü.
 *   2. HARCAMA FRENLİ: slot satın alma tek dokunuşta ağa gitmez; onay
 *      (ne değişiyor · ne ödeniyor · sonra ne kalıyor) ikinci dokunuşla verilir.
 *      Bakiye bilinip yetmiyorsa tuş çalışmaz ve SEBEBİNİ yazar.
 *   3. MAKBUZ OKUNUR: sunucunun "senden şu kadar aldım" cevabı ekranda durur.
 * Devre dışı satır sebebini söyler (sayaç + "dolu" cümlesi, ekran okuyucuya da).
 *
 * Gönderim gövdesi `{ itemIds }` (Server şeması `.strict()`).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { useUserItem } from '../../../hook/inventory/inventory.hook';
import { SIFIR, salonT, tamSayi } from './dil';
import { useKozmetik, useSalonEsyalari, vitrinTavani } from './durum';
import { vitrinGetir, vitrinKaydet } from './servis';
import type { SalonEsyasi, VitrinKalemi } from './tipler';
import { SalonEkrani, SalonYazi, alfa, yazi } from './bilesenler/temel';
import { SalonIkon } from './bilesenler/ikon';
import { EsyaIkonu } from './bilesenler/EsyaIkonu';
import { seciliParaDili } from '../../sayi/sayi';

const ALTIN_IKONU = require('../../../assets/images/gold-icon.png');

/** Seçim kuralı — iOS `ShowcaseViewModel.toggleItem` (tavan sunucudan). */
export const secimiDegistir = (secili: readonly string[], id: string, tavan: number): string[] => {
  if (secili.includes(id)) return secili.filter(x => x !== id);
  return secili.length < tavan ? [...secili, id] : [...secili];
};

/** Onay gövdesi — üç ölçülebilir cümle (iOS `onayMetni`). */
export const onayMetni = (tavan: number, fiyat: number, altin: number | undefined): string => {
  const satirlar = [salonT('cosmetic.confirm.slot.effect', tavan, tavan + 1), salonT('cosmetic.confirm.cost', tamSayi(fiyat, seciliParaDili()))];
  if (altin !== undefined) satirlar.push(salonT('cosmetic.confirm.after', tamSayi(altin, seciliParaDili()), tamSayi(Math.max(0, altin - fiyat), seciliParaDili())));
  return satirlar.join('\n');
};

export const VitrinEkrani: React.FC = () => {
  const t = useTema();
  const r = t.renk;
  const esyaSorgusu = useSalonEsyalari();
  const esyalar: readonly SalonEsyasi[] = esyaSorgusu.data ?? [];
  const altinKalemi = useUserItem('GOLD').data;
  /** Harcanabilir Gold — `availableQuantity`; bilinmiyorsa `undefined` (satın almayı ENGELLEMEZ, yazılmaz). */
  const altin = altinKalemi ? altinKalemi.availableQuantity : undefined;
  const katalog = useKozmetik(s => s.katalog);
  const satinAliniyor = useKozmetik(s => s.satinAliniyor);
  const kozmetikHata = useKozmetik(s => s.hata);
  const makbuz = useKozmetik(s => s.makbuz);
  const tavan = vitrinTavani(katalog);

  const [vitrin, setVitrin] = useState<VitrinKalemi[]>([]);
  const [secili, setSecili] = useState<string[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | undefined>();
  const [kaydedildi, setKaydedildi] = useState(false);

  const getir = useCallback(async () => {
    setYukleniyor(true);
    setHata(undefined);
    const s = await vitrinGetir();
    setYukleniyor(false);
    if (s.hata) {
      setHata(s.hata.message);
      return;
    }
    setVitrin(s.veri.items ?? []);
    setSecili((s.veri.items ?? []).map(i => i.id));
  }, []);

  useEffect(() => {
    getir();
    esyaSorgusu.refetch();
    const k = useKozmetik.getState();
    // Slot tavanı ve fiyat SUNUCUDAN — bu çağrı olmadan satın alınmış slot işlemez.
    k.bayatsaGetir();
    // Ekran YENİ açıldı: önceki harcamanın makbuzu bu turunki sanılmasın.
    k.makbuzOkundu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!kaydedildi) return;
    const z = setTimeout(() => setKaydedildi(false), 2500);
    return () => clearTimeout(z);
  }, [kaydedildi]);

  const kaydet = async () => {
    setKaydediliyor(true);
    setHata(undefined);
    const s = await vitrinKaydet(secili);
    setKaydediliyor(false);
    if (s.hata) {
      setHata(s.hata.message);
      return;
    }
    setVitrin(s.veri.items ?? []);
    setSecili((s.veri.items ?? []).map(i => i.id));
    his('success'); // iOS ShowcaseManagement: playEnhanced(.win, haptic: .successPop)
    setKaydedildi(true);
  };

  const sahipKaydi = (k: VitrinKalemi) => esyalar.find(e => e.id === k.id || e.itemId === k.itemId);
  const fiyat = katalog?.showcase.nextPriceGold ?? null;
  const yetersiz = fiyat !== null && altin !== undefined && altin < fiyat;

  const slotAlOnayi = () => {
    if (fiyat === null) return;
    his('light');
    // FREN — ödeme kararı ikinci dokunuşla; iptal eşit ağırlıkta.
    Alert.alert(salonT('cosmetic.confirm.title'), onayMetni(tavan, fiyat, altin), [
      { text: salonT('common.cancel'), style: 'cancel' },
      { text: salonT('cosmetic.confirm.pay', tamSayi(fiyat, seciliParaDili())), onPress: () => useKozmetik.getState().slotAl() },
    ]);
  };

  return (
    <SalonEkrani baslik={salonT('page.showcase')} testID="salon-vitrin">
      <View style={styles.ust}>
        <SalonIkon ad="yildiz" boy={13} renk={r.altinMetin} />
        <SalonYazi rol="bolum" renk={r.altinMetin}>SHOWCASE</SalonYazi>
      </View>

      <View style={styles.baslikSatiri}>
        <Text style={[yazi('inter', 20, 700), styles.esnek, { color: r.metin }]}>{salonT('showcase.nSlot', tavan)}</Text>
        <View style={[styles.sayac, { backgroundColor: alfa(r.brandGold, 0.12), borderColor: alfa(r.brandGold, 0.45) }]}>
          <Text testID="salon-vitrin-sayac" style={[yazi('mono', 13, 900), { color: r.altinMetin }]}>
            {secili.length > 0 ? `${secili.length} / ${tavan}` : SIFIR.hedefe(tavan)}
          </Text>
        </View>
      </View>

      <View testID="salon-vitrin-onizleme" style={[styles.onizleme, { backgroundColor: alfa(r.metin, 0.05), borderColor: alfa(r.brandCyan, 0.15) }]}>
        {Array.from({ length: Math.max(0, tavan) }, (_, i) => {
          const k = vitrin[i];
          if (!k) {
            return (
              <View key={`bos-${i}`} testID={`salon-vitrin-yuva-${i}-bos`} style={styles.yuva}>
                <View style={[styles.bosYuva, { backgroundColor: alfa(r.metin, 0.05) }]}>
                  <SalonIkon ad="arti" boy={16} renk={alfa(r.metin, 0.2)} />
                </View>
                <Text style={[yazi('inter', 10, 400), { color: r.solukIkincil }]}>Empty</Text>
              </View>
            );
          }
          const e = sahipKaydi(k);
          return (
            <View key={k.id} testID={`salon-vitrin-yuva-${i}-dolu`} style={styles.yuva}>
              <EsyaIkonu imageUrl={k.imageUrl || e?.imageUrl} boy={48} />
              <Text style={[yazi('inter', 10, 400), { color: r.metin }]} numberOfLines={1}>
                {k.name}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={[yazi('inter', 14, 400), { color: r.soluk }]}>{salonT('showcase.pickFromInventory')}</Text>

      {yukleniyor ? (
        <ActivityIndicator color={r.brandCyan} style={styles.yukleniyor} />
      ) : (
        <View style={styles.secici}>
          <View style={styles.satirOrta}>
            <Text testID="salon-vitrin-sinir" style={[yazi('inter', 12, 700), { color: secili.length >= tavan ? r.brandCyan : r.solukIkincil }]}>
              {salonT('showcase.limit.count', secili.length, tavan)}
            </Text>
            {secili.length >= tavan ? (
              <Text style={[yazi('inter', 11, 400), { color: r.solukIkincil }]}>{salonT('showcase.limit.full')}</Text>
            ) : null}
          </View>
          {esyalar.map(e => {
            const sec = secili.includes(e.id);
            const dolu = secili.length >= tavan;
            const kapali = !sec && dolu;
            return (
              <Pressable
                key={e.id}
                testID={`salon-vitrin-esya-${e.id}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: sec, disabled: kapali }}
                accessibilityHint={kapali ? salonT('showcase.limit.full') : ''}
                disabled={kapali}
                onPress={() => {
                  his('secim'); // iOS: haptic: .selectionChange
                  setSecili(s => secimiDegistir(s, e.id, tavan));
                }}
                style={[styles.esyaSatiri, kapali && styles.kapali, { backgroundColor: sec ? alfa(r.brandCyan, 0.08) : alfa(r.metin, 0.03) }]}
              >
                <EsyaIkonu imageUrl={e.imageUrl} boy={40} />
                <View style={styles.esnek}>
                  <Text style={[yazi('inter', 14, 400), { color: r.metin }]}>{e.name}</Text>
                  <Text style={[yazi('inter', 11, 400), { color: r.soluk }]}>{e.quantity > 0 ? `${e.quantity}x` : SIFIR.henuzDegil}</Text>
                </View>
                <SalonIkon ad={sec ? 'daireTik' : 'daire'} boy={20} renk={sec ? r.brandCyan : alfa(r.metin, 0.3)} />
              </Pressable>
            );
          })}
        </View>
      )}

      <Pressable
        testID="salon-vitrin-kaydet"
        accessibilityRole="button"
        disabled={kaydediliyor}
        onPress={kaydet}
        style={[styles.kaydet, { backgroundColor: kaydediliyor ? alfa(r.brandCyan, 0.6) : r.brandCyan }]}
      >
        {kaydediliyor ? (
          <ActivityIndicator color={r.metin} />
        ) : (
          <Text style={[yazi('inter', 14, 700), { color: r.vurguUstu }]}>{salonT('showcase.save')}</Text>
        )}
      </Pressable>

      {kaydedildi ? (
        <View testID="salon-vitrin-kaydedildi" style={styles.kaydedildi}>
          <SalonYazi rol="bolum" renk={r.brandGold}>SHOWCASE SET</SalonYazi>
          <Text style={[yazi('inter', 11, 400), { color: r.solukIkincil }]}>{salonT('showcase.theFaceYouShow')}</Text>
        </View>
      ) : null}

      {hata || kozmetikHata ? (
        <Text testID="salon-vitrin-hata" style={[yazi('inter', 12, 400), { color: r.zarar }]}>
          {hata ?? kozmetikHata}
        </Text>
      ) : null}

      {makbuz ? (
        <View testID="salon-vitrin-makbuz" style={[styles.serit, { backgroundColor: alfa(r.brandGold, 0.06), borderColor: alfa(r.brandGold, 0.25) }]}>
          <SalonIkon ad="muhur" boy={14} renk={r.altinMetin} />
          <View style={styles.esnek}>
            <SalonYazi rol="bolum" renk={r.altinMetin}>{salonT('cosmetic.receipt.title')}</SalonYazi>
            <Text style={[yazi('inter', 11, 400), { color: alfa(r.metin, 0.75) }]}>{salonT('cosmetic.receipt.spent', tamSayi(makbuz.spentGold, seciliParaDili()))}</Text>
            {makbuz.showcaseSlots ? (
              <SalonYazi rol="mantra" renk={r.soluk}>{salonT('cosmetic.receipt.slots', makbuz.showcaseSlots)}</SalonYazi>
            ) : null}
          </View>
          <Pressable
            testID="salon-vitrin-makbuz-kapat"
            accessibilityRole="button"
            accessibilityLabel={salonT('cosmetic.receipt.dismiss')}
            hitSlop={12}
            onPress={() => {
              his('light');
              useKozmetik.getState().makbuzOkundu();
            }}
          >
            <SalonIkon ad="carpi" boy={16} renk={r.solukIkincil} />
          </Pressable>
        </View>
      ) : null}

      {fiyat !== null ? (
        <Pressable
          testID="salon-vitrin-slot"
          accessibilityRole="button"
          accessibilityState={{ disabled: satinAliniyor || yetersiz }}
          accessibilityHint={yetersiz && altin !== undefined ? salonT('cosmetic.short', tamSayi(fiyat - altin, seciliParaDili())) : ''}
          disabled={satinAliniyor || yetersiz}
          onPress={slotAlOnayi}
          style={[styles.serit, yetersiz && styles.yetersiz, { backgroundColor: alfa(r.brandAmber, 0.06), borderColor: alfa(r.brandAmber, 0.25) }]}
        >
          <SalonIkon ad="slot" boy={14} renk={r.brandAmber} />
          <View style={styles.esnek}>
            <SalonYazi rol="bolum" renk={alfa(r.brandAmber, 0.9)}>{salonT('showcase.slot.buy.title')}</SalonYazi>
            <Text style={[yazi('inter', 11, 400), { color: alfa(r.metin, 0.75) }]}>{salonT('showcase.slot.buy.body')}</Text>
            {altin !== undefined ? (
              <SalonYazi testID="salon-vitrin-bakiye" rol="satir" renk={r.soluk}>{salonT('cosmetic.balance', tamSayi(altin, seciliParaDili()))}</SalonYazi>
            ) : null}
            {yetersiz && altin !== undefined ? (
              <SalonYazi testID="salon-vitrin-eksik" rol="satir" renk={r.solukIkincil}>{salonT('cosmetic.short', tamSayi(fiyat - altin, seciliParaDili()))}</SalonYazi>
            ) : null}
          </View>
          {satinAliniyor ? (
            <ActivityIndicator color={r.brandAmber} />
          ) : (
            <View style={styles.satirOrta}>
              <Text testID="salon-vitrin-fiyat" style={[yazi('mono', 13, 900), { color: r.brandAmber }]}>{String(fiyat)}</Text>
              <Image source={ALTIN_IKONU} style={styles.altinIkonu} />
            </View>
          )}
        </Pressable>
      ) : null}
    </SalonEkrani>
  );
};

const styles = StyleSheet.create({
  esnek: { flex: 1 },
  ust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingTop: 12 },
  baslikSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sayac: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  onizleme: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, padding: 16, borderRadius: 16, borderWidth: 1 },
  yuva: { width: 80, alignItems: 'center', gap: 4 },
  bosYuva: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  yukleniyor: { paddingTop: 20 },
  secici: { gap: 8 },
  satirOrta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  esyaSatiri: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  kaydet: { borderRadius: 12, paddingVertical: 12, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  kaydedildi: { alignItems: 'center', gap: 2 },
  serit: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  altinIkonu: { width: 14, height: 14 },
  kapali: { opacity: 0.4 },
  yetersiz: { opacity: 0.55 },
});
