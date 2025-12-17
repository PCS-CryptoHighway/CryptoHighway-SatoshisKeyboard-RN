import { View, Text, StyleSheet, Pressable } from 'react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../components/SubHeader';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useLFAStore, LFAVisibility } from '../../store/LFA/LFAStore';
import LFAStats from './LFAStats';

const LFAScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const visibility = useLFAStore(state => state.visibility);
  const setVisibility = useLFAStore(state => state.setVisibility);

  const visibilityOptions = useMemo(
    () => [
      {
        value: 'everywhere' as LFAVisibility,
        label: t('lfa.visibility.everywhere.label'),
        description: t('lfa.visibility.everywhere.description'),
      },
      {
        value: 'signalOnly' as LFAVisibility,
        label: t('lfa.visibility.signalOnly.label'),
        description: t('lfa.visibility.signalOnly.description'),
      },
      {
        value: 'hidden' as LFAVisibility,
        label: t('lfa.visibility.hidden.label'),
        description: t('lfa.visibility.hidden.description'),
      },
    ],
    [t],
  );

  return (
    <View
      style={[
        screenStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} />
      <LFAStats />
      <View style={screenStyles.content}>
        <Text
          style={[screenStyles.title, { color: theme.colors.onBackground }]}
        >
          {t('lfa.settings.title')}
        </Text>
        <Text
          style={[screenStyles.subtitle, { color: theme.colors.text.muted2 }]}
        >
          {t('lfa.settings.subtitle')}
        </Text>

        <View style={screenStyles.optionsContainer}>
          {visibilityOptions.map(option => {
            const isSelected = visibility === option.value;
            return (
              <Pressable
                key={option.value}
                style={[
                  screenStyles.optionCard,
                  {
                    backgroundColor: isSelected
                      ? theme.colors.primary + '20'
                      : theme.colors.surface,
                    borderColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.surfaceVariant,
                  },
                ]}
                onPress={() => setVisibility(option.value)}
              >
                <View style={screenStyles.optionHeader}>
                  <View
                    style={[
                      screenStyles.radioOuter,
                      {
                        borderColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.text.muted2,
                      },
                    ]}
                  >
                    {isSelected && (
                      <View
                        style={[
                          screenStyles.radioInner,
                          { backgroundColor: theme.colors.primary },
                        ]}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      screenStyles.optionLabel,
                      {
                        color: isSelected
                          ? theme.colors.primary
                          : theme.colors.onBackground,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </View>
                <Text
                  style={[
                    screenStyles.optionDescription,
                    { color: theme.colors.text.muted2 },
                  ]}
                >
                  {option.description}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default LFAScreen;

const screenStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(20),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(20),
    marginBottom: verticalScale(8),
  },
  subtitle: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    marginBottom: verticalScale(24),
  },
  optionsContainer: {
    gap: verticalScale(12),
  },
  optionCard: {
    borderRadius: moderateScale(12),
    borderWidth: 2,
    padding: moderateScale(16),
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  radioOuter: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(12),
  },
  radioInner: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: moderateScale(6),
  },
  optionLabel: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  optionDescription: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(13),
    marginLeft: moderateScale(34),
  },
});
