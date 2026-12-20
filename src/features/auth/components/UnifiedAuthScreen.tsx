import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import {
  ArrowLeft,
  BookOpen,
  Lock,
  Mail,
  Sparkles,
  User as UserIcon,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import {
  LoginFieldErrors,
  RegisterFieldErrors,
  validateEmail,
  validateFullName,
  validateLoginForm,
  validatePassword,
  validateProgram,
  validateRegisterForm,
  validateSemester,
} from '@/features/auth/utils/validation';
import { UNIPAMPLONA_PROGRAMS } from '@/features/profile/types';
import {
  AnimatedWaveHeader,
  DiagonalWaveSweep,
} from '@/shared/components/AnimatedWaveHeader';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { FormField } from '@/shared/components/FormField';
import {
  EASE_IN_OUT,
  EASE_OUT,
  PressScale,
  RevealBlock,
} from '@/shared/components/MotionPrimitives';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { SemesterPicker } from '@/shared/components/SemesterPicker';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export type AuthMode = 'welcome' | 'login' | 'register';

interface UnifiedAuthScreenProps {
  initialMode?: AuthMode;
  playIntroSplash?: boolean;
}

export function UnifiedAuthScreen({
  initialMode = 'welcome',
  playIntroSplash = true,
}: UnifiedAuthScreenProps) {
  const colors = useThemeStore((s) => s.colors);
  const modeTheme = useThemeStore((s) => s.mode);
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { height: winHeight } = useWindowDimensions();

  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);
  const isBusy = useAuthStore((s) => s.isBusy);

  const [authMode, setAuthMode] = useState<AuthMode>(initialMode);
  const [showSplashOverlay, setShowSplashOverlay] = useState(
    playIntroSplash && !reduced
  );
  const switchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const splashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Shared animation values (GPU transforms + opacity only)
  const introProgress = useSharedValue(playIntroSplash && !reduced ? 0 : 1);
  const morphProgress = useSharedValue(initialMode === 'register' ? 1 : 0);
  const sweepProgress = useSharedValue(0);
  const contentFade = useSharedValue(playIntroSplash && !reduced ? 0 : 1);
  const shakeX = useSharedValue(0);

  // Form states preserved from original Login & Register screens
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [program, setProgram] = useState('');
  const [semester, setSemester] = useState<number>(1);
  const [loginErrors, setLoginErrors] = useState<LoginFieldErrors>({});
  const [registerErrors, setRegisterErrors] = useState<RegisterFieldErrors>({});
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!playIntroSplash || reduced) {
      introProgress.set(1);
      contentFade.set(1);
      setShowSplashOverlay(false);
      return;
    }

    // Hero splash-to-header shared-element glide inspired by reference video
    introProgress.set(
      withDelay(
        260,
        withTiming(1, { duration: 680, easing: EASE_OUT })
      )
    );
    contentFade.set(
      withDelay(
        480,
        withTiming(1, { duration: 420, easing: EASE_OUT })
      )
    );
    splashTimerRef.current = setTimeout(() => {
      setShowSplashOverlay(false);
    }, 1020);

    return () => {
      if (splashTimerRef.current) clearTimeout(splashTimerRef.current);
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, [contentFade, introProgress, playIntroSplash, reduced]);

  const switchMode = useCallback(
    (nextMode: AuthMode) => {
      if (nextMode === authMode) return;
      Haptics.selectionAsync().catch(() => {});
      setBanner(null);
      setLoginErrors({});
      setRegisterErrors({});

      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);

      if (reduced) {
        setAuthMode(nextMode);
        morphProgress.set(nextMode === 'register' ? 1 : 0);
        return;
      }

      // Diagonal blue wave sweep rolls over viewport; content swaps at midpoint
      sweepProgress.set(0);
      sweepProgress.set(
        withTiming(1, { duration: 540, easing: EASE_IN_OUT })
      );
      morphProgress.set(
        withTiming(nextMode === 'register' ? 1 : 0, {
          duration: 500,
          easing: EASE_IN_OUT,
        })
      );
      contentFade.set(
        withSequence(
          withTiming(0, { duration: 170, easing: EASE_OUT }),
          withDelay(
            130,
            withTiming(1, { duration: 280, easing: EASE_OUT })
          )
        )
      );

      switchTimerRef.current = setTimeout(() => {
        setAuthMode(nextMode);
      }, 240);
    },
    [authMode, contentFade, morphProgress, reduced, sweepProgress]
  );

  const triggerShake = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
      () => {}
    );
    if (reduced) return;
    shakeX.set(
      withSequence(
        withTiming(-8, { duration: 55 }),
        withTiming(8, { duration: 55 }),
        withTiming(-6, { duration: 55 }),
        withTiming(6, { duration: 55 }),
        withTiming(0, { duration: 55 })
      )
    );
  };

  const handleLoginSubmit = async () => {
    setBanner(null);
    const nextErrors = validateLoginForm({ email, password });
    if (Object.keys(nextErrors).length > 0) {
      setLoginErrors(nextErrors);
      setBanner({
        type: 'error',
        message: 'Revisa los campos obligatorios antes de continuar.',
      });
      triggerShake();
      return;
    }

    const result = await signIn(email, password);
    if (!result.ok) {
      setBanner({
        type: 'error',
        message: result.error ?? 'No pudimos iniciar sesión.',
      });
      triggerShake();
    }
  };

  const handleRegisterSubmit = async () => {
    setBanner(null);
    const nextErrors = validateRegisterForm({
      fullName,
      email,
      password,
      program,
      semester,
    });

    if (Object.keys(nextErrors).length > 0) {
      setRegisterErrors(nextErrors);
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

  // Animated styles
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.get() }],
  }));

  const bodyAnimStyle = useAnimatedStyle(() => {
    const f = contentFade.get();
    return {
      opacity: f,
      transform: reduced ? [] : [{ translateY: (1 - f) * 14 }],
    };
  });

  // Shared-element splash logo gliding from center to top-left header
  const splashBackdropStyle = useAnimatedStyle(() => {
    const p = introProgress.get();
    return {
      opacity: interpolate(p, [0, 0.55, 1], [1, 0.85, 0]),
    };
  });

  const splashLogoStyle = useAnimatedStyle(() => {
    const p = introProgress.get();
    const startY = Math.max(120, winHeight * 0.28);
    const translateY = interpolate(p, [0, 1], [startY, 0]);
    const translateX = interpolate(p, [0, 1], [0, -110]);
    const scale = interpolate(p, [0, 1], [1.45, 0.58]);
    const opacity = interpolate(p, [0, 0.72, 1], [1, 0.9, 0]);
    return {
      opacity,
      transform: [{ translateY }, { translateX }, { scale }],
    };
  });

  const waveHeaderHeight =
    authMode === 'welcome' ? 230 : authMode === 'login' ? 200 : 168;

  const isDark = modeTheme === 'dark';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Living multi-layer organic wave curtain */}
      <AnimatedWaveHeader
        height={waveHeaderHeight}
        variant="hero"
        morphProgress={morphProgress}
        introProgress={introProgress}
      />

      {/* Diagonal wave curtain sweep on Login <-> Register <-> Welcome */}
      <DiagonalWaveSweep sweepProgress={sweepProgress} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: insets.top + SPACING.md,
              paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.xl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.responsiveColumn}>
            {/* Top Bar perched over the curved wave header */}
            <View style={styles.topBar}>
              {authMode === 'welcome' ? (
                <View style={styles.brandBadge}>
                  <Sparkles size={14} color="#FFFFFF" />
                  <Text style={styles.brandText}>Unipamplona</Text>
                </View>
              ) : (
                <PressScale
                  onPress={() =>
                    switchMode(authMode === 'register' ? 'login' : 'welcome')
                  }
                  hitSlop={10}
                  haptic
                  accessibilityRole="button"
                  accessibilityLabel="Volver"
                  style={styles.backBtn}
                >
                  <ArrowLeft size={20} color="#FFFFFF" />
                </PressScale>
              )}

              <View
                style={[
                  styles.themeWrap,
                  {
                    backgroundColor: isDark
                      ? 'rgba(15, 23, 42, 0.45)'
                      : 'rgba(255, 255, 255, 0.22)',
                  },
                ]}
              >
                <ThemeToggle compact />
              </View>
            </View>

            {/* Shared brand identity perched inside the sculpted wave crest */}
            <Animated.View style={[styles.waveHeroRow, bodyAnimStyle]}>
              <View style={styles.headerLogoWrap}>
                <Image
                  source={require('../../../../assets/icon.png')}
                  style={styles.headerLogo}
                  contentFit="cover"
                />
              </View>
              <View style={styles.waveHeroCopy}>
                <Text style={styles.waveEyebrow}>STUDENT LIFE</Text>
                <Text style={styles.waveTitle}>
                  {authMode === 'welcome'
                    ? 'Tu vida universitaria'
                    : authMode === 'login'
                      ? 'Bienvenido de vuelta'
                      : 'Crea tu cuenta'}
                </Text>
              </View>
            </Animated.View>

            {/* Main morphing content body */}
            <Animated.View style={[styles.bodyStack, bodyAnimStyle]}>
              {authMode === 'welcome' ? (
                <>
                  <RevealBlock delay={60} distance={18}>
                    <View
                      style={[
                        styles.heroCard,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Image
                        source={require('../../../../assets/onboarding-hero.png')}
                        style={styles.heroImage}
                        contentFit="cover"
                      />
                    </View>
                  </RevealBlock>

                  <RevealBlock delay={130} style={styles.copySection}>
                    <Text style={[styles.welcomeHeadline, { color: colors.text }]}>
                      Organiza tus clases, tareas y finanzas en equilibrio.
                    </Text>
                    <Text
                      style={[
                        styles.welcomeSubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Todo tu semestre en la Universidad de Pamplona, sincronizado
                      y protegido en tiempo real.
                    </Text>
                  </RevealBlock>

                  <RevealBlock delay={200} style={styles.actions}>
                    <PrimaryButton
                      title="Crear mi cuenta"
                      onPress={() => switchMode('register')}
                    />
                    <PrimaryButton
                      title="Ya tengo cuenta · Iniciar sesión"
                      variant="secondary"
                      onPress={() => switchMode('login')}
                    />
                  </RevealBlock>
                </>
              ) : null}

              {authMode === 'login' ? (
                <>
                  <Text
                    style={[styles.modeSubtitle, { color: colors.textSecondary }]}
                  >
                    Ingresa con tu cuenta para ver tu agenda, calendario y
                    finanzas del semestre.
                  </Text>

                  <Animated.View
                    style={[
                      styles.card,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        shadowColor: colors.shadowColor,
                      },
                      shakeStyle,
                    ]}
                  >
                    {banner && (
                      <FeedbackBanner
                        type={banner.type}
                        message={banner.message}
                      />
                    )}

                    <FormField
                      label="Correo electrónico"
                      placeholder="nombre@unipamplona.edu.co"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      value={email}
                      onChangeText={(value) => {
                        setEmail(value);
                        setBanner(null);
                        if (loginErrors.email) {
                          setLoginErrors((prev) => ({
                            ...prev,
                            email: validateEmail(value),
                          }));
                        }
                      }}
                      error={loginErrors.email}
                      leftIcon={
                        <Mail size={18} color={colors.textSecondary} />
                      }
                    />

                    <FormField
                      label="Contraseña"
                      placeholder="••••••••"
                      isPassword
                      autoCapitalize="none"
                      autoComplete="password"
                      value={password}
                      onChangeText={(value) => {
                        setPassword(value);
                        setBanner(null);
                        if (loginErrors.password) {
                          setLoginErrors((prev) => ({
                            ...prev,
                            password: value
                              ? undefined
                              : 'Ingresa tu contraseña.',
                          }));
                        }
                      }}
                      error={loginErrors.password}
                      leftIcon={
                        <Lock size={18} color={colors.textSecondary} />
                      }
                    />
                  </Animated.View>

                  <View style={styles.footerActions}>
                    <PrimaryButton
                      title="Iniciar sesión"
                      onPress={handleLoginSubmit}
                      loading={isBusy}
                    />

                    <Pressable
                      onPress={() => switchMode('register')}
                      style={styles.linkRow}
                      accessibilityRole="button"
                    >
                      <Text
                        style={[
                          styles.linkMuted,
                          { color: colors.textSecondary },
                        ]}
                      >
                        ¿Aún no tienes cuenta?{' '}
                      </Text>
                      <Text
                        style={[styles.linkAccent, { color: colors.primary }]}
                      >
                        Crear cuenta
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : null}

              {authMode === 'register' ? (
                <>
                  <Text
                    style={[styles.modeSubtitle, { color: colors.textSecondary }]}
                  >
                    Configura tu identidad académica en menos de un minuto.
                  </Text>

                  <Animated.View
                    style={[
                      styles.card,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        shadowColor: colors.shadowColor,
                      },
                      shakeStyle,
                    ]}
                  >
                    {banner && (
                      <FeedbackBanner
                        type={banner.type}
                        message={banner.message}
                      />
                    )}

                    <Animated.View entering={FadeInDown.delay(40).duration(240)}>
                      <FormField
                        label="Nombre completo"
                        placeholder="Ej. Laura Camila Mendoza"
                        autoCapitalize="words"
                        value={fullName}
                        onChangeText={(value) => {
                          setFullName(value);
                          setRegisterErrors((prev) => ({
                            ...prev,
                            fullName: validateFullName(value),
                          }));
                        }}
                        error={registerErrors.fullName}
                        leftIcon={
                          <UserIcon size={18} color={colors.textSecondary} />
                        }
                      />
                    </Animated.View>

                    <FormField
                      label="Correo electrónico"
                      placeholder="nombre@unipamplona.edu.co"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      value={email}
                      onChangeText={(value) => {
                        setEmail(value);
                        setRegisterErrors((prev) => ({
                          ...prev,
                          email: validateEmail(value),
                        }));
                      }}
                      error={registerErrors.email}
                      leftIcon={
                        <Mail size={18} color={colors.textSecondary} />
                      }
                    />

                    <FormField
                      label="Contraseña"
                      placeholder="Mínimo 6 caracteres"
                      isPassword
                      autoCapitalize="none"
                      value={password}
                      onChangeText={(value) => {
                        setPassword(value);
                        setRegisterErrors((prev) => ({
                          ...prev,
                          password: validatePassword(value),
                        }));
                      }}
                      error={registerErrors.password}
                      helperText="Usa al menos 6 caracteres para proteger tu cuenta."
                      leftIcon={
                        <Lock size={18} color={colors.textSecondary} />
                      }
                    />

                    <Animated.View
                      entering={FadeInDown.delay(80).duration(240)}
                      style={styles.programGroup}
                    >
                      <FormField
                        label="Programa / Carrera"
                        placeholder="Ej. Ingeniería de Sistemas"
                        autoCapitalize="words"
                        value={program}
                        onChangeText={(value) => {
                          setProgram(value);
                          setRegisterErrors((prev) => ({
                            ...prev,
                            program: validateProgram(value),
                          }));
                        }}
                        error={registerErrors.program}
                        leftIcon={
                          <BookOpen size={18} color={colors.textSecondary} />
                        }
                      />

                      <View style={styles.chipsWrap}>
                        {UNIPAMPLONA_PROGRAMS.slice(0, 4).map((item) => {
                          const active =
                            program.trim().toLowerCase() === item.toLowerCase();
                          return (
                            <PressScale
                              key={item}
                              haptic
                              onPress={() => {
                                setProgram(item);
                                setRegisterErrors((prev) => ({
                                  ...prev,
                                  program: undefined,
                                }));
                              }}
                              style={[
                                styles.programChip,
                                {
                                  backgroundColor: active
                                    ? colors.accentSoft
                                    : colors.surfaceSecondary,
                                  borderColor: active
                                    ? colors.primary
                                    : colors.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.programChipText,
                                  {
                                    color: active
                                      ? colors.primary
                                      : colors.textSecondary,
                                  },
                                ]}
                              >
                                {item}
                              </Text>
                            </PressScale>
                          );
                        })}
                      </View>
                    </Animated.View>

                    <Animated.View entering={FadeInDown.delay(120).duration(240)}>
                      <SemesterPicker
                        value={semester}
                        onChange={(next) => {
                          setSemester(next);
                          setRegisterErrors((prev) => ({
                            ...prev,
                            semester: validateSemester(next),
                          }));
                        }}
                        error={registerErrors.semester}
                      />
                    </Animated.View>
                  </Animated.View>

                  <View style={styles.footerActions}>
                    <PrimaryButton
                      title="Crear cuenta"
                      onPress={handleRegisterSubmit}
                      loading={isBusy}
                    />

                    <Pressable
                      onPress={() => switchMode('login')}
                      style={styles.linkRow}
                      accessibilityRole="button"
                    >
                      <Text
                        style={[
                          styles.linkMuted,
                          { color: colors.textSecondary },
                        ]}
                      >
                        ¿Ya tienes una cuenta?{' '}
                      </Text>
                      <Text
                        style={[styles.linkAccent, { color: colors.primary }]}
                      >
                        Iniciar sesión
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : null}
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Shared-element Splash -> Auth intro curtain */}
      {showSplashOverlay ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.splashCurtain,
            { backgroundColor: isDark ? '#0B1120' : '#2563EB' },
            splashBackdropStyle,
          ]}
        >
          <Animated.View style={[styles.splashLogoCenter, splashLogoStyle]}>
            <View style={styles.splashLogoFrame}>
              <Image
                source={require('../../../../assets/icon.png')}
                style={styles.headerLogo}
                contentFit="cover"
              />
            </View>
            <Text style={styles.splashBrand}>Student Life</Text>
          </Animated.View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
  },
  responsiveColumn: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    flexGrow: 1,
    gap: SPACING.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  brandText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeWrap: {
    borderRadius: RADIUS.full,
    padding: 2,
  },
  waveHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  headerLogoWrap: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  headerLogo: {
    width: '100%',
    height: '100%',
  },
  waveHeroCopy: {
    flex: 1,
    gap: 2,
  },
  waveEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: 'rgba(255, 255, 255, 0.88)',
  },
  waveTitle: {
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: '#FFFFFF',
  },
  bodyStack: {
    flexGrow: 1,
    gap: SPACING.lg,
    marginTop: SPACING.xs,
  },
  heroCard: {
    width: '100%',
    maxWidth: 320,
    aspectRatio: 1,
    alignSelf: 'center',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
    marginTop: SPACING.sm,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  copySection: {
    gap: SPACING.sm,
  },
  welcomeHeadline: {
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  modeSubtitle: {
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: SPACING.xs,
  },
  actions: {
    gap: SPACING.md,
    marginTop: 'auto',
    paddingTop: SPACING.sm,
  },
  card: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.lg,
    elevation: 2,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
  },
  programGroup: {
    gap: SPACING.sm,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  programChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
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
  splashCurtain: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    alignItems: 'center',
  },
  splashLogoCenter: {
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: 72,
  },
  splashLogoFrame: {
    width: 96,
    height: 96,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.65)',
    backgroundColor: '#FFFFFF',
  },
  splashBrand: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
});
