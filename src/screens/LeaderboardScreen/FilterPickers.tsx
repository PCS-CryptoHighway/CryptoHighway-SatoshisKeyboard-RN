import { useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import CalendarBlank from '../../assets/icons/CalendarBlank.svg';
import DiamondsFour from '../../assets/icons/DiamondsFour.svg';
import Down from '../../assets/icons/down.svg';
import Terminal from '../../assets/icons/terminal.svg';
import { moderateScale } from '../../utils/metrics';
import styles from './styles';
import { useTranslation } from 'react-i18next';
import {
  LeaderboardPeriod,
  LeaderboardTitle,
} from '../../services/leaderboard/leaderboard.types';

interface FilterPickersProps {
  selectedRange: LeaderboardPeriod;
  selectedGame: LeaderboardTitle;
  rangeOptions: LeaderboardPeriod[];
  onRangeChange: (range: LeaderboardPeriod) => void;
  onGameChange: (game: LeaderboardTitle) => void;
}

const GAME_OPTIONS: LeaderboardTitle[] = [
  'market',
  'mergefall',
  'wallet',
  'fightarena',
  'minerift',
  'lfa',
];

const periodLabelKey = (period: LeaderboardPeriod) => {
  switch (period) {
    case 'DAILY':
      return 'leaderboard.range.daily';
    case 'WEEKLY':
      return 'leaderboard.range.weekly';
    case 'MOUNTHLY':
      return 'leaderboard.range.monthly';
    case 'ALL_TIME':
    default:
      return 'leaderboard.range.allTime';
  }
};

const gameLabelKey = (title: LeaderboardTitle) => `leaderboard.game.${title}`;

const FilterPickers = ({
  selectedRange,
  selectedGame,
  rangeOptions,
  onRangeChange,
  onGameChange,
}: FilterPickersProps) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [isRangeDropdownOpen, setIsRangeDropdownOpen] = useState(false);
  const [isGameDropdownOpen, setIsGameDropdownOpen] = useState(false);

  const normalizedRangeOptions = useMemo<LeaderboardPeriod[]>(() => {
    const unique = Array.from(new Set(rangeOptions)) as LeaderboardPeriod[];
    if (selectedGame === 'wallet') {
      return ['ALL_TIME'];
    }
    return unique.length
      ? unique
      : (['DAILY', 'WEEKLY', 'MOUNTHLY'] as LeaderboardPeriod[]);
  }, [rangeOptions, selectedGame]);

  const handleSelectRange = (option: LeaderboardPeriod) => {
    setIsRangeDropdownOpen(false);
    onRangeChange(option);
  };

  const handleSelectGame = (option: LeaderboardTitle) => {
    setIsGameDropdownOpen(false);
    onGameChange(option);
  };

  return (
    <View style={styles.pickerContainer}>
      <View style={styles.pickerContent}>
        <TouchableOpacity
          style={[
            styles.pickerButton,
            { backgroundColor: theme.colors.surfaceVariant2 },
            isRangeDropdownOpen && {
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
            },
          ]}
          onPress={() =>
            normalizedRangeOptions.length > 1
              ? setIsRangeDropdownOpen(!isRangeDropdownOpen)
              : undefined
          }
          disabled={normalizedRangeOptions.length <= 1}
        >
          <CalendarBlank />
          <Text
            style={[styles.pickerText, { color: theme.colors.onBackground }]}
          >
            {t(periodLabelKey(selectedRange))}
          </Text>
          <Down color={theme.colors.text.muted2} />
        </TouchableOpacity>

        {isRangeDropdownOpen && (
          <View
            style={[
              styles.dropdownContainer,
              { backgroundColor: theme.colors.surfaceVariant2 },
            ]}
          >
            {normalizedRangeOptions.map((option, index) => (
              <View key={option}>
                <TouchableOpacity
                  style={styles.optionItem}
                  onPress={() => handleSelectRange(option)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: theme.colors.onBackground },
                    ]}
                  >
                    {t(periodLabelKey(option))}
                  </Text>
                </TouchableOpacity>
                {index < normalizedRangeOptions.length - 1 && (
                  <View
                    style={[
                      styles.optionDivider,
                      { backgroundColor: theme.colors.text.muted2 },
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.pickerContent}>
        <TouchableOpacity
          style={[
            styles.pickerButton,
            { backgroundColor: theme.colors.surfaceVariant2 },
            isGameDropdownOpen && {
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
            },
          ]}
          onPress={() => setIsGameDropdownOpen(!isGameDropdownOpen)}
        >
          <DiamondsFour />
          <Text
            style={[styles.pickerText, { color: theme.colors.onBackground }]}
          >
            {t(gameLabelKey(selectedGame))}
          </Text>
          <Down color={theme.colors.text.muted2} />
        </TouchableOpacity>

        {isGameDropdownOpen && (
          <View
            style={[
              styles.dropdownContainer,
              { backgroundColor: theme.colors.surfaceVariant2 },
            ]}
          >
            {GAME_OPTIONS.map((option, index) => (
              <View key={option}>
                <TouchableOpacity
                  style={styles.optionItem}
                  onPress={() => handleSelectGame(option)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: theme.colors.onBackground },
                    ]}
                  >
                    {t(gameLabelKey(option))}
                  </Text>
                </TouchableOpacity>
                {index < GAME_OPTIONS.length - 1 && (
                  <View
                    style={[
                      styles.optionDivider,
                      { backgroundColor: theme.colors.text.muted2 },
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
        )}
      </View>

      <View
        style={[
          styles.flowIconContainer,
          { borderBottomColor: theme.colors.primary },
        ]}
      >
        <Terminal
          fill={theme.colors.text.muted}
          width={moderateScale(16)}
          height={moderateScale(16)}
        />
      </View>
    </View>
  );
};

export default FilterPickers;
