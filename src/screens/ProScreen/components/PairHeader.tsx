import React from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { ITradePair } from '../../../services/marketplace/marketplace.types';
import { Icon } from '../../../components/Icon';

interface PairHeaderProps {
  pair: ITradePair | null;
  onPress: () => void;
}

const PairHeader: React.FC<PairHeaderProps> = ({ pair, onPress }) => {
  const { theme } = useTheme();

  return (
    <Pressable
      style={[styles.container, { backgroundColor: theme.colors.surface }]}
      onPress={onPress}
    >
      <View style={styles.pairInfo}>
        {pair?.baseItemImageUrl ? (
          <Image
            source={{ uri: pair.baseItemImageUrl }}
            style={styles.pairIcon}
            resizeMode="contain"
          />
        ) : (
          <View
            style={[
              styles.pairIconPlaceholder,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <Text
              style={[styles.pairIconText, { color: theme.colors.text.muted }]}
            >
              ?
            </Text>
          </View>
        )}

        <View style={styles.pairDetails}>
          <Text style={[styles.pairName, { color: theme.colors.onBackground }]}>
            {pair ? `${pair.baseItemName}` : 'Select Pair'}
          </Text>
          <Text style={[styles.pairQuote, { color: theme.colors.text.muted }]}>
            {pair
              ? pair.quoteAsset === 'USD'
                ? '/ USD'
                : `/ ${pair.quoteItemName}`
              : 'Tap to choose'}
          </Text>
        </View>
      </View>

      <Icon name="down" size={20} color={theme.colors.text.muted} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(16),
    paddingVertical: verticalScale(12),
    marginHorizontal: moderateScale(16),
    marginTop: verticalScale(8),
    borderRadius: moderateScale(12),
  },
  pairInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pairIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
  },
  pairIconPlaceholder: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  pairIconText: {
    fontSize: moderateScale(18),
    fontFamily: 'DMSans-Bold',
  },
  pairDetails: {
    marginLeft: moderateScale(12),
  },
  pairName: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(18),
  },
  pairQuote: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(13),
    marginTop: verticalScale(2),
  },
});

export default PairHeader;
