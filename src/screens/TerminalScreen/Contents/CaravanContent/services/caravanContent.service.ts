export type CaravanPlaceholderCopy = {
  titleKey: string;
  descriptionKey: string;
};

export const getCaravanPlaceholderCopy = (): CaravanPlaceholderCopy => ({
  titleKey: 'terminal.contents.caravan.title',
  descriptionKey: 'terminal.contents.caravan.description',
});
