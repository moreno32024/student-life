import { Moon, Sun } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const mode = useThemeStore((s) => s.mode);
  const colors = useThemeStore((s) => s.colors);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  const isDark = mode === 'dark';
  const knobX = useSharedValue(isDark ? 24 : 0);

  useEffect(() => {
    knobX.value = withSpring(isDark ? 24 : 0, {
      damping: 16,
      stiffness: 220,
      mass: 0.7,
    });
  }, [isDark, knobX]);

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: knobX.value }],
  }));

  return (
    <Pressable
      onPress={toggleTheme}
      accessibilityRole="switch"
      accessibilityState={{ checked: isDark }}
      accessibilityLabel={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {!compact && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {isDark ? 'Oscuro' : 'Claro'}
        </Text>
      )}
      <View
        style={[
          styles.track,
          {
            backgroundColor: isDark ? colors.accentSoft : colors.surfaceSecondary,
            borderColor: colors.border,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.knob,
            { backgroundColor: colors.primary },
            knobStyle,
          ]}
        >
          {isDark ? (
            <Moon size={13} color="#FFFFFF" strokeWidth={2.4} />
          ) : (
            <Sun size={13} color="#FFFFFF" strokeWidth={2.4} />
          )}
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    minHeight: 44,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  track: {
    width: 52,
    height: 28,
    borderRadius: RADIUS.full,
    padding: 2,
    borderWidth: 1,
    justifyContent: 'center',
  },
  knob: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
