export type SignalProPlaceholderCopy = {
  titleKey: string;
  descriptionKey: string;
};

export const getSignalProPlaceholderCopy = (): SignalProPlaceholderCopy => ({
  titleKey: 'pro.contents.signal.title',
  descriptionKey: 'pro.contents.signal.description',
});
