import React, { useMemo } from 'react';
import { Text, View, Image, Pressable, Alert } from 'react-native';
import { useProfile, useWallet } from '../../../../hook/profile/profile.hook';
import Spacer from '../../../../components/Spacer';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { ekranStili } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { useShowcaseQuery } from '../../hooks/useShowcase';
import { useTranslation } from 'react-i18next';
import { ShowcaseItem } from '../../services/showcase.service';
import { bilinenMetin, cuzdanBakiyesi } from '../../../../sk/sifir/yokluk';
import { p1xKisa, seciliParaDili } from '../../../../sk/para/sanalDolar';
import { useBadgeStatus, useLFAGameItems } from '../../../../hook/LFA/lfa.hook';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { esyaAdiBul, rozetYuvasiEtiketi } from '../../../../sk/lfa/rozetPasif';
import { usePasifUykuBildirimi } from '../../../../sk/lfa/usePasifUykuBildirimi';

const AccountInfo = () => {
  const styles = useStyles();
  const { data: profile } = useProfile();
  const { data: wallet } = useWallet();
  const { data: showcase } = useShowcaseQuery();
  const { data: badgeStatus } = useBadgeStatus();
  // KARAR 105: toast'taki eşya adı sunucudan (Activity'de EkipmanBolumu aynı sorguyu okur, önbellek ortak).
  const { data: lfaKalemleri } = useLFAGameItems();
  const { t } = useTranslation();
  const { navigateTo } = useAppNavigation();

  // Okunamazsa 0 değil (RN-okunamaz): cüzdan okunmadıysa "—", "$0" değil.
  // Bakiye P1X defteridir (100 P1X = $1) → `p1xKisa`.
  const balance = cuzdanBakiyesi(wallet, 'ACTIVITY');
  const items = showcase || [];
  const slots = [0, 1, 2];

  const equippedCount = useMemo(() => {
    return badgeStatus?.setItems?.filter(i => i.equipped).length ?? 0;
  }, [badgeStatus]);

  const isComplete = badgeStatus?.setComplete ?? false;
  // D7: uyuyan pasif ilk görüşte bir kez toast (zil sunucudan).
  const aktifKod = badgeStatus?.activeBadge?.itemCode;
  usePasifUykuBildirimi(badgeStatus?.activeBadge, aktifKod ? esyaAdiBul(aktifKod, [lfaKalemleri?.data]) : null);

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{profile?.name}</Text>
      <Spacer height={verticalScale(8)} />
      <Text style={styles.balance}>{bilinenMetin(balance, b => p1xKisa(b, seciliParaDili()))}</Text>
      <Spacer height={verticalScale(24)} />
      <View style={styles.itemSection}>
        {slots.map(index => {
          if (index === 0) {
            return (
              <BadgeSlot
                key="badge"
                isComplete={isComplete}
                equippedCount={equippedCount}
                displayName={badgeStatus?.activeBadge?.displayName}
                // KARAR 66/67: "70×" yanlıştı (yüzde Gold bonusu, sanal $ çarpanı değil).
                passiveLabel={rozetYuvasiEtiketi(badgeStatus?.activeBadge)}
                onPress={() => navigateTo('LfaEquipment')}
              />
            );
          }
          const item = items[index - 1]; // Shift by 1 since slot 0 is badge
          return (
            <ShowcaseSlot
              key={index}
              item={item}
              emptyText={t('activity.showcaseSlot')}
            />
          );
        })}
      </View>
    </View>
  );
};

export default AccountInfo;

// ── Badge Slot ──────────────────────────────────────────

type BadgeSlotProps = {
  isComplete: boolean;
  equippedCount: number;
  displayName?: string;
  passiveLabel: string;
  onPress: () => void;
};

const BadgeSlot = ({
  isComplete,
  equippedCount,
  displayName,
  passiveLabel,
  onPress,
}: BadgeSlotProps) => {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.itemContainer,
        isComplete && styles.badgeSlotActive,
      ]}
    >
      {isComplete ? (
        <>
          <Text style={styles.badgeIcon}>👑</Text>
          <Text style={styles.badgeMultiplierText} numberOfLines={1} adjustsFontSizeToFit>
            {passiveLabel}
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.badgeLockIcon}>🔒</Text>
          <Text style={styles.badgeProgressText}>
            {equippedCount}/3
          </Text>
        </>
      )}
    </Pressable>
  );
};

// ── Showcase Slot ───────────────────────────────────────

type ShowcaseSlotProps = {
  item?: ShowcaseItem;
  emptyText: string;
};

const ShowcaseSlot = ({ item, emptyText }: ShowcaseSlotProps) => {
  const styles = useStyles();
  const { t } = useTranslation();

  const handlePress = () => {
    Alert.alert(
      t('activity.showcaseAlert.title'),
      t('activity.showcaseAlert.message'),
    );
  };

  return (
    <Pressable onPress={handlePress} style={styles.itemContainer}>
      {item ? (
        <>
          <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
          <Text style={styles.itemName} numberOfLines={1}>
            {item.name} {item.level > 0 ? `+${item.level}` : ''}
          </Text>
        </>
      ) : (
        <Text style={styles.emptyText}>{emptyText}</Text>
      )}
    </Pressable>
  );
};

export const useStyles = ekranStili(r => ({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemContainer: {
    height: verticalScale(64),
    width: horizontalScale(72),
    borderRadius: 10,
    backgroundColor: r('kart', K.aFFFFFF_10),
    borderWidth: 1,
    borderColor: r('cizgi', K.aFFFFFF_05),
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(4),
  },
  badgeSlotActive: {
    borderColor: r('kimlik', K.hFFD70066),
    backgroundColor: r('kimlik', K.aFFD700_08),
  },
  name: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: r('metinYumusak', K.white80),
  },
  balance: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(40),
    color: r('metin', K.white),
  },
  itemSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(8),
  },
  itemName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: r('metinYumusak', K.white80),
    marginTop: verticalScale(4),
    textAlign: 'center',
  },
  itemImage: {
    width: moderateScale(32),
    height: moderateScale(32),
    resizeMode: 'contain',
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: r('solukIkincil', K.hFFFFFF80),
    textAlign: 'center',
  },
  // Badge slot
  badgeIcon: {
    fontSize: moderateScale(22),
  },
  badgeMultiplierText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    color: r('altinMetin', K.lfaGold),
    marginTop: verticalScale(2),
  },
  badgeLockIcon: {
    fontSize: moderateScale(18),
  },
  badgeProgressText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    color: r('soluk', K.hFFFFFF80),
    marginTop: verticalScale(2),
  },
}));
