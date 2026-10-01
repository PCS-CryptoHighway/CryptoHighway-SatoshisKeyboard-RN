import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import { horizontalScale, moderateScale, verticalScale } from '../../../../../utils/metrics';
import { OrderMode } from '../../../store/terminalStore';

type MerchantOrderModeSwitchProps = {
  mode: OrderMode;
  onChange: (mode: OrderMode) => void;
};

const MerchantOrderModeSwitch = ({ mode, onChange }: MerchantOrderModeSwitchProps) => {
  const { t } = useTranslation();
  const styles = useStyles();

  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.button, mode === 'market' && styles.activeButton]}
        onPress={() => onChange('market')}
      >
        <Text style={[styles.text, mode === 'market' && styles.activeText]}>
          {t('terminal.mode.market')}
        </Text>
      </Pressable>
      <Pressable
        style={[styles.button, mode === 'limit' && styles.activeButton]}
        onPress={() => onChange('limit')}
      >
        <Text style={[styles.text, mode === 'limit' && styles.activeText]}>
          {t('terminal.mode.limit')}
        </Text>
      </Pressable>
    </View>
  );
};

export default React.memo(MerchantOrderModeSwitch);

const useStyles = ekranStili(r => ({
  container: {
    height: verticalScale(30),
    borderRadius: moderateScale(10),
    backgroundColor: r('girdi', K.black20),
    padding: moderateScale(3),
    flexDirection: 'row',
    alignSelf: 'flex-start',
    gap: horizontalScale(4),
  },
  button: {
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeButton: {
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('soluk', K.white60),
  },
  activeText: {
    fontFamily: 'Inter-SemiBold',
    color: r('vurgu', K.cyan),
  },
}));
