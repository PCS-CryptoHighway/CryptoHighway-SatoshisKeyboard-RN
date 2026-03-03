import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import { forwardRef } from 'react';
import { Image, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import X from '../assets/icons/cancel.svg';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import Spacer from '../Spacer';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';

type BottomSheetModelProps = {
  image: any;
  title: string;
  subtitle: string;
  onClose: () => void;
};

const ForgotPasswordBottomSheet = forwardRef<
  BottomSheetModal,
  BottomSheetModelProps
>(({ image, title, subtitle, onClose }, ref) => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, {
    keyPrefix: 'forgotPassword.sheet',
  });
  const insets = useSafeAreaInsets();
  return (
    <BottomSheetModal
      ref={ref}
      index={0}
      handleComponent={null}
      backgroundStyle={{
        borderTopLeftRadius: moderateScale(36),
        borderTopRightRadius: moderateScale(36),
        backgroundColor: COLORS.surface2Active,
      }}
    >
      <BottomSheetView style={[styles.container]}>
        <Pressable style={styles.cancel} onPress={onClose}>
          <X color={COLORS.white} />
        </Pressable>
        <Spacer height={verticalScale(60)} />
        <Image source={image} style={styles.image} />
        <Spacer height={verticalScale(30)} />
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>
          {title}
        </Text>
        <Spacer height={verticalScale(45)} />
        <Text style={[styles.subtitle, { color: theme.colors.onSurface }]}>
          {subtitle}
        </Text>
        <Spacer height={verticalScale(100 + insets.bottom)} />
      </BottomSheetView>
    </BottomSheetModal>
  );
});

export default ForgotPasswordBottomSheet;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  cancel: {
    position: 'absolute',
    top: verticalScale(25),
    right: horizontalScale(25),
  },
  image: {
    height: verticalScale(150),
    width: verticalScale(150),
  },
  title: {
    ...TYPOGRAPHY.subtitle,
    fontFamily: 'DMSans-SemiBold',
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
  },
  mail: {
    ...TYPOGRAPHY.body,
    fontFamily: 'DMSans-SemiBold',
    textAlign: 'center',
  },
});
