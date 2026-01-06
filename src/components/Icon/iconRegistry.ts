// Icon Registry - tüm iconları buradan import edip export ediyoruz
import ArrowLeft from '../../assets/icons/ArrowLeft.svg';
import CalendarBlank from '../../assets/icons/CalendarBlank.svg';
import Check from '../../assets/icons/Check.svg';
import DiamondsFour from '../../assets/icons/DiamondsFour.svg';
import FingerprintSimple from '../../assets/icons/FingerprintSimple.svg';
import GearSix from '../../assets/icons/GearSix.svg';
import Storefront from '../../assets/icons/Storefront.svg';
import Subtract from '../../assets/icons/Subtract.svg';
import UserCircleGear from '../../assets/icons/UserCircleGear.svg';
import Users from '../../assets/icons/Users.svg';
import Wallet from '../../assets/icons/Wallet.svg';
import Apple from '../../assets/icons/apple.svg';
import ArrowValues from '../../assets/icons/arrowValues.svg';
import Back from '../../assets/icons/back.svg';
import Cancel from '../../assets/icons/cancel.svg';
import Circle from '../../assets/icons/circle.svg';
import Close from '../../assets/icons/close.svg';
import CryptoHighway from '../../assets/icons/cryptohighway.svg';
import Down from '../../assets/icons/down.svg';
import Down2 from '../../assets/icons/down2.svg';
import Edit from '../../assets/icons/edit.svg';
import Electric from '../../assets/icons/electric.svg';
import Ellipse from '../../assets/icons/ellipse.svg';
import Email from '../../assets/icons/email.svg';
import Flame from '../../assets/icons/flame.svg';
import Funnel from '../../assets/icons/funnel.svg';
import Game from '../../assets/icons/game.svg';
import Google from '../../assets/icons/google.svg';
import Greater from '../../assets/icons/greater.svg';
import Info from '../../assets/icons/info.svg';
import Left from '../../assets/icons/left.svg';
import Lfa from '../../assets/icons/lfa.svg';
import Market from '../../assets/icons/market.svg';
import Minus from '../../assets/icons/minus.svg';
import PasswordEyeClose from '../../assets/icons/password-eye-close.svg';
import PasswordEyeOpen from '../../assets/icons/password-eye-open.svg';
import Password from '../../assets/icons/password.svg';
import Person from '../../assets/icons/person.svg';
import Play from '../../assets/icons/play.svg';
import Plus from '../../assets/icons/plus.svg';
import Profile from '../../assets/icons/profile.svg';
import Refresh from '../../assets/icons/refresh.svg';
import RightCircle from '../../assets/icons/right-circle.svg';
import RightLeft from '../../assets/icons/right-left.svg';
import Right from '../../assets/icons/right.svg';
import Search from '../../assets/icons/search.svg';
import Settings from '../../assets/icons/settings.svg';
import Signal from '../../assets/icons/signal.svg';
import SignalArrow from '../../assets/icons/signalArrow.svg';
import StarFill from '../../assets/icons/star-fill.svg';
import Star from '../../assets/icons/star.svg';
import Swap from '../../assets/icons/swap.svg';
import Terminal from '../../assets/icons/terminal.svg';
import UpDown from '../../assets/icons/up-down.svg';
import Up from '../../assets/icons/up.svg';
import UserSettings from '../../assets/icons/user-settings.svg';
import Warning from '../../assets/icons/warning.svg';
import { SvgProps } from 'react-native-svg';
import { FC } from 'react';

// Icon map - type-safe icon names
export const IconMap = {
  'arrow-left': ArrowLeft,
  'calendar-blank': CalendarBlank,
  check: Check,
  'diamonds-four': DiamondsFour,
  'fingerprint-simple': FingerprintSimple,
  'gear-six': GearSix,
  storefront: Storefront,
  subtract: Subtract,
  'user-circle-gear': UserCircleGear,
  users: Users,
  wallet: Wallet,
  apple: Apple,
  'arrow-values': ArrowValues,
  back: Back,
  cancel: Cancel,
  circle: Circle,
  close: Close,
  cryptohighway: CryptoHighway,
  down: Down,
  down2: Down2,
  edit: Edit,
  electric: Electric,
  ellipse: Ellipse,
  email: Email,
  flame: Flame,
  funnel: Funnel,
  game: Game,
  google: Google,
  greater: Greater,
  info: Info,
  left: Left,
  lfa: Lfa,
  market: Market,
  minus: Minus,
  'password-eye-close': PasswordEyeClose,
  'password-eye-open': PasswordEyeOpen,
  password: Password,
  person: Person,
  play: Play,
  plus: Plus,
  profile: Profile,
  refresh: Refresh,
  'right-circle': RightCircle,
  'right-left': RightLeft,
  right: Right,
  search: Search,
  settings: Settings,
  signal: Signal,
  'signal-arrow': SignalArrow,
  'star-fill': StarFill,
  star: Star,
  swap: Swap,
  terminal: Terminal,
  'up-down': UpDown,
  up: Up,
  'user-settings': UserSettings,
  warning: Warning,
} as const;

export type IconName = keyof typeof IconMap;
export type IconComponent = FC<SvgProps>;
