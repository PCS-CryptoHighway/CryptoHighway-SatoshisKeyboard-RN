import React, { useEffect, useImperativeHandle, forwardRef } from 'react';
import {
  requireNativeComponent,
  ViewProps,
  NativeModules,
  DeviceEventEmitter,
  StyleSheet,
  ViewStyle,
  StyleProp,
  Platform,
  UIManager,
  View,
} from 'react-native';

const { UnityModule } = NativeModules;
export const isUnityNativeAvailable =
  Platform.OS === 'android' &&
  Boolean(UIManager.getViewManagerConfig?.('UnityView'));

interface UnityViewProps extends ViewProps {
  onUnityMessage?: (message: string) => void;
  style?: StyleProp<ViewStyle>;
}

export interface UnityViewRef {
  postMessage: (gameObject: string, methodName: string, message: string) => void;
  pause: () => void;
  resume: () => void;
}

const NativeUnityView = isUnityNativeAvailable
  ? requireNativeComponent<UnityViewProps>('UnityView')
  : View;

const UnityView = forwardRef<UnityViewRef, UnityViewProps>(
  ({ onUnityMessage, style, ...props }, ref) => {
    
    useImperativeHandle(ref, () => ({
      postMessage: (gameObject: string, methodName: string, message: string) => {
        UnityModule?.postMessage?.(gameObject, methodName, message);
      },
      pause: () => {
        UnityModule?.pause?.();
      },
      resume: () => {
        UnityModule?.resume?.();
      },
    }));

    useEffect(() => {
      if (!UnityModule) {
        return;
      }
      const listener = DeviceEventEmitter.addListener('onUnityMessage', (message) => {
        if (onUnityMessage) {
          onUnityMessage(message);
        }
      });

      return () => {
        listener.remove();
      };
    }, [onUnityMessage]);

    return (
      <NativeUnityView
        style={[styles.container, style]}
        {...props}
      />
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden', // Ensure Unity view doesn't overflow
  },
});

export default UnityView;
