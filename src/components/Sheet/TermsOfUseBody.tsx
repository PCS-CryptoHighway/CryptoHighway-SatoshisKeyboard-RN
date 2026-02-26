import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

type LegalBaseKey = 'termsOfUse' | 'privacyPolicy';

interface LegalDocumentBodyProps {
  id: string;
  baseKey: LegalBaseKey;
}

type LegalSection = {
  title: string;
  content: string;
};

const LegalDocumentBody: React.FC<LegalDocumentBodyProps> = ({ baseKey }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const sections: LegalSection[] = useMemo(
    () =>
      ((t(`${baseKey}.sections`, {
        returnObjects: true,
      }) as LegalSection[]) ?? []) as LegalSection[],
    [t, baseKey],
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {t(`${baseKey}.screenTitle`)}
      </Text>
      <Text style={[styles.lastUpdated, { color: theme.colors.text.muted }]}>
        {t(`${baseKey}.lastUpdated`)}
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: LegalSection }) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
        {item.title}
      </Text>
      <Text style={[styles.sectionContent, { color: theme.colors.text.muted }]}>
        {item.content}
      </Text>
    </View>
  );

  return (
    <BottomSheetFlatList
      style={styles.list}
      data={sections}
      keyExtractor={(item: LegalSection, index: number) =>
        `${item.title}-${index}`
      }
      renderItem={renderItem}
      ListHeaderComponent={renderHeader()}
      contentContainerStyle={styles.listContent}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  );
};

export const TermsOfUseBody: React.FC<{ id: string }> = props => (
  <LegalDocumentBody {...props} baseKey="termsOfUse" />
);

export const PrivacyPolicyBody: React.FC<{ id: string }> = props => (
  <LegalDocumentBody {...props} baseKey="privacyPolicy" />
);

const styles = StyleSheet.create({
  header: {
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'DMSans-Bold',
    marginBottom: verticalScale(4),
  },
  lastUpdated: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Regular',
  },
  list: {
    flex: 1,
    alignSelf: 'stretch',
  },
  listContent: {
    paddingBottom: verticalScale(24),
    paddingHorizontal: horizontalScale(16),
  },
  section: {
    marginBottom: verticalScale(16),
  },
  sectionTitle: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-SemiBold',
    marginBottom: verticalScale(4),
  },
  sectionContent: {
    fontSize: moderateScale(13),
    fontFamily: 'DMSans-Regular',
    lineHeight: moderateScale(18),
  },
});

export default TermsOfUseBody;
