import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useNavigation } from '@react-navigation/native';

const AdminDashboardScreen = () => {
  const r = useRenk();
  const navigation = useNavigation<any>();
  const modules = [
    {
      title: 'Signal Management',
      description:
        'Create new signals, update the latest one and review past records.',
      route: 'SignalManagement',
      accent: r('vurgu', K.cyan),
      eyebrow: 'SIGNALS',
    },
    {
      title: 'Caravan Management',
      description:
        'Manage in-app purchase products, top-up packs and caravan sale items.',
      route: 'CaravanManagement',
      accent: r('amber', K.secondary),
      eyebrow: 'IAP',
    },
    {
      title: 'Game Management',
      description: 'Review and manage game catalogue records.',
      route: 'GameManagement',
      accent: r('amber', K.secondary),
      eyebrow: 'CATALOG',
    },
    {
      title: 'Item Management',
      description: 'Maintain item definitions and game-linked inventory assets.',
      route: 'ItemManagement',
      accent: r('kazanc', K.success),
      eyebrow: 'INVENTORY',
    },
    {
      title: 'Subscription Management',
      description:
        'Manage subscription plans, assign and control user subscriptions.',
      route: 'SubscriptionManagement',
      accent: r('vurgu', K.cyan),
      eyebrow: 'SUBSCRIPTIONS',
    },
    {
      title: 'Leaderboard & Rewards',
      description:
        'Configure reward tiers, distribute rewards and review distribution history.',
      route: 'LeaderboardRewards',
      accent: r('kazanc', K.success),
      eyebrow: 'REWARDS',
    },
    {
      title: 'User Management',
      description: 'Inspect user profiles and admin-facing user details.',
      route: 'UserList',
      accent: r('vurgu', K.cyan),
      eyebrow: 'USERS',
    },
    {
      title: 'Notification Management',
      description:
        'Create campaigns, manage templates and monitor notification delivery.',
      route: 'NotificationManagement',
      accent: r('amber', K.secondary),
      eyebrow: 'MESSAGING',
    },
    {
      title: 'App Version',
      description:
        'Control minimum and current app versions for force update management.',
      route: 'AppVersionManagement',
      accent: r('vurgu', K.cyan),
      eyebrow: 'VERSION',
    },
  ];

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.headerBadge,
            { backgroundColor: r('vurgu', K.primaryDark, 0.2) },
          ]}
        >
          <Text style={[styles.headerBadgeText, { color: r('vurgu', K.cyan) }]}>
            ADMIN
          </Text>
        </View>
        <Text style={[styles.title, { color: r('metin', K.white2) }]}>
          Admin Panel
        </Text>
        <Text style={[styles.subtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
          Manage application content, signals and users from one panel.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.sectionTitle, { color: r('metin', K.white2) }]}>
          Modules
        </Text>

        {modules.map(module => (
          <MenuCard
            key={module.title}
            title={module.title}
            description={module.description}
            eyebrow={module.eyebrow}
            accent={module.accent}
            onPress={() => navigation.navigate(module.route)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const MenuCard = ({ title, description, eyebrow, onPress, accent }: any) => {
  const r = useRenk();

  return (
    <Pressable
      style={[
        styles.menuCard,
        {
          backgroundColor: r('kart', K.white10),
          borderColor: r('cizgi', K.white20),
        },
      ]}
      onPress={onPress}
    >
      <View style={[styles.menuAccent, { backgroundColor: accent }]} />
      <View style={styles.menuCopy}>
        <Text style={[styles.menuEyebrow, { color: accent }]}>{eyebrow}</Text>
        <Text style={[styles.menuText, { color: r('metin', K.white2) }]}>
          {title}
        </Text>
        <Text
          style={[
            styles.menuDescription,
            { color: r('metinYumusak', K.textMutedDark) },
          ]}
        >
          {description}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: horizontalScale(20),
    paddingBottom: verticalScale(40),
  },
  header: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(56),
    paddingBottom: verticalScale(18),
  },
  headerBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    marginBottom: verticalScale(14),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  headerBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    letterSpacing: 0.3,
  },
  menuAccent: {
    borderRadius: 999,
    height: '100%',
    width: horizontalScale(4),
  },
  menuCard: {
    borderRadius: moderateScale(24),
    borderWidth: 1,
    flexDirection: 'row',
    gap: horizontalScale(14),
    marginBottom: verticalScale(12),
    padding: horizontalScale(18),
  },
  menuCopy: {
    flex: 1,
  },
  menuDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(19),
    marginTop: verticalScale(8),
  },
  menuEyebrow: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    letterSpacing: 0.3,
  },
  menuText: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
    marginTop: verticalScale(10),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
    marginBottom: verticalScale(14),
  },
  subtitle: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Regular',
    lineHeight: moderateScale(22),
  },
  title: {
    fontSize: moderateScale(30),
    fontFamily: 'Inter-Bold',
    marginBottom: verticalScale(5),
  },
});

export default AdminDashboardScreen;

