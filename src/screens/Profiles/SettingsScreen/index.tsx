import { View, Text } from 'react-native';
import React from 'react';
import styles from './styles';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale } from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ScrollView } from 'react-native-gesture-handler';
import SettingsSectionTitle from './SettingsSectionTitle';
import SettingsSectionItem from './SettingsSectionItem';
import UpDown from '../../../assets/icons/up-down.svg';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';

const SettingsScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />

      <ScrollView style={styles.scrollView}>
        <SettingsSectionTitle title="General" />
        <SettingsSectionItem title="Language" subtitle="English" />
        <SettingsSectionItem title="Currency Display" subtitle="USD" />
        <SettingsSectionItem title="Payment Currency" subtitle="TRY" />
        <SettingsSectionItem
          title="Timezone & Chart Settings"
          subtitle="GMT+3"
        />
        <SettingsSectionTitle title="Appearance & Sound" />
        <SettingsSectionItem title="Theme" subtitle="Light" />
        <SettingsSectionItem title="Price Color Preference" icon={<UpDown />} />
        <SettingsSectionItem title="Sound" subtitle="TRY" />
        <SettingsSectionTitle title="Account & Security" />
        <SettingsSectionItem title="Username" subtitle="The_Reader" />
        <SettingsSectionItem title="Linked Accounts" />
        <SettingsSectionItem title="Security" />
        <SettingsSectionTitle title="App Management" />
        <SettingsSectionItem title="Notifications" />
        <SettingsSectionItem title="Clear Cache" />
        <SettingsSectionItem title="Permissions" />
        <SettingsSectionTitle title="Help & Support" />
        <SettingsSectionItem title="Help Center" />
        <SettingsSectionItem title="Support / Live Chat" />
        <SettingsSectionItem title="Network Test" />
        <SettingsSectionTitle title="Legal & Policies" />
        <SettingsSectionItem title="Privacy Policy" />
        <SettingsSectionItem title="Terms of Use" />
        <SettingsSectionItem title="Risk Disclaimer" />
        <SettingsSectionItem title="Code of Conduct" />
        <SettingsSectionTitle title="About" />
        <SettingsSectionItem title="App Version" />
        <SettingsSectionItem title="Check for Updates" />
        <SettingsSectionItem title="Follow Us" />
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;
