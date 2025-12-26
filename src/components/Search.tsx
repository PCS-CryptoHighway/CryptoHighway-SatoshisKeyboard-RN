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
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation();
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
          placeholder={t('common.searchPlaceholder')}
          placeholderTextColor={theme.colors.text.muted}
          style={[styles.input, { color: theme.colors.onSurface }, inputStyle]}
          returnKeyType="search"
          numberOfLines={1}
          allowFontScaling={false}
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
            color={theme.colors.onBackground}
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
    height: verticalScale(30), // sabit yükseklik
    borderRadius: moderateScale(6),
    paddingHorizontal: horizontalScale(10),
    paddingVertical: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    ...TYPOGRAPHY.bodySmall, // fontSize:14 ise güzel
    flex: 1,
    marginLeft: horizontalScale(8),
    height: verticalScale(25), // ✅ container ile aynı yükseklik
    paddingTop: 0, // ✅ dikey padding 0
    paddingBottom: 0,
  },
  iconRight: { marginLeft: horizontalScale(8) },
});
