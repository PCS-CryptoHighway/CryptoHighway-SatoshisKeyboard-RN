import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { horizontalScale, moderateScale, verticalScale } from '../../../../../utils/metrics';
import { useSignalReactions, useReactToSignal } from '../hooks/signal.hook';

const VALID_EMOJIS = ['⚡️', '🪖', '🔥'] as const;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type EmojiButtonProps = {
  emoji: string;
  count: number;
  reacted: boolean;
  onPress: (emoji: string) => void;
};

const EmojiButton = memo(({ emoji, count, reacted, onPress }: EmojiButtonProps) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    scale.value = withSpring(1.2, { damping: 8, stiffness: 300 }, () => {
      scale.value = withSpring(1, { damping: 10, stiffness: 200 });
    });
    onPress(emoji);
  }, [emoji, onPress, scale]);

  return (
    <AnimatedPressable
      onPress={handlePress}
      style={[
        styles.emojiButton,
        reacted && styles.emojiButtonReacted,
        animatedStyle,
      ]}
    >
      <Text style={styles.emojiText}>{emoji}</Text>
      <Text style={[styles.countText, reacted && styles.countTextReacted]}>
        {count}
      </Text>
    </AnimatedPressable>
  );
});

type SignalReactionsBarProps = {
  signalId?: string;
};

const SignalReactionsBar = ({ signalId }: SignalReactionsBarProps) => {
  const { data: reactions } = useSignalReactions(signalId);
  const { mutate: react } = useReactToSignal(signalId ?? '');

  const handleReact = useCallback(
    (emoji: string) => {
      if (signalId) {
        react(emoji);
      }
    },
    [signalId, react],
  );

  if (!reactions || !signalId) {
    return null;
  }

  return (
    <View style={styles.container}>
      {VALID_EMOJIS.map(emoji => {
        const reaction = reactions.find(r => r.emoji === emoji);
        return (
          <EmojiButton
            key={emoji}
            emoji={emoji}
            count={reaction?.count ?? 0}
            reacted={reaction?.reacted ?? false}
            onPress={handleReact}
          />
        );
      })}
    </View>
  );
};

export default memo(SignalReactionsBar);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(16),
    backgroundColor: '#00000033',
    borderRadius: moderateScale(12),
  },
  emojiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(32),
  },
  emojiButtonReacted: {
    backgroundColor: 'rgba(45, 212, 168, 0.15)',
  },
  emojiText: {
    fontSize: moderateScale(18),
  },
  countText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: '#FFFFFF',
  },
  countTextReacted: {
    color: '#2DD4A8',
  },
});
