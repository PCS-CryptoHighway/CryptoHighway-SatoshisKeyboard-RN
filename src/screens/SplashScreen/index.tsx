// src/screens/SplashScreen/index.tsx
import React, { useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, View, Platform } from 'react-native';
import Video from 'react-native-video';
import { useAppStore } from '../../store/appStore';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { createUILogger } from '../../utils/logger';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export default function SplashScreen() {
  const styles = useStyles();
  const setSplashFinished = useAppStore(s => s.setSplashFinished);
  const [ready, setReady] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;
  const loggerRef = useRef(createUILogger('Screen:Splash'));

  const videoStyle = useMemo(
    () => [
      {
        width: SCREEN_W,
        height: SCREEN_H,
        position: 'absolute',
        top: 0,
        left: 0,
      },
    ],
    [],
  );

  const fadeIn = () => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start(() => {
      setReady(true);
      loggerRef.current.debug('Splash video fade-in complete');
    });
  };

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Arka planı doldurup ilk frame shimmer’ını gizlemek için siyah katman */}
      <View style={styles.backdrop} />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
        <Video
          source={require('../../assets/video/splash-screen-video.mp4')}
          style={videoStyle as any}
          resizeMode="cover"
          repeat={false}
          muted
          paused={false}
          controls={false}
          // OS media UI kapatma
          playInBackground={false}
          playWhenInactive={false}
          allowsExternalPlayback={false}
          disableFocus
          // Android flicker/aspect fix denemesi:
          {...(Platform.OS === 'android'
            ? { useTextureView: false, hideShutterView: true }
            : {})}
          // İlk frame render tamamlanınca görünür yap
          onLoad={() => {
            loggerRef.current.info('Splash video loaded');
            fadeIn();
          }}
          // Bazı cihazlarda artifact’ı azaltır
          onReadyForDisplay={() => {
            if (!ready) {
              loggerRef.current.debug('Splash readyForDisplay');
              fadeIn();
            }
          }}
          onEnd={() => {
            loggerRef.current.info('Splash video finished');
            setSplashFinished(true);
          }}
        />
      </Animated.View>
    </View>
  );
}

// Açılış videosunun siyah zemini markanın parçası: kabuktan bağımsız (kimlik).
const useStyles = ekranStili(r => ({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    backgroundColor: r('kimlik', K.dark), // ölçü oturana kadar güvenli
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: r('kimlik', K.dark),
  },
}));
