import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { ItemManagementStackParamList } from '../../../navigations/types';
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
  ItemManagementStackParamList,
  'ItemManagementHome'
>;

const ItemManagementHomeScreen = ({ navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Item Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Item Management', body: 'Central hub for managing inventory items and categories that make up the platform asset catalog.' },
          { title: 'Items', body: 'In-game assets like skins, tools, and collectibles. Each item belongs to a game and optionally a category.' },
          { title: 'Categories', body: 'Group items by type (weapons, armor, etc.) for organized browsing and filtering.' },
        ]}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <HeroCard
          title="Inventory administration"
          description="Manage item definitions and category records without raw UUID entry or schema drift."
          theme={theme}
        />
        <ActionCard
          title="Item List"
          description="Review, edit and remove item definitions with game and category links."
          eyebrow="ITEMS"
          accent={r('vurgu', K.cyan)}
          theme={theme}
          onPress={() => navigation.navigate('ItemList')}
        />
        <ActionCard
          title="Create Item"
          description="Add a new item with the correct item code, metadata and assignment fields."
          eyebrow="CREATE"
          accent={r('amber', K.secondary)}
          theme={theme}
          onPress={() => navigation.navigate('ItemForm', { mode: 'create' })}
        />
        <ActionCard
          title="Category Management"
          description="Review categories and create or update category names used by inventory items."
          eyebrow="CATEGORIES"
          accent={r('vurgu', K.primary)}
          theme={theme}
          onPress={() => navigation.navigate('CategoryList')}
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

export default ItemManagementHomeScreen;
