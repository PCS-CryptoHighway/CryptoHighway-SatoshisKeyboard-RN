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
import DeviceInfo from 'react-native-device-info';

interface AppVersionBodyProps {
  id: string;
}

type InfoItem = {
  label: string;
  value: string;
};

const AppVersionBody: React.FC<AppVersionBodyProps> = () => {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'settingsScreen.about',
  });
  const { theme } = useTheme();

  const appInfo: InfoItem[] = useMemo(() => {
    return [
      {
        label: t('version', 'Version'),
        value: DeviceInfo.getVersion(),
      },
      {
        label: t('buildNumber', 'Build Number'),
        value: DeviceInfo.getBuildNumber(),
      },
      {
        label: t('platform', 'Platform'),
        value: DeviceInfo.getSystemName(),
      },
      {
        label: t('osVersion', 'OS Version'),
        value: DeviceInfo.getSystemVersion(),
      },
    ];
  }, [t]);

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {t('appVersion', 'App Version')}
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.text.muted }]}>
        {t('appInfo', 'Application Information')}
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: InfoItem }) => (
    <View style={styles.infoRow}>
      <Text style={[styles.label, { color: theme.colors.text.muted }]}>
        {item.label}
      </Text>
      <Text style={[styles.value, { color: theme.colors.onBackground }]}>
        {item.value}
      </Text>
    </View>
  );

  return (
    <BottomSheetFlatList
      style={styles.list}
      data={appInfo}
      keyExtractor={(item: InfoItem, index: number) => `${item.label}-${index}`}
      renderItem={renderItem}
      ListHeaderComponent={renderHeader()}
      contentContainerStyle={styles.listContent}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(20),
    paddingHorizontal: horizontalScale(16),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'DMSans-Bold',
    marginBottom: verticalScale(4),
  },
  subtitle: {
    fontSize: moderateScale(14),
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  label: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Medium',
    flex: 1,
  },
  value: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Regular',
    flex: 1,
    textAlign: 'right',
  },
});

export default AppVersionBody;
