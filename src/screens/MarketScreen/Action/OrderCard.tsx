import { Pressable, StyleSheet, Text, View } from 'react-native';
import OrderInput from './OrderInput';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import Spacer from '../../../components/Spacer';

const OrderCard = () => {
  const [value, setValue] = useState('');
  const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET'>('LIMIT');
  return (
    <View>
      <OrderInput
        value={value}
        onChange={setValue}
        enabled={orderType === 'LIMIT'}
        left={true}
        currency="$"
      />
      <Spacer height={verticalScale(4)} />
      <View style={styles.orderWrapper}>
        <OrderItem
          orderType="LIMIT"
          onPress={() => setOrderType('LIMIT')}
          selected={orderType === 'LIMIT'}
        />
        <OrderItem
          orderType="MARKET"
          onPress={() => setOrderType('MARKET')}
          selected={orderType === 'MARKET'}
        />
      </View>
    </View>
  );
};

export default OrderCard;

const OrderItem = ({
  orderType,
  onPress,
  selected,
}: {
  orderType: 'LIMIT' | 'MARKET';
  onPress: () => void;
  selected: boolean;
}) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const text =
    orderType === 'LIMIT' ? t('orderCard.limit') : t('orderCard.market');
  return (
    <Pressable
      style={[
        styles.orderButton,
        {
          backgroundColor: selected ? theme.colors.surface : 'transparent',
        },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.orderButtonText,
          {
            color: theme.colors.onBackground,
            fontFamily: selected ? 'DMSans-SemiBold' : 'DMSans-Regular',
          },
        ]}
      >
        {text}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  orderCardContainer: {
    width: horizontalScale(140),
  },
  orderWrapper: {
    flexDirection: 'row',
    width: '100%',
  },
  orderButton: {
    flex: 1,
    height: verticalScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(2),
  },
  orderButtonText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(10),
  },
});
