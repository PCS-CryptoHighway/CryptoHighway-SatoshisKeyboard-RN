import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../components/SubHeader';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import {
  useLFAStore,
  LFAVisibility,
  LFAPosition,
} from '../../store/LFA/LFAStore';
import LFAStats from './LFAStats';
import Spacer from '../../components/Spacer';

const LFAScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const visibility = useLFAStore(state => state.visibility);
  const setVisibility = useLFAStore(state => state.setVisibility);

  const position = useLFAStore(state => state.position);
  const setPosition = useLFAStore(state => state.setPosition);

  const visibilityOptions = useMemo(
    () => [
      {
        value: 'everywhere',
        label: t('lfa.visibility.everywhere.label'),
        icon: '🌐',
      },
      {
        value: 'signalOnly',
        label: t('lfa.visibility.signalOnly.label'),
        icon: '📡',
      },
      { value: 'hidden', label: t('lfa.visibility.hidden.label'), icon: '🚫' },
    ],
    [t],
  );

  const positionOptions = useMemo(
    () => [
      { value: 'top-center', label: t('lfa.position.top.label'), icon: '⬆️' },
      {
        value: 'bottom-center',
        label: t('lfa.position.bottom.label'),
        icon: '⬇️',
      },
      { value: 'left-center', label: t('lfa.position.left.label'), icon: '⬅️' },
      {
        value: 'right-center',
        label: t('lfa.position.right.label'),
        icon: '➡️',
      },
    ],
    [t],
  );

  const renderOptionRow = (
    options: any[],
    currentValue: string,
    onSelect: (val: any) => void,
  ) => (
    <View
      style={[
        styles.rowContainer,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.surfaceVariant,
        },
      ]}
    >
      {options.map((option, index) => {
        const isSelected = currentValue === option.value;
        const isLast = index === options.length - 1;
        return (
          <View key={option.value} style={{ flex: 1 }}>
            <Pressable
              style={[
                styles.rowOption,
                isSelected && { backgroundColor: theme.colors.primary + '15' },
              ]}
              onPress={() => onSelect(option.value)}
            >
              <Text style={styles.optionIcon}>{option.icon}</Text>
              <Text
                style={[
                  styles.optionLabel,
                  {
                    color: isSelected
                      ? theme.colors.primary
                      : theme.colors.onBackground,
                  },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
            {!isLast && (
              <View
                style={[
                  styles.innerDivider,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <LFAStats />

        <View style={styles.settingsWrapper}>
          <Text
            style={[styles.sectionHeader, { color: theme.colors.text.muted2 }]}
          >
            {t('lfa.sections.visibility').toUpperCase()}
          </Text>
          {renderOptionRow(visibilityOptions, visibility, setVisibility)}

          <Spacer height={verticalScale(24)} />

          <Text
            style={[styles.sectionHeader, { color: theme.colors.text.muted2 }]}
          >
            {t('lfa.sections.position').toUpperCase()}
          </Text>
          {renderOptionRow(positionOptions, position, setPosition)}

          <Spacer height={verticalScale(20)} />
          <Text style={[styles.infoText, { color: theme.colors.text.muted2 }]}>
            {t('lfa.settings.subtitle')}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default LFAScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: verticalScale(40),
  },
  settingsWrapper: {
    paddingHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
  },
  sectionHeader: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(12),
    letterSpacing: 1.2,
    marginBottom: verticalScale(8),
    marginLeft: horizontalScale(4),
  },
  rowContainer: {
    borderRadius: moderateScale(14),
    borderWidth: 1,
    overflow: 'hidden',
  },
  rowOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(16),
  },
  innerDivider: {
    height: 1,
    marginHorizontal: horizontalScale(16),
  },
  optionIcon: {
    fontSize: moderateScale(18),
    marginRight: horizontalScale(12),
  },
  optionLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  infoText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(13),
    textAlign: 'center',
    paddingHorizontal: horizontalScale(20),
    lineHeight: moderateScale(18),
  },
});
