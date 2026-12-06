import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  BookOpen,
  Lock,
  Mail,
  User as UserIcon,
} from 'lucide-react-native';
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
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import {
  RegisterFieldErrors,
  validateEmail,
  validateFullName,
  validatePassword,
  validateProgram,
  validateRegisterForm,
  validateSemester,
} from '@/features/auth/utils/validation';
import { UNIPAMPLONA_PROGRAMS } from '@/features/profile/types';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { FormField } from '@/shared/components/FormField';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { SemesterPicker } from '@/shared/components/SemesterPicker';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export default function RegisterScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const signUp = useAuthStore((s) => s.signUp);
  const isBusy = useAuthStore((s) => s.isBusy);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [program, setProgram] = useState('');
  const [semester, setSemester] = useState<number>(1);
  const [errors, setErrors] = useState<RegisterFieldErrors>({});
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const shakeX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerShake = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
      () => {}
    );
    shakeX.value = withSequence(
      withTiming(-8, { duration: 55 }),
      withTiming(8, { duration: 55 }),
      withTiming(-6, { duration: 55 }),
      withTiming(6, { duration: 55 }),
      withTiming(0, { duration: 55 })
    );
  };

  const handleSubmit = async () => {
    setBanner(null);
    const nextErrors = validateRegisterForm({
      fullName,
      email,
      password,
      program,
      semester,
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setBanner({
        type: 'error',
        message: 'Completa correctamente todos los campos resaltados.',
      });
      triggerShake();
      return;
    }

    const result = await signUp({
      fullName,
      email,
      password,
      program,
      semester,
    });

    if (!result.ok) {
      setBanner({
        type: 'error',
        message: result.error ?? 'No se pudo completar el registro.',
      });
      triggerShake();
      return;
    }

    if (result.needsEmailConfirmation) {
      setBanner({
        type: 'success',
        message:
          '¡Cuenta creada! Revisa tu correo para confirmar e inicia sesión.',
      });
      return;
    }

    setBanner({
      type: 'success',
      message: '¡Cuenta creada con éxito! Redirigiendo a tu perfil...',
    });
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
          entering={FadeInDown.duration(320)}
          style={styles.headerBlock}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            Crea tu cuenta estudiantil
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Configura tu identidad académica en Student Life en menos de un
            minuto.
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shakeStyle,
          ]}
        >
          {banner && (
            <FeedbackBanner type={banner.type} message={banner.message} />
          )}

          <FormField
            label="Nombre completo"
            placeholder="Ej. Laura Camila Mendoza"
            autoCapitalize="words"
            value={fullName}
            onChangeText={(value) => {
              setFullName(value);
              setErrors((prev) => ({
                ...prev,
                fullName: validateFullName(value),
              }));
            }}
            error={errors.fullName}
            leftIcon={<UserIcon size={18} color={colors.textSecondary} />}
          />

          <FormField
            label="Correo electrónico"
            placeholder="nombre@unipamplona.edu.co"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
            }}
            error={errors.email}
            leftIcon={<Mail size={18} color={colors.textSecondary} />}
          />

          <FormField
            label="Contraseña"
            placeholder="Mínimo 6 caracteres"
            isPassword
            autoCapitalize="none"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setErrors((prev) => ({
                ...prev,
                password: validatePassword(value),
              }));
            }}
            error={errors.password}
            helperText="Usa al menos 6 caracteres para proteger tu cuenta."
            leftIcon={<Lock size={18} color={colors.textSecondary} />}
          />

          <FormField
            label="Programa / Carrera"
            placeholder="Ej. Ingeniería de Sistemas"
            autoCapitalize="words"
            value={program}
            onChangeText={(value) => {
              setProgram(value);
              setErrors((prev) => ({
                ...prev,
                program: validateProgram(value),
              }));
            }}
            error={errors.program}
            leftIcon={<BookOpen size={18} color={colors.textSecondary} />}
          />

          <View style={styles.chipsWrap}>
            {UNIPAMPLONA_PROGRAMS.slice(0, 4).map((item) => {
              const active = program.trim().toLowerCase() === item.toLowerCase();
              return (
                <Pressable
                  key={item}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setProgram(item);
                    setErrors((prev) => ({ ...prev, program: undefined }));
                  }}
                  style={[
                    styles.programChip,
                    {
                      backgroundColor: active
                        ? colors.accentSoft
                        : colors.surfaceSecondary,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.programChipText,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <SemesterPicker
            value={semester}
            onChange={(next) => {
              setSemester(next);
              setErrors((prev) => ({
                ...prev,
                semester: validateSemester(next),
              }));
            }}
            error={errors.semester}
          />
        </Animated.View>

        <View style={styles.footerActions}>
          <PrimaryButton
            title="Crear cuenta"
            onPress={handleSubmit}
            loading={isBusy}
          />

          <Pressable
            onPress={() => router.replace('/(auth)/login')}
            style={styles.linkRow}
            accessibilityRole="button"
          >
            <Text style={[styles.linkMuted, { color: colors.textSecondary }]}>
              ¿Ya tienes una cuenta?{' '}
            </Text>
            <Text style={[styles.linkAccent, { color: colors.primary }]}>
              Iniciar sesión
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
    gap: SPACING.lg,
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
    gap: 6,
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
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: -SPACING.sm,
  },
  programChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  programChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footerActions: {
    gap: SPACING.md,
    marginTop: SPACING.xs,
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
