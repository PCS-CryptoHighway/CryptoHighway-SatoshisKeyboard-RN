import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import React from 'react';
import styles from './styles';
import SubHeader from '../../../components/SubHeader';
import { GizliSekmeBasligi } from '../../../navigations/gizliSekme';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  verticalScale,
  moderateScale,
} from '../../../utils/metrics';
import Wallet from '../../../assets/icons/Wallet.svg';
import Users from '../../../assets/icons/Users.svg';
import Storefront from '../../../assets/icons/Storefront.svg';
import CalendarBlank from '../../../assets/icons/CalendarBlank.svg';
import Mail from '../../../assets/icons/email.svg';
import Signal from '../../../assets/icons/signal.svg';
import ProfileItem from './ProfileItem';
import TradeItem from './TradeItem';
import InventoryItem from './InventoryItem';
import FriendsItem from './FriendsItem';
import NotificationsItem from './NotificationsItem';
import UnderlineButton from './UnderlineButton';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import Spacer from '../../../components/Spacer';
import { useWallet, useFriends } from '../../../hook/profile/profile.hook';
import {
  useUserItems,
  useUserItem,
} from '../../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../../constants/items';
import { useLatestNotifications } from '../../../hook/notification.hook';
import { NotificationTopic } from '../../../services/notification/notification.types';
import { triggerFullRefresh } from '../../../store/refreshStore';
import { useTranslation } from 'react-i18next';
import { useUserStoreItems } from '../../../hook/profile/sale.hook';
import { formatNumberShort } from '../../../utils/price';
import { useUnreadCount } from '../../../hook/notification.hook';
import { kurEtiketi, sanalKurEtiketi } from '../../../sk/para/kurAdi';
import { SifirYasasi } from '../../../sk/sifir/sifir';
import { bilinenMetin, kalemMiktari } from '../../../sk/sifir/yokluk';
import { p1xKisa, p1xMetni, seciliParaDili } from '../../../sk/para/sanalDolar';

const ProfileScreen = () => {
  const r = useRenk();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { t } = useTranslation(undefined, { keyPrefix: 'profileScreen' });
  const { t: tKok } = useTranslation();
  const { t: tNotificationLabels } = useTranslation(undefined, {
    keyPrefix: 'notificationsScreen',
  });
  const { data: unreadData } = useUnreadCount();
  const unreadCount = unreadData?.count ?? 0;

  // Wallet
  const {
    data: wallet,
    isLoading: isWalletLoading,
    isError: isWalletError,
  } = useWallet();
  const { data: goldItem } = useUserItem(ITEM_CODES.GOLD);

  const walletBalance = React.useMemo(() => {
    if (isWalletLoading) return '...';
    // Okunamazsa 0 değil (RN-okunamaz): okunmadı/hata "—", "0" değil.
    if (!wallet || isWalletError) return `${SifirYasasi.unknownTight} ${sanalKurEtiketi()}`;
    // `usdBalance` P1X defteridir (100 P1X = $1) → `p1xMetni`.
    return `${bilinenMetin(wallet.usdBalance, b => p1xMetni(b, seciliParaDili()))} ${sanalKurEtiketi()}`;
  }, [isWalletLoading, isWalletError, wallet]);

  // Trades (Sales History preview) - use first 3 trades
  const { data: userStoreItems, isLoading: isUserStoreItemsLoading } =
    useUserStoreItems();

  const userStoreItemsPreview = React.useMemo(() => {
    const items =
      userStoreItems?.pages.flatMap(page => (page.data ? page.data : [])) ?? [];
    return items.slice(0, 3);
  }, [userStoreItems]);

  // Inventory preview - use first 3 items
  const { data: inventoryData, isLoading: isInventoryLoading } = useUserItems();

  const userItems = React.useMemo(() => {
    const items =
      inventoryData?.pages.flatMap(page => (page.data ? page.data : [])) ?? [];
    return items.slice(0, 3);
  }, [inventoryData]);

  // Friends - hook ile backend'den çekiliyor
  const { data: friendsData, isLoading: isFriendsLoading } = useFriends();

  const friends = React.useMemo(() => {
    if (!friendsData) return [];
    return friendsData.pages.flatMap(page => page.data).slice(0, 3);
  }, [friendsData]);

  const getNotificationIcon = React.useCallback(
    (topic?: NotificationTopic | null) => {
      switch (topic) {
        case 'MARKETPLACE':
          return (
            <Storefront
              color={r('soluk', K.textMutedDark2)}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'TRADE':
          return (
            <Wallet
              color={r('soluk', K.textMutedDark2)}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'SYSTEM':
          return (
            <Signal
              fill={r('soluk', K.textMutedDark2)}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'MARKETING':
          return (
            <Mail
              color={r('soluk', K.textMutedDark2)}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'SOCIAL':
          return (
            <Users
              color={r('soluk', K.textMutedDark2)}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        default:
          return (
            <Users
              color={r('soluk', K.textMutedDark2)}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
      }
    },
    [r],
  );

  const { data: latestNotifications, isLoading: isNotificationsLoading } =
    useLatestNotifications(3);

  const notifications = latestNotifications ?? [];

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      {/* X94 (X76 R8): Classic gizli sekmede başlık + geri. */}
      <GizliSekmeBasligi baslik={tKok('sidebar.profile')} />
      <SubHeader
        paraGizli
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />
      <ScrollView
        style={[styles.container]}
        showsVerticalScrollIndicator={false}
      >
        {/* Wallet */}
        <ProfileItem
          icon={<Wallet color={r('soluk', K.textMutedDark2)} />}
          text={walletBalance}
          onPress={() => navigation.navigate('Wallet')}
        >
          <View
            style={{
              paddingHorizontal: horizontalScale(10),
              paddingVertical: verticalScale(12),
            }}
          >
            {/* USD Balance */}
            <View style={{ marginBottom: verticalScale(12) }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: r('soluk', K.textMutedDark2),
                    fontSize: moderateScale(12),
                  }}
                >
                  {sanalKurEtiketi()}
                </Text>
                <Text
                  style={{
                    color: r('metin', K.white2),
                    fontSize: moderateScale(14),
                    fontFamily: 'Inter-Bold',
                  }}
                >
                  {bilinenMetin(wallet?.usdBalance, b => p1xKisa(b, seciliParaDili()))}
                </Text>
              </View>
            </View>

            {/* Gold Balance */}
            <View>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: r('soluk', K.textMutedDark2),
                    fontSize: moderateScale(12),
                  }}
                >
                  GOLD
                </Text>
                <Text
                  style={{
                    color: r('metin', K.white2),
                    fontSize: moderateScale(14),
                    fontFamily: 'Inter-Bold',
                  }}
                >
                  {bilinenMetin(kalemMiktari(goldItem), q => formatNumberShort(String(q)))} GOLD
                </Text>
              </View>
            </View>
          </View>
        </ProfileItem>

        {/* Sales History / Trade */}
        <ProfileItem
          icon={<CalendarBlank color={r('soluk', K.textMutedDark2)} />}
          text={t('sales.title')}
          onPress={() => navigation.navigate('SalesHistory')}
        >
          {isUserStoreItemsLoading ? (
            <ActivityIndicator color={r('vurgu', K.cyan)} />
          ) : userStoreItemsPreview.length === 0 ? (
            <Text
              style={{
                color: r('soluk', K.textMutedDark2),
                textAlign: 'center',
                paddingVertical: 12,
              }}
            >
              {t('sales.empty_state')}
            </Text>
          ) : (
            <View>
              {userStoreItemsPreview.map(item => (
                <TradeItem
                  key={item.id}
                  imageName={item.imageUrl}
                  tradeText={item.name}
                  quantity={item.quantity ?? 1}
                  price={`${item.price} ${kurEtiketi(item.currency)}`}
                />
              ))}
              <UnderlineButton
                text={t('sales.seeAll')}
                onPress={() => navigation.navigate('SalesHistory')}
              />
            </View>
          )}
        </ProfileItem>

        {/* Inventory */}
        <ProfileItem
          icon={<Storefront color={r('soluk', K.textMutedDark2)} />}
          text={t('inventory.title')}
          onPress={() => navigation.navigate('Inventory')}
        >
          {isInventoryLoading ? (
            <ActivityIndicator color={r('vurgu', K.cyan)} />
          ) : userItems.length === 0 ? (
            <Text
              style={{
                color: r('soluk', K.textMutedDark2),
                textAlign: 'center',
                paddingVertical: 12,
              }}
            >
              {t('inventory.empty')}
            </Text>
          ) : (
            <View>
              {userItems.map(item => (
                <InventoryItem
                  key={item.id}
                  title={item.name}
                  description={item.description}
                  imageName={item.imageUrl}
                />
              ))}
              <UnderlineButton
                text={t('inventory.seeAll')}
                onPress={() => navigation.navigate('Inventory')}
              />
            </View>
          )}
        </ProfileItem>

        {/* Friends */}
        <ProfileItem
          icon={<Users color={r('soluk', K.textMutedDark2)} />}
          text={t('friends.title')}
          onPress={() => {
            navigation.navigate('Friends');
            // FriendsScreen'e gidince refresh tetikle
            triggerFullRefresh('Friends');
          }}
        >
          {isFriendsLoading ? (
            <ActivityIndicator color={r('vurgu', K.cyan)} />
          ) : friends.length === 0 ? (
            <View style={{ paddingVertical: 12, paddingHorizontal: 16 }}>
              <Text
                style={{
                  color: r('soluk', K.textMutedDark2),
                  textAlign: 'center',
                  fontSize: 12,
                }}
              >
                {t('friends.emptyTitle')}
              </Text>
              <Text
                style={{
                  color: r('soluk', K.textMutedDark2),
                  textAlign: 'center',
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                {t('friends.emptyDescription')}
              </Text>
            </View>
          ) : (
            <View>
              {friends.map(item => (
                <FriendsItem
                  key={item.id}
                  username={item.username}
                  avatar={item.avatarUrl}
                />
              ))}
              {friendsData &&
                friendsData.pages.flatMap(page => page.data).length > 3 && (
                  <UnderlineButton
                    text={t('friends.seeAll')}
                    onPress={() => navigation.navigate('Friends')}
                  />
                )}
            </View>
          )}
        </ProfileItem>

        {/* Notifications */}
        <ProfileItem
          icon={<Mail color={r('soluk', K.textMutedDark2)} />}
          text={t('notifications.title')}
          onPress={() => navigation.navigate('Notifications')}
          badgeCount={unreadCount}
        >
          {isNotificationsLoading ? (
            <ActivityIndicator color={r('vurgu', K.cyan)} />
          ) : notifications.length === 0 ? (
            <View style={{ paddingVertical: 12, paddingHorizontal: 16 }}>
              <Text
                style={{
                  color: r('soluk', K.textMutedDark2),
                  textAlign: 'center',
                  fontSize: 12,
                }}
              >
                {t('notifications.emptyTitle')}
              </Text>
              <Text
                style={{
                  color: r('soluk', K.textMutedDark2),
                  textAlign: 'center',
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                {t('notifications.emptyDescription')}
              </Text>
            </View>
          ) : (
            <View>
              {notifications.map(item => (
                <NotificationsItem
                  key={item.id}
                  icon={getNotificationIcon(item.topic)}
                  notificationName={tNotificationLabels(
                    `topics.${item.topic ?? 'SYSTEM'}`,
                  )}
                  title={item.title}
                  description={item.body}
                />
              ))}
              <UnderlineButton
                text={t('notifications.seeAll')}
                onPress={() => navigation.navigate('Notifications')}
              />
            </View>
          )}
        </ProfileItem>
        <Spacer height={verticalScale(25)} />
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;
