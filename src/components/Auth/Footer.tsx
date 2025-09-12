import { StyleSheet, Text, View } from 'react-native';
import { TYPOGRAPHY } from '../../theme/typography';
import { COLORS } from '../../theme/colors';
import React from 'react';

type AuthFooterProps = {
  label: string;
  link: string;
  onPress: () => void;
};

const AuthFooter: React.FC<AuthFooterProps> = ({ label, link, onPress }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.textPrefix}>{label}</Text>
      <Text style={styles.link} onPress={onPress}>
        {link}
      </Text>
    </View>
  );
};

export default React.memo(AuthFooter);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  textPrefix: {
    ...TYPOGRAPHY.caption,
    fontFamily: 'DMSans-Regular',
  },
  link: {
    ...TYPOGRAPHY.caption,
    fontFamily: 'DMSans-Regular',
    color: COLORS.primary,
  },
});
