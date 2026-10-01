import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import { TYPOGRAPHY } from '../../../theme/typography';
import Avatar from '../../../components/Avatar';
import Spacer from '../../../components/Spacer';
import Filter from './AvatarFilter';
import { useAvatarSelect } from '../../../hook/useAvatarSelect';
import {
  useChangeAvatar,
  useProfile,
} from '../../../hook/profile/profile.hook';
import { SheetAPI } from '../../../store/sheetStore';
import Button from '../../../components/Button';

type AvatarItem = {
  avatarId: string;
  url: string;
  category: string;
};

type AvatarSelectBodyProps = {
  id: string;
};

export const AvatarSelectBody: React.FC<AvatarSelectBodyProps> = ({ id }) => {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'avatarSelectBody',
  });
  const r = useRenk();
  const styles = useStyles();

  const { categories, filteredAvatars, filter, setFilter } = useAvatarSelect({
    defaultFilter: 'ANIMAL',
  });

  const { mutate: changeAvatar, isPending } = useChangeAvatar();
  const initialAvatarUrl = useProfile().data?.avatarUrl ?? '';

  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState(initialAvatarUrl);

  const handleSave = () => {
    if (selectedAvatarUrl === initialAvatarUrl) {
      SheetAPI.close(id);
      return;
    }

    changeAvatar(selectedAvatarUrl, {
      onSuccess: () => {
        SheetAPI.close(id);
      },
      onError: error => {
        console.error('Avatar change failed', error);
      },
    });
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={[styles.title, { color: r('metin', K.white2) }]}>
        {t('title', 'Select Avatar')}
      </Text>
      <Spacer height={verticalScale(16)} />

      <View style={styles.centerContent}>
        <Avatar
          size={horizontalScale(120)}
          avatar={selectedAvatarUrl ? { uri: selectedAvatarUrl } : undefined}
        />
      </View>

      <Spacer height={verticalScale(24)} />

      <View style={styles.filterSection}>
        {categories.map(cat => (
          <Filter
            key={cat.categoryId}
            value={t(`category.${cat.categoryKey}`, cat.categoryKey)}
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
        style={selectedAvatarUrl === item.url ? { opacity: 0.5 } : {}}
        onPress={() => {
          setSelectedAvatarUrl(item.url);
        }}
      />
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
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

      <View style={[styles.footer, { backgroundColor: r('kart', K.surfaceDark) }]}>
        <Button
          label={t('save', 'Save')}
          onPress={handleSave}
          loading={isPending}
          disabled={isPending}
        />
      </View>
    </View>
  );
};

const useStyles = ekranStili(r => ({
  headerContainer: {
    paddingHorizontal: horizontalScale(4),
  },
  title: {
    ...TYPOGRAPHY.title,
    fontFamily: 'Inter-Bold',
    alignSelf: 'flex-start',
    marginLeft: horizontalScale(12),
  },
  centerContent: {
    alignItems: 'center',
    width: '100%',
  },
  filterSection: {
    flexDirection: 'row',
    gap: horizontalScale(8),
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(16),
  },
  listContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(100),
  },
  columnWrapper: {
    gap: horizontalScale(16),
    marginBottom: verticalScale(16),
    justifyContent: 'center',
  },
  gridItem: {
    alignItems: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(32),
    borderTopWidth: 1,
    borderTopColor: r('cizgi', K.a000000_05),
  },
}));
