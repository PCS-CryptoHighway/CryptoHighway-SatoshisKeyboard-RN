import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import { forwardRef, useRef } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { IMAGES } from '../../constants/images';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';
import Spacer from '../../components/Spacer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import X from '../../assets/icons/cancel.svg';
import { COLORS } from '../../theme/colors';

const ResetPasswordBottomSheet = forwardRef<
  BottomSheetModal,
  { onClose: () => void }
>(({ onClose }, ref) => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, {
    keyPrefix: 'resetpassword.bottomsheet',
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
        backgroundColor: theme.colors.surface,
      }}
    >
      <BottomSheetView style={[styles.container]}>
        <Pressable style={styles.cancel} onPress={onClose}>
          <X color={COLORS.white} />
        </Pressable>
        <Spacer height={verticalScale(60)} />
        <Image source={IMAGES.reset_password} style={styles.image} />
        <Spacer height={verticalScale(30)} />
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>
          {t('title')}
        </Text>
        <Spacer height={verticalScale(45)} />
        <Text style={[styles.subtitle, { color: theme.colors.onSurface }]}>
          {t('subtitle')}
        </Text>
        <Spacer height={verticalScale(100 + insets.bottom)} />
      </BottomSheetView>
    </BottomSheetModal>
  );
});

export default ResetPasswordBottomSheet;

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
    height: verticalScale(191),
    width: verticalScale(145),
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
