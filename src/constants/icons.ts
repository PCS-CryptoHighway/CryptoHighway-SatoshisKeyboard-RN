export const ICONS = {
  apple: require('../assets/icons/apple.svg'),
  back: require('../assets/icons/back.svg'),
  close: require('../assets/icons/close.svg'),
  down: require('../assets/icons/down.svg'),
  email: require('../assets/icons/email.svg'),
  funnel: require('../assets/icons/funnel.svg'),
  google: require('../assets/icons/google.svg'),
  greater: require('../assets/icons/greater.svg'),
  minus: require('../assets/icons/minus.svg'),
  password: require('../assets/icons/password.svg'),
  password_eye_close: require('../assets/icons/password-eye-close.svg'),
  password_eye_open: require('../assets/icons/password-eye-open.svg'),
  profile: require('../assets/icons/profile.svg'),
  right: require('../assets/icons/right.svg'),
  right_circle: require('../assets/icons/right-circle.svg'),
  right_left: require('../assets/icons/right-left.svg'),
  settings: require('../assets/icons/settings.svg'),
  up: require('../assets/icons/up.svg'),
  up_down: require('../assets/icons/up-down.svg'),
  user_settings: require('../assets/icons/user-settings.svg'),
} as const;

export type IconName = keyof typeof ICONS;
