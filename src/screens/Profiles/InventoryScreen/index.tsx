import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import React from 'react';
import styles from './styles';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import SubHeader from '../../../components/SubHeader';
import BackHeader from '../../../components/BackHeader';
import InventoryPageItem from './InventoryPageItem';
import { useUserItems } from '../../../hook/inventory/inventory.hook';
import { ProfileStackParamList } from '../../../navigations/types';

const InventoryScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { data, isLoading } = useUserItems();

  // Flatten pages data
  const userItems = React.useMemo(() => {
    return data?.pages.flatMap(page => page.data) ?? [];
  }, [data]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
        },
      ]}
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

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : userItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text
            style={{
              fontFamily: 'DMSans-Bold',
              fontSize: moderateScale(14),
              color: theme.colors.onBackground,
            }}
          >
            No Items Yet
          </Text>
        </View>
      ) : (
        <ScrollView
          style={{ marginTop: verticalScale(16) }}
          showsVerticalScrollIndicator={false}
        >
          {userItems.map(item => (
            <InventoryPageItem
              key={item.id}
              imageName={item.imageUrl}
              quantity={item.quantity}
              title={item.name}
              description={item.description}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default InventoryScreen;
