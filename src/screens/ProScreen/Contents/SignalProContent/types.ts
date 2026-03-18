export type SignalProTab = 'current' | 'history' | 'cards';

export type SignalProContentViewModel = {
  activeTab: SignalProTab;
  onTabChange: (tab: SignalProTab) => void;
  fromDate: string | undefined;
  toDate: string | undefined;
  setFromDate: (date: string | undefined) => void;
  setToDate: (date: string | undefined) => void;
};
