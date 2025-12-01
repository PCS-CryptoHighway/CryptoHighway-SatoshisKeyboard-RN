// src/screens/Profiles/AccountInfoScreen/EditItem.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale } from '../../../utils/metrics';

interface EditItemProps {
  title: string;
  info: string;
}

const EditItem: React.FC<EditItemProps> = ({ title, info }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.title,
          {
            color: theme.colors.text.muted2,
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
            color: theme.colors.onBackground,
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
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  spacer: {
    flex: 1,
  },
  info: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
});

export default EditItem;
