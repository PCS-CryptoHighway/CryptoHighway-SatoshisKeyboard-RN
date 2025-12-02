import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import React from 'react';
import styles from './styles';
import SubHeader from '../../../components/SubHeader';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import Wallet from '../../../assets/icons/Wallet.svg';
import Users from '../../../assets/icons/Users.svg';
import Storefront from '../../../assets/icons/Storefront.svg';
import CalendarBlank from '../../../assets/icons/CalendarBlank.svg';
import Mail from '../../../assets/icons/email.svg';
import ProfileItem from './ProfileItem';
import TradeItem from './TradeItem';
import InventoryItem from './InventoryItem';
import FriendsItem from './FriendsItem';
import NotificationsItem from './NotificationsItem';
import UnderlineButton from './UnderlineButton';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import Spacer from '../../../components/Spacer';
import { useWallet } from '../../../hook/profile/profile.hook';
import { useUserItems } from '../../../hook/inventory/inventory.hook';
import { useMarketFeed } from '../../../hook/market/market.hook';
import { useTranslation } from 'react-i18next';

const ProfileScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { t } = useTranslation(undefined, { keyPrefix: 'profileScreen' });

  // Wallet
  const {
    data: wallet,
    isLoading: isWalletLoading,
    isError: isWalletError,
  } = useWallet();

  const walletBalance = React.useMemo(() => {
    if (isWalletLoading) return '...';
    if (!wallet || isWalletError) return '0 USD';
    return `${wallet.usdBalance} USD`;
  }, [isWalletLoading, isWalletError, wallet]);

  // Trades (Sales History preview) - use first 3 trades
  const {
    data: tradesData,
    isLoading: isTradesLoading,
  } = useMarketFeed('trades');

  const userTrades = React.useMemo(() => {
    const items =
      tradesData?.pages.flatMap(page => (page.data ? page.data : [])) ?? [];
    return items.slice(0, 3);
  }, [tradesData]);

  // Inventory preview - use first 3 items
  const { data: inventoryData, isLoading: isInventoryLoading } = useUserItems();

  const userItems = React.useMemo(() => {
    const items =
      inventoryData?.pages.flatMap(page => (page.data ? page.data : [])) ?? [];
    return items.slice(0, 3);
  }, [inventoryData]);

  // Friends & notifications - henüz backend entegrasyonu yok, mock olarak kalsın
  const friends = React.useMemo(
    () => [
      { id: '1', username: 'player123' },
      { id: '2', username: 'cryptomaster' },
    ],
    [],
  );

  const notifications = React.useMemo(
    () => [
      {
        id: '1',
        title: 'New Friend Request',
        body: '@johndoe wants to be your friend',
      },
    ],
    [],
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />
      <ScrollView
        style={[styles.container]}
        showsVerticalScrollIndicator={false}
      >
        {/* Wallet */}
        <ProfileItem
          icon={<Wallet color={theme.colors.text.muted2} />}
          text={walletBalance}
          onPress={() => navigation.navigate('Wallet')}
        >
          <View style={{ paddingHorizontal: horizontalScale(10) }}>
            <Text
              style={{ color: theme.colors.text.muted2, textAlign: 'center' }}
            >
              {t('wallet.description')}
            </Text>
          </View>
        </ProfileItem>

        {/* Sales History / Trade */}
        <ProfileItem
          icon={<CalendarBlank color={theme.colors.text.muted2} />}
          text={t('sales.title')}
          onPress={() => navigation.navigate('SalesHistory')}
        >
          {isTradesLoading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : userTrades.length === 0 ? (
            <Text
              style={{
                color: theme.colors.text.muted2,
                textAlign: 'center',
                paddingVertical: 12,
              }}
            >
              {t('sales.empty')}
            </Text>
          ) : (
            <View>
              {userTrades.map(item => (
                <TradeItem
                  key={item.id}
                  tradeText={item.symbol}
                  quantity={1}
                  price={item.sizeUsd}
                  imageName={''}
                  onClose={() => console.log('Close trade', item.id)}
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
          icon={<Storefront color={theme.colors.text.muted2} />}
          text={t('inventory.title')}
          onPress={() => navigation.navigate('Inventory')}
        >
          {isInventoryLoading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : userItems.length === 0 ? (
            <Text
              style={{
                color: theme.colors.text.muted2,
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
          icon={<Users color={theme.colors.text.muted2} />}
          text={t('friends.title')}
          onPress={() => navigation.navigate('Friends')}
        >
          {false ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : friends.length === 0 ? (
            <View style={{ paddingVertical: 12, paddingHorizontal: 16 }}>
              <Text
                style={{
                  color: theme.colors.text.muted2,
                  textAlign: 'center',
                  fontSize: 12,
                }}
              >
                {t('friends.emptyTitle')}
              </Text>
              <Text
                style={{
                  color: theme.colors.text.muted2,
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
              {friends.slice(0, 3).map(item => (
                <FriendsItem key={item.id} username={item.username} />
              ))}
              <UnderlineButton
                text={t('friends.seeAll')}
                onPress={() => navigation.navigate('Friends')}
              />
            </View>
          )}
        </ProfileItem>

        {/* Notifications */}
        <ProfileItem
          icon={<Mail color={theme.colors.text.muted2} />}
          text={t('notifications.title')}
          onPress={() => navigation.navigate('Notifications')}
        >
          {false ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : notifications.length === 0 ? (
            <View style={{ paddingVertical: 12, paddingHorizontal: 16 }}>
              <Text
                style={{
                  color: theme.colors.text.muted2,
                  textAlign: 'center',
                  fontSize: 12,
                }}
              >
                {t('notifications.emptyTitle')}
              </Text>
              <Text
                style={{
                  color: theme.colors.text.muted2,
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
              {notifications.slice(0, 3).map(item => (
                <NotificationsItem
                  key={item.id}
                  icon={
                    <Users
                      color={theme.colors.text.muted2}
                      width={horizontalScale(20)}
                      height={horizontalScale(20)}
                    />
                  }
                  notificationName="Social"
                  title={item.title}
                  description={item.body}
                />
              ))}
              <UnderlineButton
                text="See all"
                onPress={() => console.log('Navigate to notifications')}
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
