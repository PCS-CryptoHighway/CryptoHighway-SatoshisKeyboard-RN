import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { Trans } from 'react-i18next';
import { TYPOGRAPHY } from '../../theme/typography';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';

type Props = {
  onPressTerms: () => void;
  onPressPolicy: () => void;
  appName?: string;
};

export const FooterAgreement: React.FC<Props> = ({
  onPressTerms,
  onPressPolicy,
  appName = 'CryptoHighway',
}) => {
  const { theme } = useTheme();
  return (
    <Text style={[styles.footer, { color: theme.colors.onBackground }]}>
      <Trans
        i18nKey="welcome.footer"
        values={{ appName }}
        components={[
          // <0>...</0> → Terms
          <Text
            key="terms"
            style={styles.link}
            onPress={onPressTerms}
            accessibilityRole="link"
          />,
          // <1>...</1> → Privacy Policy
          <Text
            key="policy"
            style={styles.link}
            onPress={onPressPolicy}
            accessibilityRole="link"
          />,
        ]}
      />
    </Text>
  );
};

const styles = StyleSheet.create({
  footer: {
    ...TYPOGRAPHY.caption,
    fontFamily: 'DMSans-Regular',
    textAlign: 'center',
    width: '60%',
  },
  link: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
  },
});
