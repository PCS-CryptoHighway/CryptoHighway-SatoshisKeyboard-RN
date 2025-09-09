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

const ForgotPasswordBottomSheet = forwardRef<
  BottomSheetModal,
  { email: string; onClose: () => void }
>(({ email, onClose }, ref) => {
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
        backgroundColor: theme.colors.surface,
      }}
    >
      <BottomSheetView style={[styles.container]}>
        <Pressable style={styles.cancel} onPress={onClose}>
          <X color={COLORS.white} />
        </Pressable>
        <Spacer height={verticalScale(60)} />
        <Image source={IMAGES.mail_send} style={styles.image} />
        <Spacer height={verticalScale(30)} />
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>
          {t('title')}
        </Text>
        <Spacer height={verticalScale(45)} />
        <Text style={[styles.subtitle, { color: theme.colors.onSurface }]}>
          {t('subtitle')}
        </Text>
        <Text style={[styles.mail, { color: theme.colors.onSurface }]}>
          {email}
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
