// Re-export from consolidated signal feature location
export {
  CURRENT_SIGNAL_QUERY_KEY,
  SIGNAL_POSITIONS_QUERY_KEY,
  useCurrentSignal,
  useExecuteSignal,
  useCanExecuteSignal,
  useSignalPositions,
  useSignalHistory,
  useSignalCards,
  useSignalProgress,
  useSignalReactions,
  useReactToSignal,
  useSignalLeaderboard,
} from '../screens/TerminalScreen/Contents/SignalContent/hooks/signal.hook';

/** @deprecated Use useExecuteSignal instead */
export { useExecuteSignal as useApplySignal } from '../screens/TerminalScreen/Contents/SignalContent/hooks/signal.hook';
