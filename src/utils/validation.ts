export const looksLikePhone = (raw: string) => {
  const compact = raw.replace(/\s/g, '');
  // ilk 3 karakter rakam ve tamamı rakam (en az 3 uzunluk)
  return /^\d{3,}$/.test(compact);
};

export const looksLikeEmail = (raw: string) => /[A-Za-z]/.test(raw);

export const getChannel = (v: string): 'phone' | 'email' | 'unknown' => {
  if (looksLikeEmail(v)) return 'email';
  if (looksLikePhone(v)) return 'phone';
  return 'unknown';
};

// basit e-posta kontrolü (yup.email ile de yapacağız, bu sadece hızlı ön filtre değil)
export const isEmailFormatValid = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
