import { View, Text } from 'react-native';
import React, { useState } from 'react';
import styles from './styles';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import BackHeader from '../../../components/BackHeader';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import UnderlineSegmentedPicker from '../SalesHistoryScreen/UnderlineSegmentedPicker';
import FriendsDetailItem from './FriendsDetailItem';
import FriendsRequestDetailItem from './FriendsRequestDetailItem';
import { SheetAPI } from '../../../store/sheetStore';
const FriendsScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [selectedTab, setSelectedTab] = useState(0);
  const tabs = ['Friends', 'Requests'];

  const handleDeleteFriend = () => {
    SheetAPI.open(
      'dialog',
      {
        title: 'Delete Friend',
        message: 'Are you sure you want to delete this friend?',
        secondary: {
          label: 'Cancel',
          onPress: () => {},
        },
        primary: {
          label: 'Delete',
          onPress: () => console.log('Delete friend'),
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
        initialSnapIndex: 0,
      },
    );
  };

  const handleAcceptRequest = () => {
    SheetAPI.open(
      'dialog',
      {
        title: 'Accept Request',
        message: 'Are you sure you want to accept this request?',
        primary: {
          label: 'Accept',
          onPress: () => console.log('Accept request'),
        },
        secondary: {
          label: 'Cancel',
          onPress: () => {},
        },
      },

      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
        initialSnapIndex: 0,
      },
    );
  };

  const handleRejectRequest = () => {
    SheetAPI.open(
      'dialog',
      {
        title: 'Reject Request',
        message: 'Are you sure you want to reject this request?',
        primary: {
          label: 'Reject',
          onPress: () => console.log('Reject request'),
        },
        secondary: {
          label: 'Cancel',
          onPress: () => {},
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
        initialSnapIndex: 0,
      },
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />
      <BackHeader
        onPress={() => navigation.goBack()}
        style={{
          paddingHorizontal: horizontalScale(16),
          paddingTop: verticalScale(16),
        }}
      />

      <View
        style={{
          paddingHorizontal: horizontalScale(16),
          marginTop: verticalScale(10),
          marginBottom: verticalScale(16),
        }}
      >
        <UnderlineSegmentedPicker
          selection={selectedTab}
          items={tabs}
          onSelectionChange={setSelectedTab}
        />
      </View>

      {selectedTab === 0 && (
        <FriendsDetailItem
          username="mahmutozkan"
          avatar="https://example.com/avatar.png"
          onDelete={handleDeleteFriend}
        />
      )}
      {selectedTab === 1 && (
        <FriendsRequestDetailItem
          username="mahmutozkan"
          avatar="https://example.com/avatar.png"
          onAccept={handleAcceptRequest}
          onReject={handleRejectRequest}
        />
      )}
    </View>
  );
};

export default FriendsScreen;
