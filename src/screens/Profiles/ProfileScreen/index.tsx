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

const ProfileScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  // Mock data - replace with real data from hooks
  const walletBalance = '0.0004 BTC';
  const userTrades = [
    {
      id: '1',
      name: 'Diamond Sword',
      quantity: 2,
      price: '5000 USD',
      image: '',
    },
    {
      id: '2',
      name: 'Golden Armor',
      quantity: 1,
      price: '3500 USD',
      image: '',
    },
  ];
  const userItems = [
    {
      id: '1',
      name: 'Legendary Shield',
      description: 'Epic defense item',
      imageUrl: '',
    },
  ];
  const friends = [
    { id: '1', username: 'player123' },
    { id: '2', username: 'cryptomaster' },
  ];
  const notifications = [
    {
      id: '1',
      title: 'New Friend Request',
      body: '@johndoe wants to be your friend',
    },
  ];

  const isLoading = false;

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
              Your wallet information will be displayed here.
            </Text>
          </View>
        </ProfileItem>

        {/* Sales History / Trade */}
        <ProfileItem
          icon={<CalendarBlank color={theme.colors.text.muted2} />}
          text="Sales History"
          onPress={() => navigation.navigate('SalesHistory')}
        >
          {isLoading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : userTrades.length === 0 ? (
            <Text
              style={{
                color: theme.colors.text.muted2,
                textAlign: 'center',
                paddingVertical: 12,
              }}
            >
              No Sales Yet!
            </Text>
          ) : (
            <View>
              {userTrades.slice(0, 3).map(item => (
                <TradeItem
                  key={item.id}
                  tradeText={item.name}
                  quantity={item.quantity}
                  price={item.price}
                  imageName={item.image}
                  onClose={() => console.log('Close trade', item.id)}
                />
              ))}
              <UnderlineButton
                text="See all"
                onPress={() => console.log('Navigate to trades')}
              />
            </View>
          )}
        </ProfileItem>

        {/* Inventory */}
        <ProfileItem
          icon={<Storefront color={theme.colors.text.muted2} />}
          text="Inventory"
          onPress={() => navigation.navigate('Inventory')}
        >
          {isLoading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : userItems.length === 0 ? (
            <Text
              style={{
                color: theme.colors.text.muted2,
                textAlign: 'center',
                paddingVertical: 12,
              }}
            >
              No Items Yet!
            </Text>
          ) : (
            <View>
              {userItems.slice(0, 3).map(item => (
                <InventoryItem
                  key={item.id}
                  title={item.name}
                  description={item.description}
                  imageName={item.imageUrl}
                />
              ))}
              <UnderlineButton
                text="See all"
                onPress={() => navigation.navigate('Inventory')}
              />
            </View>
          )}
        </ProfileItem>

        {/* Friends */}
        <ProfileItem
          icon={<Users color={theme.colors.text.muted2} />}
          text="Friends"
          onPress={() => navigation.navigate('Friends')}
        >
          {isLoading ? (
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
                No friends yet
              </Text>
              <Text
                style={{
                  color: theme.colors.text.muted2,
                  textAlign: 'center',
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                Add players you meet to get matchmaking bonuses.
              </Text>
            </View>
          ) : (
            <View>
              {friends.slice(0, 3).map(item => (
                <FriendsItem key={item.id} username={item.username} />
              ))}
              <UnderlineButton
                text="See all"
                onPress={() => navigation.navigate('Friends')}
              />
            </View>
          )}
        </ProfileItem>

        {/* Notifications */}
        <ProfileItem
          icon={<Mail color={theme.colors.text.muted2} />}
          text="Notifications"
          onPress={() => navigation.navigate('Notifications')}
        >
          {isLoading ? (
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
                No notifications yet
              </Text>
              <Text
                style={{
                  color: theme.colors.text.muted2,
                  textAlign: 'center',
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                You will see notifications here when there are any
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
