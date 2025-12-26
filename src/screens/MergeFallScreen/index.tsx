import { View, Text } from 'react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';

const MergeFall = () => {
  const { t } = useTranslation();
  return (
    <View>
      <Text>{t('mergeFall.title')}</Text>
    </View>
  );
};

export default MergeFall;
