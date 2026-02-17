import { useNavigation, NavigationProp } from '@react-navigation/native';
import { AppStackParamList } from '../navigations/types';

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
