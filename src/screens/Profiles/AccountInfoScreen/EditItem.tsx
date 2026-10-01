// src/screens/Profiles/AccountInfoScreen/EditItem.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { moderateScale } from '../../../utils/metrics';

interface EditItemProps {
  title: string;
  info: string;
}

const EditItem: React.FC<EditItemProps> = ({ title, info }) => {
  const r = useRenk();

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.title,
          {
            color: r('soluk', K.textMutedDark2),
          },
        ]}
      >
        {title}
      </Text>

      <View style={styles.spacer} />

      <Text
        style={[
          styles.info,
          {
            color: r('metin', K.white2),
          },
        ]}
      >
        {info}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
  },
  spacer: {
    flex: 1,
  },
  info: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
});

export default EditItem;
