import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../theme/typography';
import { horizontalScale, verticalScale } from '../../utils/metrics';

export type ListItemProps = {
  name: string;
  icon: any;
  onPress: () => void;
};

const ListItem: React.FC<ListItemProps> = ({ name, icon, onPress }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <Text style={[styles.text, { color: theme.colors.onSurface }]}>
        {name}
      </Text>
      <Image source={icon} style={styles.icon} />
    </TouchableOpacity>
  );
};

export default React.memo(ListItem);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: verticalScale(32),
    width: horizontalScale(135),
  },
  text: {
    ...TYPOGRAPHY.caption,
  },
  icon: {
    height: verticalScale(22),
    width: verticalScale(22),
  },
});
