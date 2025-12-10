import React, { useEffect, useRef, useState, memo } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Svg, { Path, Defs, Mask, G } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
  runOnJS,
  SharedValue,
  cancelAnimation,
} from 'react-native-reanimated';
import { useClick } from '../../hook/click.hook';

// Reanimated ile çalışabilen Path
const AnimatedPath = Animated.createAnimatedComponent(Path);

const FLAME_PATH =
  'M15.3516 42.2461C25.6641 42.2461 32.5391 35.2734 32.5391 24.7656C32.5391 7.28516 17.6562 0 7.32422 0C5.48828 0 4.31641 0.644531 4.31641 1.89453C4.31641 2.38281 4.53125 2.89062 4.94141 3.35938C7.26562 6.13281 9.58984 9.43359 9.62891 13.2812C9.62891 14.1602 9.53125 14.9414 8.90625 16.0352L9.88281 15.8398C9.00391 12.9688 6.64062 10.9375 4.57031 10.9375C3.76953 10.9375 3.22266 11.5234 3.22266 12.4023C3.22266 12.9102 3.35938 14.1016 3.35938 14.9609C3.35938 19.3359 0 21.8945 0 28.9453C0 36.9336 6.11328 42.2461 15.3516 42.2461ZM15.8008 36.7578C12.1484 36.7578 9.72656 34.5508 9.72656 31.2695C9.72656 27.832 12.168 26.6016 12.4805 24.3945C12.5195 24.2188 12.6367 24.1602 12.7734 24.2773C13.6719 25.0781 14.2578 26.0547 14.7461 27.1875C15.7812 25.7812 16.2695 22.8125 15.9375 19.6094C15.918 19.4336 16.0352 19.3359 16.2109 19.3945C20.4883 21.4062 22.7148 25.6641 22.7148 29.4727C22.7148 33.3398 20.4492 36.7578 15.8008 36.7578Z';

const SVG_WIDTH = 32.9102;
const SVG_HEIGHT = 45.8008;

interface FlameIconProps {
  fillProgress: SharedValue<number>;
  wavePhase: SharedValue<number>;
  color: string;
}

// 1. AĞIR SVG BİLEŞENİ AYRILDI VE MEMOIZE EDİLDİ
// Bu bileşen, üstteki "currentStep" state'i değişse bile TEKRAR RENDER OLMAZ.
// Animasyonları doğrudan Reanimated SharedValue üzerinden okur.
const FlameIcon = memo(({ fillProgress, wavePhase, color }: FlameIconProps) => {
  const animatedPathProps = useAnimatedProps(() => {
    const width = SVG_WIDTH;
    const height = SVG_HEIGHT;
    const waveHeight = 2.5;
    const yOffset =
      (1 - fillProgress.value) * (height + waveHeight) - waveHeight;

    let d = `M 0 ${yOffset}`;
    // Döngü optimizasyonu: Basit bir çizim olduğu için worklet içinde kalabilir
    for (let x = 0; x <= width; x += 2) {
      const relativeX = x / width;
      const sine = Math.sin(wavePhase.value + relativeX * 2 * Math.PI);
      const y = yOffset + waveHeight * sine;
      d += ` L ${x} ${y}`;
    }
    d += ` L ${width} ${height} L 0 ${height} Z`;

    return { d };
  });

  return (
    <Svg
      width={60}
      height={60 * (SVG_HEIGHT / SVG_WIDTH)}
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
    >
      <Defs>
        <Mask id="flameMask">
          <Path d={FLAME_PATH} fill="white" />
        </Mask>
      </Defs>
      <Path d={FLAME_PATH} fill={color} fillOpacity={0.2} />
      <G mask="url(#flameMask)">
        <AnimatedPath animatedProps={animatedPathProps} fill={color} />
      </G>
    </Svg>
  );
});

interface FireButtonProps {
  color?: string;
}

const FireButton = ({ color = '#FF5722' }: FireButtonProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCoolingDown, setIsCoolingDown] = useState(false);
  const totalSteps = 10;

  const { mutate: click } = useClick();

  // Logic için Ref kullanımı (Closure sorunlarını önlemek için)
  const currentStepRef = useRef(0);
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Shared Values
  const fillProgress = useSharedValue(0);
  const wavePhase = useSharedValue(0);

  // POPUP Label için Shared Values
  const labelOpacity = useSharedValue(0);
  const labelTranslateY = useSharedValue(0);

  useEffect(() => {
    wavePhase.value = withRepeat(
      withTiming(Math.PI * 2, {
        duration: 2000,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
    return () => {
      cancelAnimation(wavePhase);
      if (cooldownTimer.current) {
        clearTimeout(cooldownTimer.current);
      }
    };
  }, []);

  const floatingLabelStyle = useAnimatedStyle(() => {
    return {
      opacity: labelOpacity.value,
      transform: [{ translateY: labelTranslateY.value }],
    };
  });

  const handlePress = () => {
    if (isCoolingDown) return;

    // Ref üzerinden okuma yaparak en güncel değeri alıyoruz
    const nextStep = currentStepRef.current + 1;

    // UI Güncellemesi (Sadece Text için re-render tetikler)
    setCurrentStep(nextStep);
    currentStepRef.current = nextStep;

    if (nextStep <= totalSteps) {
      fillProgress.value = withSpring(nextStep / totalSteps, {
        damping: 12,
        stiffness: 100,
      });
    }

    if (nextStep >= totalSteps) {
      setIsCoolingDown(true);

      // --- POPUP ANİMASYONU ---
      labelOpacity.value = 1;
      labelTranslateY.value = 0;

      labelTranslateY.value = withTiming(-40, {
        duration: 1000,
        easing: Easing.out(Easing.exp),
      });
      labelOpacity.value = withTiming(0, {
        duration: 1000,
        easing: Easing.in(Easing.ease),
      });
      // ------------------------

      click();

      cooldownTimer.current = setTimeout(() => {
        fillProgress.value = withTiming(
          0,
          { duration: 800, easing: Easing.inOut(Easing.ease) },
          finished => {
            if (finished) {
              runOnJS(setCurrentStep)(0);
              runOnJS(setIsCoolingDown)(false);
            }
          },
        );
        // JS thread tarafındaki ref'i manuel sıfırla (timeout içinde olduğumuz için)
        currentStepRef.current = 0;
      }, 500);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Animated.Text style={[styles.floatingText, floatingLabelStyle]}>
        +1 USD
      </Animated.Text>

      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        disabled={isCoolingDown}
        style={styles.container}
      >
        <View style={styles.contentWrapper}>
          {/* FlameIcon Memoize edildiği için currentStep değişince render olmaz */}
          <FlameIcon
            fillProgress={fillProgress}
            wavePhase={wavePhase}
            color={color}
          />

          <View style={styles.textContainer}>
            <Text style={styles.text}>
              {currentStep > 0 ? `${currentStep}X` : ''}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingText: {
    position: 'absolute',
    top: -20,
    color: '#4CAF50',
    fontWeight: 'bold',
    fontSize: 16,
    zIndex: 100,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  contentWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 90,
  },
  textContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99,
    elevation: 99,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});

export default FireButton;
