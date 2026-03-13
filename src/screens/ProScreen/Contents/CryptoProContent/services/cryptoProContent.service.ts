export type CryptoProPlaceholderCopy = {
  titleKey: string;
  descriptionKey: string;
};

export const getCryptoProPlaceholderCopy = (): CryptoProPlaceholderCopy => ({
  titleKey: 'pro.contents.crypto.title',
  descriptionKey: 'pro.contents.crypto.description',
});
