import React, { useState, useCallback } from 'react';
import { Text, View, StyleSheet, Pressable } from 'react-native';
import { SheetAPI } from '../../store/sheetStore';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';
import { dismissLeverageWarningFor30Days } from '../../utils/leverageWarningStorage';
import WarningIcon from '../../assets/icons/warning.svg';

type Props = {
  id: string;
  onConfirm: () => void;
};

export const LeverageWarningBody: React.FC<Props> = ({ id, onConfirm }) => {
  const { theme } = useTheme();
  const [dontShowFor30Days, setDontShowFor30Days] = useState(false);

  const handleConfirm = useCallback(async () => {
    if (dontShowFor30Days) {
      await dismissLeverageWarningFor30Days();
    }
    SheetAPI.close(id);
    onConfirm();
  }, [id, onConfirm, dontShowFor30Days]);

  return (
    <View style={styles.wrap}>
      <View style={styles.iconContainer}>
        <WarningIcon
          width={moderateScale(48)}
          height={moderateScale(48)}
          fill={COLORS.secondary}
        />
      </View>

      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        Kaldıraçlı İşlem Uyarısı
      </Text>

      <View style={styles.messageContainer}>
        <Text style={[styles.message, { color: theme.colors.text.muted2 }]}>
          • Signal sayfasındaki analizler dışında hareket ediyorsunuz
        </Text>
        <Text style={[styles.message, { color: theme.colors.text.muted2 }]}>
          • Bu bir oyun deneyimidir, gerçek borsa değildir
        </Text>
        <Text style={[styles.message, { color: theme.colors.text.muted2 }]}>
          • İstatistikler Binance API'den çekilmektedir
        </Text>
      </View>

      <Pressable
        style={styles.checkboxRow}
        onPress={() => setDontShowFor30Days(!dontShowFor30Days)}
      >
        <View
          style={[
            styles.checkbox,
            {
              borderColor: theme.colors.primary,
              backgroundColor: dontShowFor30Days
                ? theme.colors.primary
                : 'transparent',
            },
          ]}
        >
          {dontShowFor30Days && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text
          style={[styles.checkboxLabel, { color: theme.colors.text.muted }]}
        >
          30 gün boyunca gösterme
        </Text>
      </Pressable>

      <Pressable
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleConfirm}
      >
        <Text style={styles.buttonText}>Devam Et</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(24),
    paddingHorizontal: horizontalScale(20),
  },
  iconContainer: {
    marginBottom: verticalScale(16),
  },
  title: {
    fontSize: moderateScale(18),
    fontFamily: 'DMSans-Bold',
    marginBottom: verticalScale(16),
    textAlign: 'center',
  },
  messageContainer: {
    width: '100%',
    marginBottom: verticalScale(20),
  },
  message: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Regular',
    lineHeight: moderateScale(22),
    marginBottom: verticalScale(4),
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(20),
    alignSelf: 'flex-start',
  },
  checkbox: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(4),
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(10),
  },
  checkmark: {
    color: 'white',
    fontSize: moderateScale(14),
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Medium',
  },
  button: {
    width: '100%',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: moderateScale(16),
    fontFamily: 'DMSans-SemiBold',
  },
});
