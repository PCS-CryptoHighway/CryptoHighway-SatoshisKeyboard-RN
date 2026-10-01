/**
 * CLASSIC PALETİ — SABİT (A-12 · M1-E'nin Android karşılığı).
 *
 * Plan §0.3 + ANDROID-MIMARI-NOTU §9 D8: *"Android Classic = bugünkü RN
 * kabuğu aynen"*; iOS `TemaYonetici.classicTema` ile aynı ilke — Classic'te
 * seçim yok, renk bayt bayt bugünkü. iOS M1-B5'in kuralı burada da bağlayıcı:
 * **yaklaşık eşleme yapılmaz** (`#FFFFFF0D` ile `rgba(255,255,255,0.05)` aynı
 * renk DEĞİLDİR, ikisi de ayrı kalır).
 *
 * İki parça:
 *   · `COLORS` (`src/theme/colors.ts`) — 1.3'ün adlı paleti, olduğu gibi.
 *   · `KLASIK_EK` — ekran dosyalarına ELLE yazılmış, `COLORS`ta karşılığı
 *     olmayan her renk (ölçüm 2026-10-01, `src/screens/**`, servisler hariç:
 *     125 değer). Ad mekaniktir (`h` + hex · `a` + rgb + `_` + yüzde α);
 *     anlam çağrı yerindeki ROLDEDİR: `r('soluk', K.hFFFFFF80)`.
 *
 * ⚠ Bu dosya YALNIZ Classic'in değerini taşır. SK'de ekran ne gösterir
 *   sorusunun cevabı rol tablosudur (`tema.ts › SkRol`), buradaki değer değil.
 * ⚠ `hex_yok` nöbeti: `src/screens/**` içinde renk yazmanın tek yeri burası
 *   (ve `src/theme/**`). Yeni ekranda yeni Classic rengi doğmaz — SK'de rol
 *   kullanılır; Classic'te bugün olmayan renk yoktur.
 */
import { COLORS } from '../../theme/colors';

export const KLASIK_EK = {
  h00000044: '#00000044', // ×1 · ActivityScreen/index.tsx
  h00000099: '#00000099', // ×1 · Admin/Caravan/CaravanAdminShared.tsx
  h00917D: '#00917D', // ×2 · ActivityScreen/components/LfaCard/styles.ts
  h00BFFF18: '#00BFFF18', // ×1 · LFAScreen/styles.ts
  h00BFFF40: '#00BFFF40', // ×1 · LFAScreen/styles.ts
  h00D9F5: '#00D9F5', // ×2 · OnboardingScreen/index.tsx
  h00DC82: '#00DC82', // ×2 · TerminalProScreen/styles.ts
  h00F5A0: '#00F5A0', // ×1 · OnboardingScreen/index.tsx
  h00FFD1: '#00FFD1', // ×2 · LFAMiniScreen/styles.ts
  h00FFE6: '#00FFE6', // ×1 · OnboardingScreen/index.tsx
  h00FFFF: '#00FFFF', // ×2 · LFALaserScreen/styles.ts
  h050A12: '#050A12', // ×1 · LFALaserScreen/styles.ts
  h061A12: '#061A12', // ×1 · Profiles/WalletScreen/styles.ts
  h06B6D4: '#06B6D4', // ×2 · ActivityScreen/components/LfaCard/index.tsx
  h0A0A0C: '#0A0A0C', // ×1 · TerminalProScreen/styles.ts
  h0A0E12: '#0A0E12', // ×4 · Profiles/WalletScreen/index.tsx
  h0A1628: '#0A1628', // ×1 · LFALaserScreen/styles.ts
  h0A2A1F: '#0A2A1F', // ×1 · Profiles/WalletScreen/styles.ts
  h0C1E27: '#0C1E27', // ×1 · Profiles/WalletScreen/styles.ts
  h0D0D0D: '#0D0D0D', // ×1 · MarketScreen/LineChart/Chart.tsx
  h0D3B2E: '#0D3B2E', // ×1 · Profiles/WalletScreen/styles.ts
  h0D9488: '#0D9488', // ×1 · LFAScreen/index.tsx
  h0E0E12: '#0E0E12', // ×1 · TerminalProScreen/styles.ts
  h0F1F2657: '#0F1F2657', // ×1 · TerminalScreen/Contents/SignalContent/components/MacroEnvironmentBar.tsx
  h101014: '#101014', // ×1 · TerminalProScreen/styles.ts
  h16161A: '#16161A', // ×1 · TerminalProScreen/styles.ts
  h16A34A: '#16A34A', // ×1 · LFAScreen/index.tsx
  h1C1C22: '#1C1C22', // ×1 · TerminalProScreen/styles.ts
  h1F1F1F: '#1F1F1F', // ×1 · MarketScreen/LineChart/Chart.tsx
  h1F2937: '#1F2937', // ×1 · LFAScreen/index.tsx
  h222228: '#222228', // ×1 · TerminalProScreen/styles.ts
  h27272A: '#27272A', // ×1 · TerminalProScreen/styles.ts
  h2A2A3A: '#2a2a3a', // ×2 · ProScreen/Contents/MerchantProContent/components/TradePairItem.tsx
  h2C2C2C20: '#2C2C2C20', // ×1 · TerminalProScreen/components/PairSelectorModal.tsx
  h2DD4A8: '#2DD4A8', // ×10 · Profiles/WalletScreen/index.tsx
  h330909: '#330909', // ×1 · ActivityScreen/components/CryptoMarketCard/index.tsx
  h33FFEB: '#33FFEB', // ×3 · ProScreen/components/ProLockedScreen/MatrixColumn.tsx
  h38BDF8: '#38BDF8', // ×1 · LFAScreen/styles.ts
  h3B82F6: '#3B82F6', // ×1 · TerminalProScreen/styles.ts
  h3D2E00: '#3D2E00', // ×1 · Admin/Subscriptions/UserSubscriptionsListScreen.tsx
  h3F3F46: '#3F3F46', // ×1 · TerminalProScreen/styles.ts
  h4B5563: '#4B5563', // ×3 · LFAScreen/index.tsx
  h52525B: '#52525B', // ×1 · TerminalProScreen/styles.ts
  h6366F1: '#6366F1', // ×1 · TerminalProScreen/styles.ts
  h6B7280: '#6B7280', // ×1 · MarketScreen/LineChart/Chart.tsx
  h71717A: '#71717A', // ×1 · TerminalProScreen/styles.ts
  h7C3AED18: '#7C3AED18', // ×1 · LFAScreen/styles.ts
  h7C3AED22: '#7C3AED22', // ×1 · LFAScreen/styles.ts
  h7C3AED40: '#7C3AED40', // ×1 · LFAScreen/styles.ts
  h8B5CF6: '#8B5CF6', // ×2 · TerminalProScreen/styles.ts
  h9AA1A430: '#9AA1A430', // ×1 · TerminalScreen/Contents/SignalContent/components/MacroEnvironmentBar.tsx
  h9AA1A4: '#9AA1A4', // ×3 · TerminalScreen/Contents/SignalContent/components/RingChart.tsx
  h9CA3AF: '#9CA3AF', // ×2 · MarketScreen/LineChart/Chart.tsx
  hA0A0A0: '#A0A0A0', // ×1 · Admin/Caravan/CaravanAdminShared.tsx
  hA1A1AA: '#A1A1AA', // ×1 · TerminalProScreen/styles.ts
  hA78BFA: '#A78BFA', // ×3 · LFAScreen/styles.ts
  hB5E3A3: '#B5E3A3', // ×4 · ProScreen/components/ProFilter/FilterItem.tsx
  hBAE6FD: '#BAE6FD', // ×1 · LFAScreen/styles.ts
  hD97706: '#D97706', // ×1 · LFAScreen/index.tsx
  hD9D9D9: '#D9D9D9', // ×1 · Profiles/AccountInfoScreen/EditAvatar.tsx
  hDC2626: '#DC2626', // ×1 · LFAScreen/index.tsx
  hDDD6FE: '#DDD6FE', // ×1 · LFAScreen/styles.ts
  hE2E8F0: '#E2E8F0', // ×1 · LFAScreen/index.tsx
  hE5E7EB: '#E5E7EB', // ×1 · MarketScreen/LineChart/Chart.tsx
  hEAB308: '#EAB308', // ×1 · LFAScreen/index.tsx
  hEC4899: '#EC4899', // ×1 · LFAScreen/index.tsx
  hEEEEEE: '#eee', // ×1 · Admin/Users/UserDetailScreen.tsx
  hEF4444: '#EF4444', // ×4 · ActivityScreen/components/LfaCard/index.tsx
  hF1F5F9: '#F1F5F9', // ×1 · LFAScreen/index.tsx
  hF7931A: '#F7931A', // ×1 · TerminalScreen/Contents/SignalContent/components/TruePositionsCard.tsx
  hF97316: '#F97316', // ×1 · LFAScreen/index.tsx
  hFACC15: '#FACC15', // ×1 · LFAScreen/index.tsx
  hFB923C: '#FB923C', // ×1 · LFAScreen/index.tsx
  hFBBF24: '#FBBF24', // ×3 · LFAScreen/LFAStats.tsx
  hFED7AA: '#FED7AA', // ×1 · LFAScreen/styles.ts
  hFF3B30: '#FF3B30', // ×2 · TerminalScreen/Contents/CryptoContent/components/RealizeSheet/index.tsx
  hFF4444: '#FF4444', // ×2 · Profiles/FriendsScreen/FriendsRequestDetailItem.tsx
  hFF450018: '#FF450018', // ×1 · LFAScreen/styles.ts
  hFF450040: '#FF450040', // ×1 · LFAScreen/styles.ts
  hFF4500: '#FF4500', // ×1 · LFAScreen/styles.ts
  hFF4757: '#FF4757', // ×2 · TerminalProScreen/styles.ts
  hFF6B35: '#FF6B35', // ×2 · LFAScreen/styles.ts
  hFFB800: '#FFB800', // ×1 · Admin/Subscriptions/UserSubscriptionsListScreen.tsx
  hFFD70066: '#FFD70066', // ×1 · ActivityScreen/components/AccountInfo/index.tsx
  hFFFFFF30: '#FFFFFF30', // ×2 · TerminalScreen/Contents/SignalContent/components/RingChart.tsx
  hFFFFFF80: '#FFFFFF80', // ×7 · LFAMiniScreen/styles.ts
  hFFFFFFB3: '#FFFFFFB3', // ×1 · TerminalScreen/Contents/SignalContent/components/SignalLeaderboardSheet.tsx
  a000000_05: 'rgba(0,0,0,0.05)', // ×1 · Profiles/AccountInfoScreen/AvatarSelectBody.tsx
  a000000_40: 'rgba(0,0,0,0.40)', // ×1 · ProScreen/components/ProLockedScreen/index.tsx
  a000000_55: 'rgba(0,0,0,0.55)', // ×3 · Profiles/WalletScreen/index.tsx
  a000000_85: 'rgba(0,0,0,0.85)', // ×1 · ProScreen/components/ProLockedScreen/index.tsx
  a00D5BE_60: 'rgba(0, 213, 190, 0.6)', // ×1 · TerminalScreen/Contents/CryptoContent/components/Chart/index.tsx
  a00DC82_12: 'rgba(0, 220, 130, 0.12)', // ×1 · TerminalProScreen/styles.ts
  a00DC82_25: 'rgba(0, 220, 130, 0.25)', // ×1 · TerminalProScreen/styles.ts
  a00FFFF_10: 'rgba(0, 255, 255, 0.1)', // ×1 · LFALaserScreen/styles.ts
  a031822_20: 'rgba(3, 24, 34, 0.2)', // ×1 · TerminalScreen/Contents/CryptoContent/components/Chart/index.tsx
  a2DD4A8_08: 'rgba(45,212,168,0.08)', // ×1 · Profiles/WalletScreen/styles.ts
  a2DD4A8_10: 'rgba(45,212,168,0.1)', // ×2 · Profiles/WalletScreen/styles.ts
  a2DD4A8_15: 'rgba(45,212,168,0.15)', // ×3 · Profiles/WalletScreen/index.tsx
  a2DD4A8_20: 'rgba(45,212,168,0.2)', // ×1 · Profiles/WalletScreen/styles.ts
  a2DD4A8_30: 'rgba(45,212,168,0.3)', // ×1 · Profiles/WalletScreen/styles.ts
  a32D77E_06: 'rgba(50, 215, 126, 0.06)', // ×1 · TerminalScreen/Contents/CryptoContent/components/UPnlBar/index.tsx
  a3B82F6_15: 'rgba(59, 130, 246, 0.15)', // ×1 · TerminalProScreen/styles.ts
  a8B5CF6_15: 'rgba(139, 92, 246, 0.15)', // ×1 · TerminalProScreen/styles.ts
  a8B5CF6_30: 'rgba(139, 92, 246, 0.3)', // ×1 · TerminalProScreen/styles.ts
  aFF3B30_06: 'rgba(255, 59, 48, 0.06)', // ×1 · TerminalScreen/Contents/CryptoContent/components/UPnlBar/index.tsx
  aFF4757_12: 'rgba(255, 71, 87, 0.12)', // ×1 · TerminalProScreen/styles.ts
  aFF4757_25: 'rgba(255, 71, 87, 0.25)', // ×1 · TerminalProScreen/styles.ts
  aFFD700_08: 'rgba(255, 215, 0, 0.08)', // ×2 · ActivityScreen/components/AccountInfo/index.tsx
  aFFD700_12: 'rgba(255, 215, 0, 0.12)', // ×1 · LfaEquipmentScreen/styles.ts
  aFFD700_15: 'rgba(255, 215, 0, 0.15)', // ×2 · LfaEquipmentScreen/styles.ts
  aFFD700_30: 'rgba(255, 215, 0, 0.3)', // ×1 · LfaEquipmentScreen/styles.ts
  aFFFFFF_03: 'rgba(255, 255, 255, 0.03)', // ×1 · TerminalScreen/Contents/CryptoContent/components/UPnlBar/index.tsx
  aFFFFFF_04: 'rgba(255, 255, 255, 0.04)', // ×1 · LfaEquipmentScreen/styles.ts
  aFFFFFF_05: 'rgba(255, 255, 255, 0.05)', // ×9 · ActivityScreen/components/AccountInfo/index.tsx
  aFFFFFF_06: 'rgba(255, 255, 255, 0.06)', // ×1 · TerminalScreen/Contents/SignalContent/components/SignalLeaderboardSheet.tsx
  aFFFFFF_08: 'rgba(255,255,255,0.08)', // ×2 · Profiles/WalletScreen/styles.ts
  aFFFFFF_10: 'rgba(255, 255, 255, 0.1)', // ×8 · ActivityScreen/components/AccountInfo/index.tsx
  aFFFFFF_20: 'rgba(255,255,255,0.2)', // ×4 · Profiles/WalletScreen/index.tsx
  aFFFFFF_30: 'rgba(255, 255, 255, 0.3)', // ×1 · TerminalScreen/Contents/CryptoContent/components/UPnlBar/index.tsx
  aFFFFFF_40: 'rgba(255,255,255,0.4)', // ×4 · LFAScreen/index.tsx
  aFFFFFF_50: 'rgba(255,255,255,0.5)', // ×5 · Profiles/WalletScreen/styles.ts
  aFFFFFF_60: 'rgba(255, 255, 255, 0.6)', // ×3 · LFALaserScreen/styles.ts
  aFFFFFF_70: 'rgba(255,255,255,0.7)', // ×2 · Profiles/WalletScreen/styles.ts
  aFFFFFF_75: 'rgba(255,255,255,0.75)', // ×1 · Profiles/WalletScreen/index.tsx
} as const;

/** Classic paleti: 1.3'ün adlı renkleri + ekranlardan toplanan elle yazılmışlar. */
export const K = { ...COLORS, ...KLASIK_EK };
export type KlasikAnahtar = keyof typeof K;
