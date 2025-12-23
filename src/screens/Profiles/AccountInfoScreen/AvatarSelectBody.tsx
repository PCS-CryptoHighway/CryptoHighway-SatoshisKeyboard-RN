import React, { useState } from 'react';
import { View, Text, StyleSheet, Keyboard } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import { TYPOGRAPHY } from '../../../theme/typography';
import Avatar from '../../../components/Avatar';
import Spacer from '../../../components/Spacer';
import Filter from './AvatarFilter';
import { useAvatarSelect } from '../../../hook/useAvatarSelect';

type AvatarItem = {
  avatarId: string;
  url: string;
  category: string;
};

type AvatarSelectBodyProps = {
  id: string;
  initialAvatarUrl: string;
  onAvatarChange: (payload: { id: string; url: string }) => void;
};

export const AvatarSelectBody: React.FC<AvatarSelectBodyProps> = ({
  id,
  initialAvatarUrl,
  onAvatarChange,
}) => {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'storyboard.avatarselect',
  });
  const { theme } = useTheme();

  const { categories, filteredAvatars, filter, setFilter } = useAvatarSelect({
    defaultFilter: 'ANIMAL',
  });

  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState(initialAvatarUrl);

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {t('title', 'Select Avatar')}
      </Text>
      <Spacer height={verticalScale(16)} />

      {/* Sadece Büyük Seçili Avatar */}
      <View style={styles.centerContent}>
        <Avatar
          size={horizontalScale(120)}
          avatar={selectedAvatarUrl ? { uri: selectedAvatarUrl } : undefined}
        />
      </View>

      <Spacer height={verticalScale(24)} />

      {/* Filtreler */}
      <View style={styles.filterSection}>
        {categories.map(cat => (
          <Filter
            key={cat.categoryId}
            value={cat.categoryName as any}
            focused={filter === cat.categoryId}
            onChange={() => setFilter(cat.categoryId)}
          />
        ))}
      </View>

      <Spacer height={verticalScale(16)} />
    </View>
  );

  const renderItem = ({ item }: { item: AvatarItem }) => (
    <View style={styles.gridItem}>
      <Avatar
        size={horizontalScale(100)}
        avatar={{ uri: item.url }}
        onPress={() => {
          setSelectedAvatarUrl(item.url);
          onAvatarChange({ id: item.avatarId, url: item.url });
          // Klavye olmadığı için Keyboard.dismiss'e gerek kalmadı ama zararı yok
        }}
      />
    </View>
  );

  return (
    <BottomSheetFlatList
      data={filteredAvatars}
      keyExtractor={(item: AvatarItem) => item.avatarId}
      numColumns={3}
      renderItem={renderItem}
      ListHeaderComponent={renderHeader}
      columnWrapperStyle={styles.columnWrapper}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: horizontalScale(4),
  },
  title: {
    ...TYPOGRAPHY.title,
    fontFamily: 'DMSans-Bold',
    alignSelf: 'flex-start',
    marginLeft: horizontalScale(12),
  },
  centerContent: {
    alignItems: 'center',
    width: '100%',
  },
  filterSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(8),
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(16),
  },
  listContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
  columnWrapper: {
    gap: horizontalScale(16),
    marginBottom: verticalScale(16),
    justifyContent: 'center',
  },
  gridItem: {
    alignItems: 'center',
  },
});
