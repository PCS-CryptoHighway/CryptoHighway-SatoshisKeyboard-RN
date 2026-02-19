import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import {
  requireNativeComponent,
  ViewProps,
  NativeModules,
  DeviceEventEmitter,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';

const { UnityModule } = NativeModules;

interface UnityViewProps extends ViewProps {
  onUnityMessage?: (message: string) => void;
  style?: StyleProp<ViewStyle>;
}

export interface UnityViewRef {
  postMessage: (gameObject: string, methodName: string, message: string) => void;
  pause: () => void;
  resume: () => void;
}

const NativeUnityView = requireNativeComponent<UnityViewProps>('UnityView');

const UnityView = forwardRef<UnityViewRef, UnityViewProps>(
  ({ onUnityMessage, style, ...props }, ref) => {
    
    useImperativeHandle(ref, () => ({
      postMessage: (gameObject: string, methodName: string, message: string) => {
        UnityModule.postMessage(gameObject, methodName, message);
      },
      pause: () => {
        UnityModule.pause();
      },
      resume: () => {
        UnityModule.resume();
      }
    }));

    useEffect(() => {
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
