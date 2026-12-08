import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import {
  CalendarDays,
  CheckSquare,
  House,
  User,
  Wallet,
} from 'lucide-react-native';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAcademicEvents } from '@/features/academic/hooks/useAcademicEvents';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export default function TabsLayout() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const { metrics } = useAcademicEvents();

  const tabBarPaddingBottom = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '700',
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 58 + tabBarPaddingBottom,
          paddingTop: 6,
          paddingBottom: tabBarPaddingBottom,
        },
      }}
      screenListeners={{
        tabPress: () => {
          Haptics.selectionAsync().catch(() => {});
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <House size={size - 1} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="academic"
        options={{
          title: 'Académico',
          tabBarBadge:
            metrics.todayPendingCount > 0
              ? metrics.todayPendingCount
              : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: '#FFFFFF',
            fontSize: 11,
            fontWeight: '700',
          },
          tabBarIcon: ({ color, size }) => (
            <CheckSquare size={size - 1} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendario',
          tabBarIcon: ({ color, size }) => (
            <CalendarDays size={size - 1} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="finance"
        options={{
          title: 'Finanzas',
          tabBarIcon: ({ color, size }) => (
            <Wallet size={size - 1} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <User size={size - 1} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
