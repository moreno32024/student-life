import { Stack } from 'expo-router';
import React from 'react';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export default function AppLayout() {
  const colors = useThemeStore((s) => s.colors);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="profile" />
    </Stack>
  );
}
