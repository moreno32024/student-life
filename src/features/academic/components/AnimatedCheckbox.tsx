import { Check } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { RADIUS } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

interface AnimatedCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  accentColor?: string;
  accessibilityLabel?: string;
}

export function AnimatedCheckbox({
  checked,
  onToggle,
  accentColor,
  accessibilityLabel,
}: AnimatedCheckboxProps) {
  const colors = useThemeStore((s) => s.colors);
  const scale = useSharedValue(1);
  const checkProgress = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    checkProgress.value = withSpring(checked ? 1 : 0, {
      duration: 280,
      dampingRatio: 0.78,
    });
  }, [checked, checkProgress]);

  const boxAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    opacity: checkProgress.value,
    transform: [{ scale: 0.65 + 0.35 * checkProgress.value }],
  }));

  const activeColor = accentColor ?? colors.success;

  return (
    <Pressable
      onPress={() => {
        scale.value = withSpring(0.88, { duration: 110, dampingRatio: 0.9 }, () => {
          scale.value = withSpring(1, { duration: 240, dampingRatio: 0.72 });
        });
        onToggle();
      }}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel ?? (checked ? 'Marcar como pendiente' : 'Marcar como completada')}
      style={styles.hitArea}
    >
      <Animated.View
        style={[
          styles.box,
          {
            backgroundColor: checked ? activeColor : 'transparent',
            borderColor: checked ? activeColor : colors.border,
          },
          boxAnimatedStyle,
        ]}
      >
        <Animated.View style={iconAnimatedStyle}>
          <Check size={14} color="#FFFFFF" strokeWidth={3} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitArea: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
