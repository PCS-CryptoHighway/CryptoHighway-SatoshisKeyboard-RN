// Search.tsx
import React from 'react';
import {
  StyleProp,
  StyleSheet,
  TextStyle,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

// Projendeki gerçek ikon yollarını kullan
import SearchIcon from '../assets/icons/search.svg';
import FilterIcon from '../assets/icons/funnel.svg';
import SortIcon from '../assets/icons/up-down.svg';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../utils/metrics';
import { TYPOGRAPHY } from '../theme/typography';

type SearchProps = {
  search: string;
  onSearch: (search: string) => void;
  showFilter?: boolean;
  showSort?: boolean;
  onFilterPress?: () => void;
  onSortPress?: () => void;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};

const Search: React.FC<SearchProps> = ({
  search,
  onSearch,
  showFilter,
  showSort,
  onFilterPress,
  onSortPress,
  style,
  inputStyle,
}) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.row, style]}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.colors.surface,
          },
        ]}
      >
        <SearchIcon
          width={moderateScale(20)}
          height={moderateScale(20)}
          fill={theme.colors.text.muted}
        />

        <TextInput
          value={search}
          onChangeText={onSearch}
          placeholder="Search..."
          placeholderTextColor={theme.colors.text.muted}
          style={[styles.input, { color: theme.colors.onSurface }, inputStyle]}
          returnKeyType="search"
        />

        {showFilter && (
          <TouchableOpacity
            onPress={onFilterPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.iconRight}
          >
            <FilterIcon
              width={moderateScale(20)}
              height={moderateScale(20)}
              fill={theme.colors.onBackground}
            />
          </TouchableOpacity>
        )}
      </View>

      {showSort && (
        <TouchableOpacity
          onPress={onSortPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <SortIcon
            width={moderateScale(24)}
            height={moderateScale(24)}
            fill={theme.colors.onBackground}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default React.memo(Search);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: horizontalScale(16),
  },
  container: {
    flex: 1,
    borderRadius: moderateScale(6),
    paddingHorizontal: horizontalScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    ...TYPOGRAPHY.bodySmall,
    flex: 1,
    marginLeft: horizontalScale(8),
  },
  iconRight: {
    marginLeft: horizontalScale(8),
  },
  sortBtn: {
    marginLeft: horizontalScale(16),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
});
