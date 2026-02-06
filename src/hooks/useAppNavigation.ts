import { useNavigation, NavigationProp } from '@react-navigation/native';
import {
  AuthParamList,
  MainStackParamList,
  ProfileStackParamList,
  RootStackParamList,
  TerminalTabParamList,
} from '../navigations/types';

/**
 * Unified parameter list containing all possible screens in the app.
 * This allows 'useAppNavigation' to navigate anywhere without casting.
 */
// Combine all param lists into one for easier usage.
// Note: We use strict types where possible, but intersection (&) or union (|)
// of these large types can sometimes cause TS performance issues or conflicts if keys overlap.
// A widespread practice for a "god navigator" helper is to merge them carefully.
// However, the cleanest way to support "navigate('Screen')" for deeply nested screens
// is often to utilize the fact that React Navigation handles nested screens via string names
// if they are unique.
export type AppStackParamList = RootStackParamList &
  MainStackParamList &
  TerminalTabParamList &
  ProfileStackParamList &
  AuthParamList;

export const useAppNavigation = () => {
  // We cast to NavigationProp<AppStackParamList> to give the developer
  // full visibility of all screens.
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  /**
   * Navigate to a screen with optional params.
   * This is a simplified wrapper around navigation.navigate.
   *
   * Usage:
   * const { navigateTo } = useAppNavigation();
   * navigateTo('Activity');
   * navigateTo('Settings');
   */
  const navigateTo = <RouteName extends keyof AppStackParamList>(
    screen: RouteName,
    params?: AppStackParamList[RouteName],
  ) => {
    // @ts-ignore - React Navigation types are complex with nested navigators.
    // Simplifying this for usage ease is valid as long as runtime works.
    navigation.navigate(screen, params);
  };

  const goBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return {
    navigateTo,
    goBack,
    navigation, // Expose raw navigation object just in case
  };
};
