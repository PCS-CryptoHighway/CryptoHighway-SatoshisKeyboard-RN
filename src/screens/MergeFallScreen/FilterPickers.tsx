import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import CalendarBlank from '../../assets/icons/CalendarBlank.svg';
import DiamondsFour from '../../assets/icons/DiamondsFour.svg';
import Down from '../../assets/icons/down.svg';
import Silkroad from '../../assets/icons/silkroad.svg';
import { moderateScale } from '../../utils/metrics';
import styles from './styles';

type RangeOption = 'Daily' | 'Weekly' | 'Monthly';
type GameOption = 'Market' | 'MineRift' | 'MergeFall' | 'FightArena';

interface FilterPickersProps {
  onRangeChange?: (range: RangeOption) => void;
  onGameChange?: (game: GameOption) => void;
}

const FilterPickers = ({ onRangeChange, onGameChange }: FilterPickersProps) => {
  const { theme } = useTheme();
  const [isRangeDropdownOpen, setIsRangeDropdownOpen] = useState(false);
  const [isGameDropdownOpen, setIsGameDropdownOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState<RangeOption>('Daily');
  const [selectedGame, setSelectedGame] = useState<GameOption>('Market');

  const rangeOptions: RangeOption[] = ['Daily', 'Weekly', 'Monthly'];
  const gameOptions: GameOption[] = [
    'Market',
    'MineRift',
    'MergeFall',
    'FightArena',
  ];

  const handleSelectRange = (option: RangeOption) => {
    setSelectedRange(option);
    setIsRangeDropdownOpen(false);
    onRangeChange?.(option);
  };

  const handleSelectGame = (option: GameOption) => {
    setSelectedGame(option);
    setIsGameDropdownOpen(false);
    onGameChange?.(option);
  };

  return (
    <View style={styles.pickerContainer}>
      {/* Range Picker */}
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
          onPress={() => setIsRangeDropdownOpen(!isRangeDropdownOpen)}
        >
          <CalendarBlank />
          <Text
            style={[styles.pickerText, { color: theme.colors.onBackground }]}
          >
            {selectedRange}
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
            {rangeOptions.map((option, index) => (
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
                    {option}
                  </Text>
                </TouchableOpacity>
                {index < rangeOptions.length - 1 && (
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

      {/* Game Picker */}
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
            {selectedGame}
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
            {gameOptions.map((option, index) => (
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
                    {option}
                  </Text>
                </TouchableOpacity>
                {index < gameOptions.length - 1 && (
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

      {/* Silkroad Icon */}
      <View
        style={[
          styles.flowIconContainer,
          { borderBottomColor: theme.colors.primary },
        ]}
      >
        <Silkroad
          fill={theme.colors.text.muted}
          width={moderateScale(16)}
          height={moderateScale(16)}
        />
      </View>
    </View>
  );
};

export default FilterPickers;
