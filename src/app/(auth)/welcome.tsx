import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export default function WelcomeScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + SPACING.md,
          paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.md,
        },
      ]}
    >
      <View style={styles.topBar}>
        <View
          style={[
            styles.brandBadge,
            { backgroundColor: colors.accentSoft, borderColor: colors.border },
          ]}
        >
          <Sparkles size={14} color={colors.primary} />
          <Text style={[styles.brandText, { color: colors.primary }]}>
            Unipamplona
          </Text>
        </View>
        <ThemeToggle />
      </View>

      <Animated.View
        entering={FadeInUp.duration(450)}
        style={styles.heroSection}
      >
        <View
          style={[
            styles.heroCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Image
            source={require('../../../assets/onboarding-hero.png')}
            style={styles.heroImage}
            contentFit="cover"
          />
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(100).duration(450)}
        style={styles.copySection}
      >
        <Text style={[styles.title, { color: colors.text }]}>
          Tu vida universitaria, en equilibrio.
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Organiza tu perfil académico y prepárate para gestionar tus semestres,
          metas y finanzas desde un solo lugar.
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(180).duration(450)}
        style={styles.actions}
      >
        <PrimaryButton
          title="Crear mi cuenta"
          onPress={() => router.push('/(auth)/register')}
        />
        <PrimaryButton
          title="Ya tengo cuenta · Iniciar sesión"
          variant="secondary"
          onPress={() => router.push('/(auth)/login')}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  brandText: {
    fontSize: 13,
    fontWeight: '700',
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.md,
  },
  heroCard: {
    width: '100%',
    maxWidth: 320,
    aspectRatio: 1,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  copySection: {
    gap: SPACING.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  actions: {
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
});
