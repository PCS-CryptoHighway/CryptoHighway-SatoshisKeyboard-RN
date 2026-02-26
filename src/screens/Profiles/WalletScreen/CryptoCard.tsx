import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface CryptoCardProps {
  coinSymbol: string;
  coinName: string;
  coinPrice: string;
  tetherPrice: string;
  pnl: string;
  averagePrice: string;
  onEarn?: () => void;
  onTrade?: () => void;
  isPnlPositive?: boolean; // To determine color
}

const CryptoCard: React.FC<CryptoCardProps> = ({
  coinSymbol,
  coinName,
  coinPrice,
  tetherPrice,
  pnl,
  averagePrice: _averagePrice,
  onEarn: _onEarn,
  onTrade: _onTrade,
  isPnlPositive = false,
}) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          borderBottomColor: theme.colors.surfaceVariant,
        },
      ]}
    >
      {/* Row 1: Symbol + Price */}
      <View style={styles.row}>
        <View style={styles.leftSection}>
          <View
            style={[
              styles.circle,
              {
                backgroundColor: theme.colors.onBackground,
              },
            ]}
          />
          <Text
            style={[
              styles.coinSymbol,
              {
                color: theme.colors.onBackground,
              },
            ]}
          >
            {coinSymbol}
          </Text>
        </View>

        <Text
          style={[
            styles.coinPrice,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          {coinPrice}
        </Text>
      </View>

      {/* Row 2: Name + Tether Price */}
      <View style={[styles.row, styles.subRow]}>
        <Text
          style={[
            styles.coinName,
            {
              color: theme.colors.text.muted2,
            },
          ]}
        >
          {coinName}
        </Text>

        <Text
          style={[
            styles.tetherPrice,
            {
              color: theme.colors.text.muted2,
            },
          ]}
        >
          {tetherPrice}
        </Text>
      </View>

      {/* Row 3: Today's PNL */}
      <View style={[styles.row, styles.subRow, styles.pnlRow]}>
        <Text
          style={[
            styles.label,
            {
              color: theme.colors.text.muted2,
            },
          ]}
        >
          Today's PNL
        </Text>

        <Text
          style={[
            styles.pnlValue,
            {
              color: isPnlPositive ? theme.colors.primary : theme.colors.error,
            },
          ]}
        >
          {pnl}
        </Text>
      </View>

      {/* Row 4: Average Price
      <View style={[styles.row, styles.subRow]}>
        <Text
          style={[
            styles.label,
            {
              color: theme.colors.text.muted2,
            },
          ]}
        >
          Average Price
        </Text>

        <Text
          style={[
            styles.averagePrice,
            {
              color: theme.colors.text.muted2,
            },
          ]}
        >
          {averagePrice}
        </Text>
      </View> */}

      {/* Row 5: Buttons
      <View style={[styles.row, styles.buttonRow]}>
        <View style={styles.buttonSpacer} />

        <TouchableOpacity
          onPress={onEarn}
          style={[
            styles.button,
            {
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <Text
            style={[
              styles.buttonText,
              {
                color: theme.colors.onBackground,
              },
            ]}
          >
            Earn
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onTrade}
          style={[
            styles.button,
            {
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <Text
            style={[
              styles.buttonText,
              {
                color: theme.colors.onBackground,
              },
            ]}
          >
            Trade
          </Text>
        </TouchableOpacity>
      </View> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(20),
    borderBottomWidth: 1,
    borderRadius: moderateScale(2),
    marginBottom: verticalScale(1),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(26),
  },
  subRow: {
    paddingLeft: horizontalScale(50),
    paddingRight: horizontalScale(26),
    marginTop: verticalScale(4),
  },
  pnlRow: {
    marginTop: verticalScale(12),
  },
  buttonRow: {
    marginTop: verticalScale(12),
    paddingRight: horizontalScale(26),
    paddingLeft: horizontalScale(26),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    width: horizontalScale(20),
    height: horizontalScale(20),
    borderRadius: horizontalScale(10),
    marginRight: horizontalScale(8),
  },
  coinSymbol: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  coinPrice: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(16),
  },
  coinName: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  tetherPrice: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  label: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  pnlValue: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  averagePrice: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  buttonSpacer: {
    flex: 1,
  },
  button: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(4),
    marginLeft: horizontalScale(8),
  },
  buttonText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
});

export default CryptoCard;
