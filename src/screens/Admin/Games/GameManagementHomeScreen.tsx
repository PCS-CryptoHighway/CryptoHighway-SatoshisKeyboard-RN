import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../../theme/colors';
import { GameManagementStackParamList } from '../../../navigations/types';
import {
  ActionCard,
  AdminHeader,
  HeroCard,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  verticalScale,
} from '../../../utils/metrics';

type Props = NativeStackScreenProps<
  GameManagementStackParamList,
  'GameManagementHome'
>;

const GameManagementHomeScreen = ({ navigation }: Props) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <AdminHeader
        title="Game Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Game Management', body: 'Manage the game catalog that drives item mappings and gameplay features across the platform.' },
          { title: 'Game Records', body: 'Each game has a unique code, status, and icon. Games can be set to Active or Inactive.' },
          { title: 'Impact', body: 'Games are referenced by items and categories. Deactivating a game does not remove linked items but hides the game from public views.' },
        ]}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <HeroCard
          title="Game administration"
          description="Create new games, review the catalog and keep core game records aligned with the backend schema."
          theme={theme}
        />
        <ActionCard
          title="Game List"
          description="Review current game records, statuses and edit existing entries."
          eyebrow="CATALOG"
          accent={theme.colors.secondary}
          theme={theme}
          onPress={() => navigation.navigate('GameList')}
        />
        <ActionCard
          title="Create Game"
          description="Add a new game with the correct game code, icon and status fields."
          eyebrow="CREATE"
          accent={COLORS.primary}
          theme={theme}
          onPress={() => navigation.navigate('GameForm', { mode: 'create' })}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(32),
    gap: verticalScale(14),
  },
});

export default GameManagementHomeScreen;
