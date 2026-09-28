import React, { memo, useRef, useEffect } from 'react';
import { View, Text } from 'react-native';
import { baseTradeCardStyles } from './BaseTradeCard';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useLiveTicker } from '../../../hook/useLiveTicker';

type CurrentPriceRowProps = {
  label: string;
  symbol: string;
  initialPrice?: string;
};

type PriceDirection = 'up' | 'down' | 'neutral';

export const CurrentPriceRow = memo(
  ({ label, symbol, initialPrice }: CurrentPriceRowProps) => {
    const { theme } = useTheme();
    const { price, formattedPrice, isFallback, durum } = useLiveTicker(symbol);

    // Yön ve fiyat takibi için Ref'ler (Re-render tetiklemeden hafızada tutmak için)
    const prevPriceRef = useRef<number>(0);
    const directionRef = useRef<PriceDirection>('neutral');

    // --- Yön Hesaplama Mantığı (ThemedCoinPrice ile aynı) ---
    // Render esnasında senkron hesaplıyoruz ki renk anında değişsin
    let direction: PriceDirection = directionRef.current;

    if (!isFallback && price > 0 && prevPriceRef.current > 0) {
      if (price > prevPriceRef.current) {
        direction = 'up';
      } else if (price < prevPriceRef.current) {
        direction = 'down';
      }
      // Fiyat eşitse eski yönü koru
    }

    // Render bittikten sonra ref'leri güncelle
    useEffect(() => {
      if (price > 0) {
        directionRef.current = direction;
        prevPriceRef.current = price;
      }
    }, [price, direction]);

    // --- Renk Belirleme ---
    const getColor = () => {
      if (isFallback) {
        return theme.colors.onBackground;
      }
      switch (direction) {
        case 'up':
          return theme.colors.tradeBuy; // Yeşil
        case 'down':
          return theme.colors.tradeSell; // Kırmızı
        default:
          return theme.colors.onBackground;
      }
    };

    const activeColor = getColor();
    // OFFLINE'da eski anlık görüntü canlı gibi gösterilmez (A-2).
    const displayText = durum === 'OFFLINE'
      ? formattedPrice
      : isFallback
      ? initialPrice
        ? `$${initialPrice}`
        : '-'
      : `$${formattedPrice}`;

    return (
      <View style={baseTradeCardStyles.row}>
        <Text
          style={[
            baseTradeCardStyles.label,
            { color: activeColor, opacity: isFallback ? 0.6 : 1 },
          ]}
        >
          {label}
        </Text>

        {/* Value da aynı renge sahip */}
        <Text
          style={[
            baseTradeCardStyles.value,
            {
              color: activeColor,
              opacity: isFallback ? 0.6 : 1,
            },
          ]}
        >
          {displayText}
        </Text>
      </View>
    );
  },
);
