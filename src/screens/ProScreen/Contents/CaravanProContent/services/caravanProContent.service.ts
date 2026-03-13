export type CaravanProPlaceholderCopy = {
  titleKey: string;
  descriptionKey: string;
};

export const getCaravanProPlaceholderCopy = (): CaravanProPlaceholderCopy => ({
  titleKey: 'pro.contents.caravan.title',
  descriptionKey: 'pro.contents.caravan.description',
});
