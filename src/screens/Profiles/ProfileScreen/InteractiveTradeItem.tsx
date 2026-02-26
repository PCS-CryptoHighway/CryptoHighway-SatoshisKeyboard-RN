import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import Check from '../../../assets/icons/Check.svg';
import Cancel from '../../../assets/icons/cancel.svg';

interface InteractiveTradeItemProps {
  isInteractive?: boolean;
  imageName?: string;
  tradeText: string;
  quantity?: number;
  price?: string;
  requestPrice: string;
  status?: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  onPress?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
}

const InteractiveTradeItem: React.FC<InteractiveTradeItemProps> = ({
  isInteractive = false,
  imageName = 'bodies_circle',
  tradeText,
  quantity,
  price = '5000 USD',
  requestPrice = '5200 USD',
  status: _status,
  onPress,
  onAccept,
  onReject,
}) => {
  const { theme } = useTheme();

  const displayName =
    typeof quantity === 'number' && quantity > 0
      ? `${tradeText} x${quantity}`
      : tradeText;

  const Container: React.ElementType = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
        },
      ]}
      {...(onPress ? { onPress } : {})}
    >
      {/* Left Side: Image + Text */}
      <View style={styles.leftSection}>
        <Image
          source={
            imageName && imageName.startsWith('http')
              ? { uri: imageName }
              : require('../../../assets/images/box.png')
          }
          style={styles.image}
        />

        <Text
          style={[
            styles.tradeText,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          {displayName}
        </Text>
      </View>

      {/* Right Side: Prices + Buttons */}
      <View style={styles.rightSection}>
        <Text
          style={[
            styles.price,
            {
              color: theme.colors.text.muted2,
            },
          ]}
        >
          {price}
        </Text>

        <Text
          style={[
            styles.requestPrice,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          {requestPrice}
        </Text>

        {isInteractive && (
          <>
            {/* Accept Button with Circle */}
            <TouchableOpacity
              onPress={onAccept}
              style={[
                styles.circleButton,
                {
                  backgroundColor: theme.colors.primary,
                },
              ]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Check
                width={horizontalScale(14)}
                height={horizontalScale(14)}
                fill="#FFF"
              />
            </TouchableOpacity>

            {/* Reject Button with Circle */}
            <TouchableOpacity
              onPress={onReject}
              style={[
                styles.circleButton,
                styles.rejectButton,
                {
                  backgroundColor: theme.colors.error || '#FF4444',
                },
              ]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Cancel
                width={horizontalScale(14)}
                height={horizontalScale(14)}
                fill="#FFF"
              />
            </TouchableOpacity>
          </>
        )}
      </View>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center', // Changed from 'center' to allow height expansion
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(8),
    borderRadius: moderateScale(4),
    marginBottom: verticalScale(8),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: horizontalScale(8),
  },
  image: {
    width: horizontalScale(30),
    height: horizontalScale(30),
    borderRadius: moderateScale(15),
    marginTop: verticalScale(2), // Align with text
  },
  tradeText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(16),
    marginLeft: horizontalScale(6),
    flex: 1,
    alignSelf: 'center',
    flexWrap: 'wrap', // Allow text to wrap to multiple lines
  },
  price: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(16),
    marginLeft: horizontalScale(6),
  },
  requestPrice: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(16),
    marginLeft: horizontalScale(6),
  },
  circleButton: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    borderRadius: horizontalScale(12), // Perfect circle
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: horizontalScale(8),
  },
  rejectButton: {
    marginRight: horizontalScale(6),
  },
});

export default InteractiveTradeItem;
