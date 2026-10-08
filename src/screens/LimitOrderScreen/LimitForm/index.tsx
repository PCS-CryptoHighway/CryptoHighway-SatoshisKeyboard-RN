import React, { useCallback, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { useTerminalStore } from '../../TerminalScreen/store/terminalStore';
import { Icon } from '../../../components/Icon';
import ExpiryDropdown, { getExpiryLabel } from '../components/ExpiryDropdown';
import { LimitExpiryPreset } from '../../TerminalScreen/store/terminalStore';
import CustomExpiryPicker from '../components/CustomExpiryPicker';
import { kurEtiketi } from '../../../sk/para/kurAdi';
import { kotaTutari } from '../../../sk/para/yumusakPara';
import { seciliParaDili } from '../../../sk/para/sanalDolar';

interface LimitFormProps {
  limitPrice?: number;
  onUseMarket?: () => void;
}

const LimitForm = ({
  limitPrice: propLimitPrice,
  onUseMarket,
}: LimitFormProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const storeLimitPrice = useTerminalStore(s => s.limitPrice);
  const limitExpiryPreset = useTerminalStore(s => s.limitExpiryPreset);
  const setLimitExpiryPreset = useTerminalStore(s => s.setLimitExpiryPreset);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const triggerPrice =
    propLimitPrice !== undefined ? propLimitPrice : storeLimitPrice;

  const handleToggleDropdown = useCallback(() => {
    setIsDropdownOpen(prev => !prev);
  }, []);

  const handleCloseDropdown = useCallback(() => {
    setIsDropdownOpen(false);
  }, []);

  const handleSelectPreset = useCallback(
    (preset: LimitExpiryPreset) => {
      setLimitExpiryPreset(preset);
      setIsDropdownOpen(false);
    },
    [setLimitExpiryPreset],
  );

  if (!selectedPair) return null;

  // Tetik fiyatı her iki yönde KOTA birimindedir (store P1X): yumuşak parada sanal $
  // (÷100, `$` bir kez); eşya kotasında sayı + eşya adı. Eskiden SELL'de base adı
  // basılıyordu (fiyat birimi değil) ve P1X çiftinde "1250 P1X" görünüyordu.
  const tetikMetni = kotaTutari(
    triggerPrice,
    selectedPair.quoteAsset,
    seciliParaDili(),
    n => `${n} ${kurEtiketi(selectedPair.quoteAsset, selectedPair.quoteItemName)}`,
  );

  const isCustom = limitExpiryPreset === 'custom';

  return (
    <View style={styles.container}>
      <View style={[styles.inputContainer, styles.limitInputContainer]}>
        <View style={styles.inputLabelContainer}>
          <Text style={styles.label}>{t('limitOrder.triggerPrice')}</Text>
          <Pressable onPress={onUseMarket}>
            <Text style={styles.useMarket}>{t('limitOrder.useMarket')}</Text>
          </Pressable>
        </View>
        <Text style={styles.inputValue}>
          {tetikMetni}
        </Text>
      </View>

      {/* Expiry section */}
      <View style={styles.expiryWrapper}>
        <View style={styles.expiryContainer}>
          {/* Top row: label + value — Pressable */}
          <Pressable style={styles.expiryTopRow} onPress={handleToggleDropdown}>
            <Text style={styles.label}>{t('limitOrder.expiry')}</Text>
            <View style={styles.inputValueContainer}>
              <Text style={styles.inputValue}>
                {getExpiryLabel(limitExpiryPreset)}
              </Text>
              <Icon
                name="caret-down"
                color={r('metin', K.white)}
                size={16}
                style={styles.caretIcon}
              />
            </View>
          </Pressable>

          {/* Custom picker — inline below the top row */}
          {isCustom && <CustomExpiryPicker />}
        </View>

        {/* Dropdown menu — positioned absolutely below the expiry container */}
        <ExpiryDropdown
          visible={isDropdownOpen}
          selected={limitExpiryPreset}
          onSelect={handleSelectPreset}
          onClose={handleCloseDropdown}
        />
      </View>
    </View>
  );
};

export default LimitForm;

const useStyles = ekranStili(r => ({
  container: {
    paddingHorizontal: horizontalScale(16),
    gap: verticalScale(8),
  },
  expiryWrapper: {
    position: 'relative',
    zIndex: 10,
  },
  expiryContainer: {
    paddingHorizontal: verticalScale(16),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(16),
    backgroundColor: r('kart', K.black20),
  },
  expiryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: verticalScale(16),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(16),
    backgroundColor: r('kart', K.black20),
  },
  limitInputContainer: {
    borderColor: r('vurgu', K.cyan),
    borderWidth: 1,
  },
  inputLabelContainer: {
    gap: verticalScale(4),
  },
  inputValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: verticalScale(4),
  },
  caretIcon: {
    transform: [{ rotate: '180deg' }],
    marginTop: verticalScale(3),
  },
  label: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    color: r('soluk', K.white60),
  },
  useMarket: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    color: r('soluk', K.white60),
  },
  inputValue: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-SemiBold',
    color: r('metin', K.white),
  },
}));
