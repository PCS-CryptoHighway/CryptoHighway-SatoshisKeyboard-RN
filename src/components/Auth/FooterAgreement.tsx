import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { Trans } from 'react-i18next';
import { TYPOGRAPHY } from '../../theme/typography';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';

import { SheetAPI } from '../../store/sheetStore';
import {
  PrivacyPolicyBody,
  TermsOfUseBody,
} from '../Sheet/TermsOfUseBody';

type Props = {
  appName?: string;
};

export const FooterAgreement: React.FC<Props> = ({
  appName = 'CryptoHighway',
}) => {
  const { theme } = useTheme();

  const openTermsOfUseSheet = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <TermsOfUseBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['80%'],
        initialSnapIndex: 0,
        wrapWithBase: false,
      },
    );
  };

  const openPrivacyPolicySheet = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <PrivacyPolicyBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['80%'],
        initialSnapIndex: 0,
        wrapWithBase: false,
      },
    );
  };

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
            onPress={openTermsOfUseSheet}
            accessibilityRole="link"
          />,
          // <1>...</1> → Privacy Policy
          <Text
            key="policy"
            style={styles.link}
            onPress={openPrivacyPolicySheet}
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
