import { StyleSheet, Text, View } from 'react-native';
import { horizontalScale, moderateScale } from '../../utils/metrics';
import React from 'react';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../theme/typography';

type LeftCardProps = {
  icon: React.ReactNode;
  number: string;
};

const LeftCard: React.FC<LeftCardProps> = ({ icon, number }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      {icon}
      <Text style={(styles.text, { color: theme.colors.onSurface })}>
        {number}
      </Text>
    </View>
  );
};

export default React.memo(LeftCard);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(4),
    borderRadius: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(4),
  },
  text: {
    ...TYPOGRAPHY.caption,
  },
});
