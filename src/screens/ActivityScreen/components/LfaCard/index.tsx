import React from 'react';
import { View, Text } from 'react-native';
import { styles } from './styles';
import LFA from '../../../../components/LFA/LFA';
import { useTranslation } from 'react-i18next';

const LfaCard = () => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.leftColumn}>
        <Text style={styles.title}>{t('activity.instantCombo')}</Text>
        <Text style={styles.description}>
          {t('activity.instantComboDescription')}
        </Text>
      </View>
      <View>
        <LFA />
      </View>
    </View>
  );
};

export default LfaCard;
