import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  Text,
  TouchableOpacity,
} from 'react-native';
import SearchIcon from '../../../assets/icons/search.svg';
import RefreshIcon from '../../../assets/icons/refresh.svg';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

type FilterType = 'favorites' | 'all';

export const CoinListHeader: React.FC<{
  searchQuery: string;
  setSearchQuery: (text: string) => void;
  activeFilter: FilterType;
  setActiveFilter: (filter: FilterType) => void;
  onRefresh: () => void;
}> = ({
  searchQuery,
  setSearchQuery,
  activeFilter,
  setActiveFilter,
  onRefresh,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.headerContainer,
        { backgroundColor: COLORS.surface2Active },
      ]}
    >
      <View
        style={[
          styles.searchBar,
          { backgroundColor: theme.colors.surfaceVariant },
        ]}
      >
        <SearchIcon
          width={moderateScale(20)}
          height={moderateScale(20)}
          fill={theme.colors.onBackground}
        />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.onBackground }]}
          placeholder={t('common.search')}
          placeholderTextColor={theme.colors.text.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.filterBar}>
        {(['favorites', 'all'] as const).map(filter => (
          <Pressable
            key={filter}
            onPress={() => setActiveFilter(filter)}
            style={[
              styles.filterTab,
              activeFilter === filter && {
                borderBottomColor: theme.colors.secondary,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color: theme.colors.onBackground,
                  fontFamily:
                    activeFilter === filter ? 'DMSans-Bold' : 'DMSans-Medium',
                },
              ]}
            >
              {t(`coinList.filters.${filter}`)}
            </Text>
          </Pressable>
        ))}

        <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
          <RefreshIcon
            width={moderateScale(20)}
            height={moderateScale(20)}
            fill={theme.colors.onBackground}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingBottom: verticalScale(12),
    paddingTop: verticalScale(8),
  },
  searchBar: {
    height: verticalScale(35),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
    marginBottom: verticalScale(16),
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: horizontalScale(8),
    fontSize: moderateScale(14),
  },
  filterBar: {
    flexDirection: 'row',
    width: '100%',
    gap: horizontalScale(24),
    paddingHorizontal: horizontalScale(4),
    alignItems: 'center',
  },
  filterTab: {
    paddingVertical: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  filterText: {
    fontSize: moderateScale(16),
  },
  refreshButton: {
    marginLeft: 'auto',
    padding: moderateScale(4),
  },
});
