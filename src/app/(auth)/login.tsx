import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowLeft, Lock, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import {
  LoginFieldErrors,
  validateEmail,
  validateLoginForm,
} from '@/features/auth/utils/validation';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { FormField } from '@/shared/components/FormField';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export default function LoginScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const signIn = useAuthStore((s) => s.signIn);
  const isBusy = useAuthStore((s) => s.isBusy);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setFormError(null);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setFormError(null);
    if (errors.password) {
      setErrors((prev) => ({
        ...prev,
        password: value ? undefined : 'Ingresa tu contraseña.',
      }));
    }
  };

  const handleSubmit = async () => {
    setFormError(null);
    const nextErrors = validateLoginForm({ email, password });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError('Revisa los campos obligatorios antes de continuar.');
      return;
    }

    const result = await signIn(email, password);
    if (!result.ok) {
      setFormError(result.error ?? 'No pudimos iniciar sesión.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + SPACING.md,
            paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.lg,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={[
              styles.backBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>
          <ThemeToggle />
        </View>

        <Animated.View
          entering={FadeInDown.duration(350)}
          style={styles.headerBlock}
        >
          <View
            style={[
              styles.logoWrap,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Image
              source={require('../../../assets/icon.png')}
              style={styles.logo}
              contentFit="cover"
            />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            Bienvenido de vuelta
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Ingresa con tu cuenta de Student Life para ver tu perfil y continuar
            tu semestre.
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(80).duration(350)}
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {formError && <FeedbackBanner type="error" message={formError} />}

          <FormField
            label="Correo electrónico"
            placeholder="nombre@unipamplona.edu.co"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={handleEmailChange}
            error={errors.email}
            leftIcon={<Mail size={18} color={colors.textSecondary} />}
          />

          <FormField
            label="Contraseña"
            placeholder="••••••••"
            isPassword
            autoCapitalize="none"
            autoComplete="password"
            value={password}
            onChangeText={handlePasswordChange}
            error={errors.password}
            leftIcon={<Lock size={18} color={colors.textSecondary} />}
          />
        </Animated.View>

        <View style={styles.footerActions}>
          <PrimaryButton
            title="Iniciar sesión"
            onPress={handleSubmit}
            loading={isBusy}
          />

          <Pressable
            onPress={() => router.replace('/(auth)/register')}
            style={styles.linkRow}
            accessibilityRole="button"
          >
            <Text style={[styles.linkMuted, { color: colors.textSecondary }]}>
              ¿Aún no tienes cuenta?{' '}
            </Text>
            <Text style={[styles.linkAccent, { color: colors.primary }]}>
              Crear cuenta
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    justifyContent: 'space-between',
    gap: SPACING.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBlock: {
    gap: SPACING.sm,
  },
  logoWrap: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.lg,
  },
  footerActions: {
    gap: SPACING.lg,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  linkMuted: {
    fontSize: 14,
    fontWeight: '500',
  },
  linkAccent: {
    fontSize: 14,
    fontWeight: '700',
  },
});
