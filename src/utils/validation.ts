export const looksLikePhone = (raw: string) => {
  const compact = raw.replace(/\s/g, '');
  // ilk 3 karakter rakam ve tamamı rakam (en az 3 uzunluk)
  return /^\d{3,}$/.test(compact);
};

export const looksLikeEmail = (raw: string) => /[A-Za-z]/.test(raw);

// utils/validation.ts
export const getChannel = (raw: string): 'phone' | 'email' => {
  const compact = (raw ?? '').replace(/\s/g, '');
  // En az 3 karakter VE tamami rakamsa => phone
  if (compact.length >= 3 && /^\d+$/.test(compact)) return 'phone';
  // Diğer tüm durumlar => email (default)
  return 'email';
};

// Basit e-posta format kontrolü (submit anında kullanıyoruz)
export const isEmailFormatValid = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v ?? '').trim());
