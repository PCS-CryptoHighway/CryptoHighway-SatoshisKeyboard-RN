import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, StatusBar, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackHeader from '../../components/BackHeader';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/types';
import { LegalSection, termsPlatforma } from './termsPlatforma';

type Props = NativeStackScreenProps<RootStackParamList, 'TermsOfUse'>;

const TermsOfUseScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const r = useRenk();
  const insets = useSafeAreaInsets();

  const sections: LegalSection[] = useMemo(
    () =>
      termsPlatforma(
        ((t('termsOfUse.sections', {
          returnObjects: true,
        }) as LegalSection[]) ?? []) as LegalSection[],
        Platform.OS,
      ),
    [t],
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={[styles.lastUpdated, { color: r('soluk', K.textMutedDark) }]}>
        {t('termsOfUse.lastUpdated')}
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: LegalSection }) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: r('metin', K.white2) }]}>
        {item.title}
      </Text>
      <Text style={[styles.sectionContent, { color: r('metinYumusak', K.textMutedDark) }]}>
        {item.content}
      </Text>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: r('zemin', K.black2),
          paddingTop: insets.top,
        },
      ]}
    >
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <BackHeader
        title={t('settingsScreen.legal.terms')}
        onPress={() => navigation.goBack()}
        paddingHorizontal={horizontalScale(16)}
      />
      <FlatList
        data={sections}
        keyExtractor={(item, index) => `${item.title}-${index}`}
        renderItem={renderItem}
        // Blok 480: 15 bölümlük hukuki metin bütünüyle çizilir (Server /terms ile aynı belge).
        initialNumToRender={sections.length}
        ListHeaderComponent={renderHeader()}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + verticalScale(16) },
        ]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default TermsOfUseScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'Inter-Bold',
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
    paddingHorizontal: horizontalScale(16),
  },
  section: {
    marginBottom: verticalScale(16),
  },
  sectionTitle: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-SemiBold',
    marginBottom: verticalScale(4),
  },
  sectionContent: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Regular',
    lineHeight: moderateScale(18),
  },
});
