import { AlertCircle, CheckCircle2 } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

interface FeedbackBannerProps {
  type: 'success' | 'error';
  message: string;
}

export function FeedbackBanner({ type, message }: FeedbackBannerProps) {
  const colors = useThemeStore((s) => s.colors);
  const isSuccess = type === 'success';

  return (
    <Animated.View
      entering={FadeInUp.duration(220)}
      style={[
        styles.banner,
        {
          backgroundColor: isSuccess ? colors.successSoft : colors.errorSoft,
          borderColor: isSuccess ? colors.success : colors.error,
        },
      ]}
    >
      <View style={styles.iconWrap}>
        {isSuccess ? (
          <CheckCircle2 size={18} color={colors.success} />
        ) : (
          <AlertCircle size={18} color={colors.error} />
        )}
      </View>
      <Text
        style={[
          styles.text,
          { color: isSuccess ? colors.success : colors.error },
        ]}
      >
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  iconWrap: {
    flexShrink: 0,
  },
  text: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 19,
  },
});
