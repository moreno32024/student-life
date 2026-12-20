import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { RADIUS } from '@/shared/theme/colors';

/**
 * Shared motion tokens matching animate-expo rules:
 * strong ease-out for UI entrances/presses, ease-in-out for on-screen morphs.
 */
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
export const SPRING_SETTLE = {
  duration: 420,
  dampingRatio: 1,
  reduceMotion: ReduceMotion.System,
} as const;

interface RevealBlockProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Subtle mount entrance starting at scale(0.97) + translateY (never scale(0)).
 * Respects reduced motion by keeping opacity-only feedback.
 */
export function RevealBlock({
  children,
  delay = 0,
  distance = 14,
  duration = 320,
  style,
}: RevealBlockProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withDelay(
        delay,
        withTiming(1, {
          duration: reduced ? 180 : duration,
          easing: EASE_OUT,
        })
      )
    );
  }, [delay, duration, progress, reduced]);

  const animatedStyle = useAnimatedStyle(() => {
    const p = progress.get();
    if (reduced) {
      return { opacity: p };
    }
    return {
      opacity: p,
      transform: [
        { translateY: (1 - p) * distance },
        { scale: 0.97 + p * 0.03 },
      ],
    };
  });

  return (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
}

interface AnimatedProgressBarProps {
  progressPercent: number;
  trackColor: string;
  fillColor: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * GPU-safe animated progress fill.
 * Because the fill is an absolute, childless element, animating width keeps
 * rounded corners crisp without triggering sibling Yoga layout passes.
 */
export function AnimatedProgressBar({
  progressPercent,
  trackColor,
  fillColor,
  height = 10,
  style,
}: AnimatedProgressBarProps) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, progressPercent));
  const target = Math.max(clamped > 0 ? 6 : 4, clamped);
  const pct = useSharedValue(target);

  useEffect(() => {
    pct.set(
      reduced
        ? target
        : withTiming(target, {
            duration: 420,
            easing: EASE_OUT,
          })
    );
  }, [pct, reduced, target]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${pct.get()}%`,
  }));

  return (
    <View
      style={[
        styles.progressTrack,
        { backgroundColor: trackColor, height },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.progressFill,
          { backgroundColor: fillColor },
          fillStyle,
        ]}
      />
    </View>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressScaleProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  haptic?: boolean;
}

/**
 * Tactile pressable with immediate press-in feedback (110ms EASE_OUT).
 */
export function PressScale({
  children,
  style,
  scaleTo = 0.97,
  haptic = false,
  onPress,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: PressScaleProps) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : scale.get() }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={(e) => {
        if (!disabled && !reduced) {
          scale.set(withTiming(scaleTo, { duration: 110, easing: EASE_OUT }));
        }
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reduced) {
          scale.set(withTiming(1, { duration: 140, easing: EASE_OUT }));
        }
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (!disabled && haptic) {
          Haptics.selectionAsync().catch(() => {});
        }
        onPress?.(e);
      }}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  progressTrack: {
    width: '100%',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    position: 'relative',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: RADIUS.full,
  },
});
