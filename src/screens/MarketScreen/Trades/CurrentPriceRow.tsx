import React, { memo, useRef, useEffect } from 'react';
import { View, Text } from 'react-native';
import { useBaseTradeCardStyles } from './BaseTradeCard';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { useLiveTicker } from '../../../hook/useLiveTicker';

type CurrentPriceRowProps = {
  label: string;
  symbol: string;
  initialPrice?: string;
};

type PriceDirection = 'up' | 'down' | 'neutral';

export const CurrentPriceRow = memo(
  ({ label, symbol, initialPrice }: CurrentPriceRowProps) => {
    const r = useRenk();
    const baseTradeCardStyles = useBaseTradeCardStyles();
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
        return r('metin', K.white2);
      }
      switch (direction) {
        case 'up':
          return r('kazanc', K.tradeBuy); // Yeşil
        case 'down':
          return r('zarar', K.tradeSell); // Kırmızı
        default:
          return r('metin', K.white2);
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
