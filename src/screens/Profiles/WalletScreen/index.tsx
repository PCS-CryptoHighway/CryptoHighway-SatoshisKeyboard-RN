import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import BackHeader from '../../../components/BackHeader';
import { ProfileStackParamList } from '../../../navigations/types';
import { useWallet } from '../../../hook/profile/profile.hook';
import { useUserItems } from '../../../hook/inventory/inventory.hook';
import { useStrategyMode } from './hooks/useWalletSettings';
import { REMOTE_IMAGES } from '../../../constants/images';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import useStyles from './styles';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { oranMetni, seciliParaDili } from '../../../sk/sayi/sayi';
import { bilinenMetin } from '../../../sk/sifir/yokluk';
import { p1xKisa } from '../../../sk/para/sanalDolar';

// ═══════════════════════════════════════════════════════════
// WALLET SCREEN — Barbell Strategy + Real Data
// ═══════════════════════════════════════════════════════════

const WalletScreen = () => {
  const r = useRenk();
  const S = useStyles();
  const sheetS = useSheetStyles();
  const badgeS = useBadgeStyles();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { data: wallet, isLoading } = useWallet();
  const strategyMutation = useStrategyMode();
  const { data: itemPages } = useUserItems();

  const isBarbell = wallet?.strategyMode === 'BARBELL';
  const isBusy = strategyMutation.isPending;

  // ── Balances ────────────────────────────────────────────
  // Okunamazsa 0 değil (RN-okunamaz): cüzdan okunmadıysa üç bakiye de "—", "$0" değil.
  const generalBalance = useMemo(
    () => (wallet?.usdBalance === undefined ? undefined : Number(wallet.usdBalance)),
    [wallet?.usdBalance],
  );

  const terminalBalance = useMemo(
    () => (generalBalance === undefined ? undefined : isBarbell ? Math.floor(generalBalance * 0.9) : generalBalance),
    [isBarbell, generalBalance],
  );

  const cryptoBalance = useMemo(
    () => (generalBalance === undefined ? undefined : isBarbell ? Math.floor(generalBalance * 0.1) : 0),
    [isBarbell, generalBalance],
  );
  // Üç bakiye P1X defteridir (100 P1X = $1) → `p1xKisa`, ham sayı $ diye basılmaz.
  const dolar = (v: number | undefined) => bilinenMetin(v, b => p1xKisa(b, seciliParaDili()));

  // ── Items: flatten, aggregate by name, sort by quantity desc ──
  const sortedItems = useMemo(() => {
    if (!itemPages?.pages) return [];
    const allItems = itemPages.pages.flatMap(page => page.data);

    // Aggregate by itemId (same item, sum quantities)
    const map = new Map<
      string,
      { name: string; imageUrl: string; quantity: number }
    >();

    allItems.forEach(item => {
      const existing = map.get(item.itemId);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        map.set(item.itemId, {
          name: item.name,
          imageUrl: item.imageUrl,
          quantity: item.quantity,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => b.quantity - a.quantity);
  }, [itemPages]);

  const totalItemCount = useMemo(
    () => sortedItems.reduce((sum, i) => sum + i.quantity, 0),
    [sortedItems],
  );

  // ── Toggle Handler ──────────────────────────────────────
  const handleToggle = useCallback(() => {
    if (isBusy) return;
    const nextMode = isBarbell ? 'SIGNAL_FOLLOW' : 'BARBELL';
    if (nextMode === 'SIGNAL_FOLLOW') {
      Alert.alert(
        'Barbell Strategy',
        "Barbell Strategy'yi kapatmak açık market pozisyonlarınızı otomatik kapatacaktır. Devam etmek istiyor musunuz?",
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            style: 'destructive',
            onPress: () => strategyMutation.mutate({ mode: 'SIGNAL_FOLLOW' }),
          },
        ],
      );
    } else {
      strategyMutation.mutate({ mode: 'BARBELL' });
    }
  }, [isBarbell, isBusy, strategyMutation]);

  // ── State ───────────────────────────────────────────────
  const [itemsExpanded, setItemsExpanded] = useState(false);
  const [cryptoExpanded, setCryptoExpanded] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  // ── Loading ─────────────────────────────────────────────
  if (isLoading) {
    return (
      <View style={S.screen}>
        <BackHeader
          onPress={() => navigation.goBack()}
          style={S.backHeader}
          title="Wallet"
        />
        <View style={S.loadingContainer}>
          <ActivityIndicator size="large" color={r('vurgu', K.h2DD4A8)} />
        </View>
      </View>
    );
  }

  return (
    <View style={S.screen}>
      <BackHeader
        onPress={() => navigation.goBack()}
        style={S.backHeader}
        title="Wallet"
      />
      <ScrollView contentContainerStyle={S.scroll}>
        {/* ── 1. Hero Balance Card ───────────────────── */}
        <View style={S.heroCard}>
          <LinearGradient
            colors={[
              r('derinlik', K.h0A2A1F),
              r('derinlik', K.h0D3B2E),
              r('derinlik', K.h061A12),
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={S.heroGradient}
          >
            <View style={S.heroGlow} />
            <View style={S.heroCatContainer}>
              <Image
                source={{ uri: REMOTE_IMAGES.walletHeroCat }}
                style={S.heroCatImage}
              />
            </View>
            <View style={S.heroBalanceContainer}>
              <Text style={S.heroBalance}>
                {dolar(generalBalance)}
              </Text>
              <Text style={S.heroChange}>Total Balance</Text>
            </View>
          </LinearGradient>
        </View>

        {/* ── 2. Barbell Strategy Card ───────────────── */}
        <View style={S.barbellCard}>
          <View style={S.barbellLeft}>
            <View style={S.barbellTitleRow}>
              <Text style={S.barbellTitle}>Barbell Strategy</Text>
              <Text style={S.barbellStar}>★</Text>
            </View>
            <Text
              style={[
                S.barbellSubtitle,
                isBarbell ? S.barbellActive : S.barbellInactive,
              ]}
            >
              {isBarbell ? 'Aktif' : 'Pasif'}
            </Text>
          </View>
          <Pressable onPress={() => setShowInfo(true)} style={sheetS.infoBtn}>
            <Text style={sheetS.infoBtnIcon}>ℹ</Text>
          </Pressable>
          {isBusy ? (
            <ActivityIndicator size="small" color={r('vurgu', K.h2DD4A8)} />
          ) : (
            <Pressable onPress={handleToggle}>
              <View
                style={[
                  S.toggleTrack,
                  isBarbell ? S.toggleTrackOn : S.toggleTrackOff,
                ]}
              >
                <View
                  style={[
                    S.toggleThumb,
                    { alignSelf: isBarbell ? 'flex-end' : 'flex-start' },
                  ]}
                />
              </View>
            </Pressable>
          )}
        </View>

        {/* ── 3a. ActivityTerminal ─────────────────── */}
        <CategoryCard
          name="ActivityTerminal"
          balance={dolar(generalBalance)}
        />

        {/* ── 3b. ReaderSignals ─────────────────────── */}
        <CategoryCard
          name="ReaderSignals"
          balance={dolar(terminalBalance)}
          badge={isBarbell ? oranMetni(90, seciliParaDili()) : undefined}
        />

        {/* ── 3c. Crypto ─────────────────────────────── */}
        <View style={S.categoryCard}>
          <View style={S.categoryHeader}>
            <View style={S.categoryDot} />
            <Text style={S.categoryName}>CryptoMarket</Text>
            {isBarbell && (
              <View style={badgeS.badge}>
                <Text style={badgeS.badgeText}>10%</Text>
              </View>
            )}
          </View>
          <Text style={S.categoryBalance}>
            {dolar(cryptoBalance)}
          </Text>
          {!isBarbell && (
            <Text style={S.emptyText}>
              Barbell Strategy aktif değil
            </Text>
          )}
          {isBarbell && (
            <>
              <Pressable
                style={S.expandRow}
                onPress={() => setCryptoExpanded(p => !p)}
              >
                <Text style={S.expandLabel}>Açık Pozisyonlar</Text>
                <Text style={S.expandToggle}>
                  {cryptoExpanded ? 'Gizle' : 'Göster'}
                </Text>
              </Pressable>
              {cryptoExpanded && (
                <Text style={S.emptyText}>
                  Henüz açık pozisyon yok
                </Text>
              )}
            </>
          )}
        </View>

        {/* ── 3d. Item ───────────────────────────────── */}
        <View style={S.categoryCard}>
          <View style={S.categoryHeader}>
            <View style={S.categoryDot} />
            <Text style={S.categoryName}>Item</Text>
          </View>
          <Text style={S.categoryBalance}>
            {totalItemCount} adet
          </Text>
          <Pressable
            style={S.expandRow}
            onPress={() => setItemsExpanded(p => !p)}
          >
            <Text style={S.expandLabel}>Sahip Olduğunuz Item'ler</Text>
            <Text style={S.expandToggle}>
              {itemsExpanded ? 'Gizle' : 'Göster'}
            </Text>
          </Pressable>
          {itemsExpanded && (
            <View>
              {sortedItems.length === 0 ? (
                <Text style={S.emptyText}>Henüz item yok</Text>
              ) : (
                sortedItems.map(item => (
                  <ItemRow
                    key={item.name}
                    imageUrl={item.imageUrl}
                    name={item.name}
                    sub=""
                    value={`${item.quantity} adet`}
                  />
                ))
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* ═══════════════════════════════════════════════ */}
      {/* BARBELL INFO SHEET                              */}
      {/* ═══════════════════════════════════════════════ */}
      <Modal
        visible={showInfo}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInfo(false)}
      >
        <Pressable
          style={sheetS.backdrop}
          onPress={() => setShowInfo(false)}
        >
          <Pressable style={sheetS.sheet} onPress={() => {}}>
            <View style={sheetS.handle} />
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={sheetS.sheetScroll}
            >
              <View style={sheetS.headerRow}>
                <Text style={sheetS.headerIcon}>⚖️</Text>
                <Text style={sheetS.headerTitle}>Barbell Strategy</Text>
              </View>

              <InfoCard
                icon="📖"
                title="What is Barbell Strategy?"
                body={"Nassim Nicholas Taleb'in ünlü yatırım felsefesinden esinlenen Barbell Strategy, portföyünün büyük çoğunluğunu ultra-güvenli varlıklarda tutarken küçük bir dilimini agresif, yüksek-getiri fırsatlarına ayırır.\n\nCryptoHighway'de bakiyenin %90'ı Terminal'de (sinyal takibi) kalırken sadece %10'u CryptoMarket'te kendi pozisyonlarını açmak için kullanılır."}
              />

              <InfoCard
                icon="🎯"
                title="Why Does CryptoHighway Use It?"
                body={"Yeni traderların en yaygın hatası tüm sermayelerini tek bir trade'e yatırmaktır. Barbell Strategy bu riski yapısal olarak engeller.\n\nManuel trading açık olsa bile senin risk limitin asla toplam bakiyenin %10'unu aşamaz — böylece öğrenirken büyük kayıplardan korunursun."}
              />

              <InfoCard
                icon="⚙️"
                title="How Does It Work?"
                body={"Toggle AÇIK → CryptoMarket'te Long/Short pozisyon açabilirsin, ancak toplam bakiyenin maksimum %10'u kadar.\n\nToggle KAPALI → Sadece Terminal (Signal Follow) modu aktif, otomatik sinyal takibi yapılır. Mevcut açık market pozisyonların güvenli şekilde kapatılır."}
              />

              <InfoCard
                icon="🧠"
                title="What Will You Learn?"
                body={"• Risk Yönetimi: Her trade'de ne kadar riske edebileceğini hesaplamayı öğrenirsin.\n\n• Pozisyon Boyutlandırma: Küçük pozisyonlarla büyük hareketleri yakalamayı deneyimlersin.\n\n• Duygusal Kontrol: Sınırlı sermaye ile trade yapmak panik satış/alım alışkanlığını kırar.\n\n• Asimetrik Getiri: Küçük kayıplar, büyük kazançlar prensibini pratiğe dökersin."}
              />

              <InfoCard
                icon="🌍"
                title="Real-World Application"
                body={"Barbell Strategy sadece kripto ile sınırlı değildir. Ray Dalio'nun All-Weather portföyü, Warren Buffett'ın nakit+konsantre bahis stratejisi hep aynı mantığa dayanır.\n\nCryptoHighway sana bu stratejiyi gerçek piyasa koşullarında, gerçek bakiyeyle ama kontrollü risk altında deneyimleme fırsatı sunar."}
              />
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default WalletScreen;

// ═══════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ═══════════════════════════════════════════════════════════

interface CategoryCardProps {
  name: string;
  balance: string;
  badge?: string;
}

const CategoryCard = ({ name, balance, badge }: CategoryCardProps) => {
  const S = useStyles();
  const badgeS = useBadgeStyles();
  return (
    <View style={S.categoryCard}>
      <View style={S.categoryHeader}>
        <View style={S.categoryDot} />
        <Text style={S.categoryName}>{name}</Text>
        {badge && (
          <View style={badgeS.badge}>
            <Text style={badgeS.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Text style={S.categoryBalance}>{balance}</Text>
    </View>
  );
};

interface ItemRowProps {
  imageUrl: string;
  name: string;
  sub: string;
  value: string;
}

const ItemRow = ({ imageUrl, name, sub, value }: ItemRowProps) => {
  const S = useStyles();
  return (
    <View style={S.listItem}>
      <View style={S.listItemIcon}>
        <Image source={{ uri: imageUrl }} style={S.listItemImage} />
      </View>
      <View style={S.listItemInfo}>
        <Text style={S.listItemName}>{name}</Text>
        {sub ? <Text style={S.listItemSub}>{sub}</Text> : null}
      </View>
      <Text style={S.listItemValue}>{value}</Text>
    </View>
  );
};

// ── Info Card (for sheet) ─────────────────────────────────
interface InfoCardProps {
  icon: string;
  title: string;
  body: string;
}

const InfoCard = ({ icon, title, body }: InfoCardProps) => {
  const sheetS = useSheetStyles();
  return (
    <View style={sheetS.card}>
      <View style={sheetS.cardHeader}>
        <Text style={sheetS.cardIcon}>{icon}</Text>
        <Text style={sheetS.cardTitle}>{title}</Text>
      </View>
      <Text style={sheetS.cardBody}>{body}</Text>
    </View>
  );
};

// ═══════════════════════════════════════════════════════════
// BADGE STYLES
// ═══════════════════════════════════════════════════════════

const useBadgeStyles = ekranStili(r => ({
  badge: {
    marginLeft: horizontalScale(8),
    backgroundColor: r('vurgu', K.a2DD4A8_15, 0.15),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(6),
  },
  badgeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: r('vurgu', K.h2DD4A8),
  },
}));

// ═══════════════════════════════════════════════════════════
// SHEET STYLES
// ═══════════════════════════════════════════════════════════

const useSheetStyles = ekranStili(r => ({
  infoBtn: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(8),
  },
  infoBtnIcon: {
    fontSize: moderateScale(20),
    color: r('vurgu', K.h2DD4A8),
    opacity: 0.7,
  },
  backdrop: {
    flex: 1,
    backgroundColor: r('perde', K.a000000_55),
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: r('kart', K.h0A0E12),
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    paddingTop: verticalScale(12),
    maxHeight: '85%',
  },
  sheetScroll: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(40),
  },
  handle: {
    width: moderateScale(40),
    height: moderateScale(4),
    borderRadius: 2,
    backgroundColor: r('cizgi', K.aFFFFFF_20),
    alignSelf: 'center',
    marginBottom: verticalScale(20),
  },
  headerRow: {
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  headerIcon: {
    fontSize: moderateScale(44),
    marginBottom: verticalScale(8),
  },
  headerTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
    color: r('metin', K.white),
  },
  card: {
    backgroundColor: r('girdi', K.aFFFFFF_05),
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginBottom: verticalScale(12),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  cardIcon: {
    fontSize: moderateScale(16),
    marginRight: horizontalScale(8),
  },
  cardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: r('metin', K.white),
  },
  cardBody: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    color: r('metinYumusak', K.aFFFFFF_75),
    lineHeight: moderateScale(22),
  },
}));
