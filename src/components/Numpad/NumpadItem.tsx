import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../../theme/colors';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { Icon } from '../Icon';
import { useTranslation } from 'react-i18next';
import { yuzdeSabit, type SayiDili } from '../../sk/sayi/sayi';
import { seciliParaDili } from '../../sk/para/sanalDolar';

export type NumpadItemData = {
  value: string;
  type?: 'number' | 'action' | 'icon';
};

type NumpadItemProps = {
  value: string;
  type?: 'number' | 'action' | 'icon';
  onPress: (value: string) => void;
};

/**
 * Tuşun EKRANDA görünen adı; kimlik (`CLEAR`, `%75`) değişmez, üç tuş takımı da onu okur.
 * iOS `TerminalNumpad`: CLEAR katalogdan, yüzde dile göre (`SKSayi.bps`: EN 75% · TR %75).
 */
export const tusAdi = (
  value: string,
  t: (k: string) => string,
  dil: SayiDili = seciliParaDili(),
): string => {
  if (value === 'CLEAR') return t('terminal.numpad.clear');
  const yuzde = /^%(\d+)$/.exec(value);
  return yuzde ? yuzdeSabit(Number(yuzde[1]), dil, 0, false) : value;
};

const NumpadItem = ({ value, type = 'number', onPress }: NumpadItemProps) => {
  const { t } = useTranslation();
  const handlePress = () => {
    onPress(value);
  };

  const isAction = type === 'action';

  const renderContent = () => {
    if (type === 'icon') {
      // Assuming 'backspace' is the main icon used here, or we can pass icon name if needed
      // For now keeping it simple as per original
      return <Icon name="eraser" height={20} width={20} />;
    }

    return (
      <Text
        style={[
          styles.text,
          {
            color: isAction ? COLORS.cyan : COLORS.white,
            fontSize: isAction ? moderateScale(14) : moderateScale(32),
          },
        ]}
      >
        {tusAdi(value, t)}
      </Text>
    );
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: type !== 'number' ? COLORS.cyan5 : 'transparent' },
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

export default NumpadItem;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(44),
    borderRadius: moderateScale(12),
    margin: 2,
  },
  text: {
    fontFamily: 'Inter-SemiBold',
  },
});
