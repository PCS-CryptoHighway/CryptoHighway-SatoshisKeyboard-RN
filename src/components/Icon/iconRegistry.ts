// Icon Registry - SVG ve PNG iconları buradan yönetiyoruz
import { SvgProps } from 'react-native-svg';
import { FC } from 'react';

// ===== SVG IMPORTS =====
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
import ClockWise from '../../assets/icons/clock-wise.svg';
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
import Lock from '../../assets/icons/lock.svg';
import Market from '../../assets/icons/market.svg';
import Minus from '../../assets/icons/minus.svg';
import PasswordEyeClose from '../../assets/icons/eye-close.svg';
import PasswordEyeOpen from '../../assets/icons/eye-open.svg';
import Password from '../../assets/icons/password.svg';
import Person from '../../assets/icons/person.svg';
import People from '../../assets/icons/people.svg';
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
import Terminal from '../../assets/icons/terminal.svg';
import UpDown from '../../assets/icons/up-down.svg';
import Up from '../../assets/icons/up.svg';
import UserSettings from '../../assets/icons/user-settings.svg';
import Warning from '../../assets/icons/warning.svg';
import Info2 from '../../assets/icons/info2.svg';
import Activity from '../../assets/icons/activity.svg';
import Robot from '../../assets/icons/robot.svg';
import Store from '../../assets/icons/store.svg';
import Swap from '../../assets/icons/swap.svg';
import Box from '../../assets/icons/box.svg';
import Mugetsu from '../../assets/icons/mugetsu.svg';
import Pencil from '../../assets/icons/pencil.svg';
import Punch from '../../assets/icons/punch.svg';
import Dollar from '../../assets/icons/dollar.svg';
import ChartLine from '../../assets/icons/chart-line.svg';
import CheckBadge from '../../assets/icons/check-badge.svg';
import ClockClockwise from '../../assets/icons/clock-clockwise.svg';
import Cup from '../../assets/icons/cup.svg';
import Inbox from '../../assets/icons/inbox.svg';
import LineChart from '../../assets/icons/line-chart.svg';
import WalletBold from '../../assets/icons/wallet-bold.svg';
import BankCard from '../../assets/icons/bank-card.svg';
import Chart from '../../assets/icons/chart.svg';
import Update from '../../assets/icons/update.svg';
import Flash from '../../assets/icons/flash.svg';
import Notification from '../../assets/icons/notification.svg';
import Eraser from '../../assets/icons/eraser.svg';
import Fire from '../../assets/icons/fire.svg';
import X from '../../assets/icons/x.svg';
import CaretDown from '../../assets/icons/caret-down.svg';
import ArrowRight from '../../assets/icons/arrow-right.svg';
import Fish from '../../assets/icons/fish.svg';
import Danger from '../../assets/icons/danger.svg';
import Tick from '../../assets/icons/tick.svg';
import Logo from '../../assets/icons/logo.svg';
import Comet from '../../assets/icons/comet.svg';
import ChartCircle from '../../assets/icons/chart-circle.svg';
import ChartTreeLine from '../../assets/icons/chart-tree-line.svg';
import Hearth from '../../assets/icons/hearth.svg';
import SealPercent from '../../assets/icons/seal-percent.svg';
import ShoppingCart from '../../assets/icons/shopping-cart.svg';
import TrendUp from '../../assets/icons/trend-up.svg';
import PlusCircle from '../../assets/icons/plus-circle.svg';
import Share from '../../assets/icons/share.svg';
import ActivityTab from '../../assets/icons/activity-tab.svg';
import TerminalTab from '../../assets/icons/terminal-tab.svg';
import Pro from '../../assets/icons/pro.svg';

// ===== SVG ICON MAP =====
export const SvgIconMap = {
  'header-logo': Logo,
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
  'clock-wise': ClockWise,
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
  lock: Lock,
  market: Market,
  minus: Minus,
  'password-eye-close': PasswordEyeClose,
  'password-eye-open': PasswordEyeOpen,
  password: Password,
  person: Person,
  people: People,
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
  terminal: Terminal,
  'up-down': UpDown,
  up: Up,
  'user-settings': UserSettings,
  warning: Warning,
  info2: Info2,
  activity: Activity,
  robot: Robot,
  store: Store,
  swap: Swap,
  box: Box,
  mugetsu: Mugetsu,
  pencil: Pencil,
  punch: Punch,
  dollar: Dollar,
  'chart-line': ChartLine,
  'check-badge': CheckBadge,
  'clock-clockwise': ClockClockwise,
  cup: Cup,
  inbox: Inbox,
  'line-chart': LineChart,
  'wallet-bold': WalletBold,
  'bank-card': BankCard,
  chart: Chart,
  update: Update,
  flash: Flash,
  notification: Notification,
  eraser: Eraser,
  fire: Fire,
  x: X,
  'caret-down': CaretDown,
  'arrow-right': ArrowRight,
  fish: Fish,
  danger: Danger,
  tick: Tick,
  comet: Comet,
  'chart-circle': ChartCircle,
  'chart-tree-line': ChartTreeLine,
  'trend-up': TrendUp,
  'shopping-cart': ShoppingCart,
  'seal-percent': SealPercent,
  hearth: Hearth,
  'plus-circle': PlusCircle,
  share: Share,
  'activity-tab': ActivityTab,
  'terminal-tab': TerminalTab,
  pro: Pro,
} as const;

// ===== PNG ICON MAP =====
// PNG iconları için require kullan
export const PngIconMap = {
  // Activity icons
  'activity-active': require('../../assets/icons/activity-active.png'),
  'activity-inactive': require('../../assets/icons/activity-inactive.png'),
  // Arrow left icons
  'arrow-left-active': require('../../assets/icons/arrow-left-active.png'),
  'arrow-left-inactive': require('../../assets/icons/arrow-left-inactive.png'),
  // Pro icons
  'pro-active': require('../../assets/icons/pro-active.png'),
  'pro-inactive': require('../../assets/icons/pro-inactive.png'),
  // Swap icons
  'swap-active': require('../../assets/icons/swap-active.png'),
  'swap-inactive': require('../../assets/icons/swap-inactive.png'),
  'swap-png': require('../../assets/icons/swap-png.png'),

  'swap-sell': require('../../assets/icons/swap-sell.png'),
  'swap-buy': require('../../assets/icons/swap-buy.png'),

  'lfa-button': require('../../assets/icons/lfa-button.png'),
} as const;

// ===== TYPE DEFINITIONS =====
export type SvgIconName = keyof typeof SvgIconMap;
export type PngIconName = keyof typeof PngIconMap;
export type IconName = SvgIconName | PngIconName;

export type IconComponent = FC<SvgProps>;

// Type guard to check if icon is SVG
export const isSvgIcon = (name: IconName): name is SvgIconName => {
  return name in SvgIconMap;
};

// For backwards compatibility
export const IconMap = { ...SvgIconMap } as const;
