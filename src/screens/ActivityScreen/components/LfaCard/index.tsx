import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { useStyles } from './styles';
import LFA from '../../../../components/LFA/LFA';
import { useTranslation } from 'react-i18next';
import { selectCombo, useLFAStore } from '../../../../store/LFA/LFAStore';
import { useRenk, useSkIcinde } from '../../../../sk/ekran/tema';
import { SkBilgiDugmesi } from '../../../../sk/bilgi/SkBilgiDugmesi';
import { K } from '../../../../sk/ekran/klasik';

const LfaCard = () => {
  const r = useRenk();
  // SK: iki katman — açıklama cümlesi yüzeyden kalkar, ⓘ `ch.activity.lfa`ya gider.
  const sk = useSkIcinde();
  const styles = useStyles();
  const { t } = useTranslation();
  const combo = useLFAStore(selectCombo); // sunucu combo'su (KARAR 73)
  const clickCount = useLFAStore(state => state.clickCount);

  const scale = useSharedValue(1);
  const laserFocusScale = useSharedValue(1);
  const comboScale = useSharedValue(1);
  const rotation = useSharedValue(0);

  // Trigger AGAIN pump when clickCount > 1
  useEffect(() => {
    if (clickCount > 1) {
      scale.value = withSequence(
        withTiming(1.5, { duration: 60 }),
        withSpring(1, { damping: 10, stiffness: 250 })
      );
    }
  }, [clickCount, scale]);

  // Trigger Laser Focus pump ONLY on the 1st click
  useEffect(() => {
    if (clickCount === 1) {
      laserFocusScale.value = withSequence(
        withTiming(1.3, { duration: 80 }),
        withSpring(1, { damping: 12, stiffness: 200 })
      );
    }
  }, [clickCount, laserFocusScale]);

  // Trigger addictive escalating combo pump & shake
  useEffect(() => {
    if (clickCount > 0) {
      // The higher the combo, the bigger the scale jump (up to +0.6)
      const baseScale = 1.3 + Math.min(combo / 400, 0.6);
      
      comboScale.value = withSequence(
        withTiming(baseScale, { duration: 40 }),
        withSpring(1, {
          damping: Math.max(2, 10 - combo / 100),
          stiffness: 300 + Math.min(combo, 500),
        })
      );

      // Micro shake for higher combos
      if (combo > 50) {
        const shakeAngle = Math.min(combo / 40, 10); // max rotation +/- 10 degrees
        rotation.value = withSequence(
          withTiming(shakeAngle, { duration: 30 }),
          withTiming(-shakeAngle, { duration: 30 }),
          withTiming(0, { duration: 30 })
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clickCount]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const laserFocusAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: laserFocusScale.value }],
    };
  });

  // Combo escalation colour: resolved on the JS thread (r is not a worklet)
  let comboColor = r('metin', K.white);
  if (combo >= 500) comboColor = r('kimlik', K.hEF4444); // Red for insane combo
  else if (combo >= 200) comboColor = r('kimlik', K.lfaAmber); // Gold/Amber for huge combo
  else if (combo >= 50) comboColor = r('kimlik', K.h06B6D4); // Cyan for big combo

  // Dynamic style for the combo text (Scale, Shake, Color escalation)
  const comboAnimatedStyle = useAnimatedStyle(() => {
    const color = comboColor;

    return {
      transform: [
        { scale: comboScale.value },
        { rotate: `${rotation.value}deg` }
      ],
      color,
    };
  });

  return (
    <View style={styles.container}>
      <View style={styles.leftColumn}>
        {combo === 0 ? (
          sk ? (
            <View style={styles.baslikSatiri}>
              <Text style={styles.title}>{t('lfa.card.instantClick')}</Text>
              <SkBilgiDugmesi kimlik="ch.activity.lfa" />
            </View>
          ) : (
            <Text style={styles.title}>{t('lfa.card.instantClick')}</Text>
          )
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
            <Animated.Text style={[styles.title, laserFocusAnimatedStyle]}>
              {t('lfa.card.laserFocus')}{' '}
            </Animated.Text>
            {clickCount > 1 && (
              <Animated.Text
                style={[
                  styles.title,
                  { color: r('vurgu', K.primary) },
                  animatedStyle,
                ]}
              >
                {t('lfa.card.again')}
              </Animated.Text>
            )}
          </View>
        )}
        
        {combo === 0 ? (
          sk ? null : (
            <Text style={styles.description}>
              {t('activity.instantComboDescription')}
            </Text>
          )
        ) : (
          <Animated.Text
            style={[
              styles.description,
              { fontWeight: '900', fontSize: 18, marginTop: 4, alignSelf: 'flex-start' },
              comboAnimatedStyle,
            ]}
          >
            {Math.floor(combo)}X
          </Animated.Text>
        )}
      </View>
      <View>
        <LFA />
      </View>
    </View>
  );
};

export default LfaCard;
