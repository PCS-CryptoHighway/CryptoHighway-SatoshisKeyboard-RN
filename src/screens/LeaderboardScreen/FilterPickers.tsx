import { useCallback, useMemo, useState } from 'react';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import Down from '../../assets/icons/down.svg';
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
    case 'MONTHLY':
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

  const handleSelectRange = useCallback(
    (option: LeaderboardPeriod) => {
      setIsRangeDropdownOpen(false);
      onRangeChange(option);
    },
    [onRangeChange],
  );

  const handleSelectGame = useCallback(
    (option: LeaderboardTitle) => {
      setIsGameDropdownOpen(false);
      onGameChange(option);
    },
    [onGameChange],
  );

  const closeAllDropdowns = useCallback(() => {
    setIsRangeDropdownOpen(false);
    setIsGameDropdownOpen(false);
  }, []);

  return (
    <View style={styles.pickerContainer}>
      {/* Backdrop overlay to close on outside tap */}
      {(isRangeDropdownOpen || isGameDropdownOpen) && (
        <Pressable style={styles.dropdownOverlay} onPress={closeAllDropdowns} />
      )}

      <View style={styles.pickerContent}>
        <TouchableOpacity
          style={[styles.pickerButton]}
          onPress={() =>
            normalizedRangeOptions.length > 1
              ? setIsRangeDropdownOpen(!isRangeDropdownOpen)
              : undefined
          }
          disabled={normalizedRangeOptions.length <= 1}
        >
          <Text
            style={[styles.pickerText, { color: theme.colors.onBackground }]}
          >
            {t(periodLabelKey(selectedRange))}
          </Text>
          {normalizedRangeOptions.length > 1 && (
            <Down color={theme.colors.text.muted2} />
          )}
        </TouchableOpacity>

        {isRangeDropdownOpen && (
          <View style={styles.dropdownContainer}>
            {normalizedRangeOptions.map((option, index) => {
              const isSelected = option === selectedRange;
              return (
                <Pressable
                  key={option}
                  style={[
                    styles.optionItem,
                    index > 0 && styles.optionItemBorder,
                  ]}
                  onPress={() => handleSelectRange(option)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}
                  >
                    {t(periodLabelKey(option))}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.pickerContent}>
        <TouchableOpacity
          style={[styles.pickerButton]}
          onPress={() => setIsGameDropdownOpen(!isGameDropdownOpen)}
        >
          <Text
            style={[styles.pickerText, { color: theme.colors.onBackground }]}
          >
            {t(gameLabelKey(selectedGame))}
          </Text>
          <Down color={theme.colors.text.muted2} />
        </TouchableOpacity>

        {isGameDropdownOpen && (
          <View style={styles.dropdownContainer}>
            {GAME_OPTIONS.map((option, index) => {
              const isSelected = option === selectedGame;
              return (
                <Pressable
                  key={option}
                  style={[
                    styles.optionItem,
                    index > 0 && styles.optionItemBorder,
                  ]}
                  onPress={() => handleSelectGame(option)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}
                  >
                    {t(gameLabelKey(option))}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
};

export default FilterPickers;
