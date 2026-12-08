import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Target, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useFinanceStore } from '@/features/finance/store/useFinanceStore';
import {
  BUDGET_PERIOD_OPTIONS,
  BudgetPeriod,
} from '@/features/finance/types/finance.types';
import {
  formatAmountInputDisplay,
  formatCOP,
  parseAmountInput,
} from '@/features/finance/utils/currency-format';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

const PRESET_LIMITS = [100000, 250000, 500000, 1000000];

export default function BudgetFormScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const userId = useAuthStore((s) => s.user?.id ?? null);
  const budget = useFinanceStore((s) => s.budget);
  const isSubmitting = useFinanceStore((s) => s.isSubmitting);
  const saveBudget = useFinanceStore((s) => s.saveBudget);

  const [limitDisplay, setLimitDisplay] = useState<string>(() =>
    budget ? formatAmountInputDisplay(String(Math.round(budget.limit_amount))) : ''
  );
  const [period, setPeriod] = useState<BudgetPeriod>(
    budget?.period ?? 'mensual'
  );
  const [limitError, setLimitError] = useState<string | undefined>(undefined);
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

  const handleSave = async () => {
    setBanner(null);
    const amount = parseAmountInput(limitDisplay);
    if (amount <= 0) {
      setLimitError('El monto límite debe ser mayor que cero.');
      setBanner({
        type: 'error',
        message: 'Ingresa un monto límite válido para tu presupuesto.',
      });
      triggerShake();
      return;
    }

    if (!userId) {
      setBanner({ type: 'error', message: 'Sesión no disponible.' });
      return;
    }

    const res = await saveBudget(userId, {
      limit_amount: amount,
      period,
    });

    if (!res.ok) {
      setBanner({
        type: 'error',
        message: res.error ?? 'No se pudo guardar el presupuesto.',
      });
      triggerShake();
      return;
    }

    router.back();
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
            paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.xl,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              META DE GASTO
            </Text>
            <Text style={[styles.screenTitle, { color: colors.text }]}>
              Establecer presupuesto
            </Text>
          </View>

          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Cerrar formulario"
            style={[
              styles.closeBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <X size={20} color={colors.text} />
          </Pressable>
        </View>

        <Animated.View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shakeStyle,
          ]}
        >
          {banner ? (
            <FeedbackBanner type={banner.type} message={banner.message} />
          ) : null}

          <View style={styles.amountWrapper}>
            <Text style={[styles.label, { color: colors.text }]}>
              Monto límite (COP)
            </Text>
            <View
              style={[
                styles.amountBox,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: limitError ? colors.error : colors.border,
                  borderWidth: limitError ? 1.5 : 1,
                },
              ]}
            >
              <Target size={20} color={colors.primary} />
              <Text style={[styles.currencyPrefix, { color: colors.primary }]}>
                $
              </Text>
              <TextInput
                value={limitDisplay}
                onChangeText={(raw) => {
                  const formatted = formatAmountInputDisplay(raw);
                  setLimitDisplay(formatted);
                  if (limitError) {
                    setLimitError(
                      parseAmountInput(formatted) <= 0
                        ? 'El monto límite debe ser mayor que cero.'
                        : undefined
                    );
                  }
                }}
                placeholder="500.000"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                style={[styles.amountInput, { color: colors.text }]}
              />
            </View>
            {limitError ? (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {limitError}
              </Text>
            ) : null}

            <View style={styles.presetsRow}>
              {PRESET_LIMITS.map((preset) => {
                const active = parseAmountInput(limitDisplay) === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setLimitDisplay(formatAmountInputDisplay(String(preset)));
                      setLimitError(undefined);
                    }}
                    style={[
                      styles.presetChip,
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
                        styles.presetText,
                        {
                          color: active
                            ? colors.primary
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {formatCOP(preset)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.periodGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              Periodo del presupuesto
            </Text>
            <View style={styles.periodList}>
              {BUDGET_PERIOD_OPTIONS.map((opt) => {
                const selected = period === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setPeriod(opt.value);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[
                      styles.periodCard,
                      {
                        backgroundColor: selected
                          ? colors.accentSoft
                          : colors.surfaceSecondary,
                        borderColor: selected ? colors.primary : colors.border,
                        borderWidth: selected ? 1.5 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.periodTitle,
                        { color: selected ? colors.primary : colors.text },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    <Text
                      style={[
                        styles.periodDesc,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {opt.description}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Animated.View>

        <PrimaryButton
          title="Guardar presupuesto"
          onPress={handleSave}
          loading={isSubmitting}
        />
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
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.xl,
  },
  amountWrapper: {
    gap: SPACING.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  amountBox: {
    minHeight: 62,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  currencyPrefix: {
    fontSize: 24,
    fontWeight: '800',
  },
  amountInput: {
    flex: 1,
    fontSize: 26,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    paddingVertical: SPACING.sm,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  presetChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  periodGroup: {
    gap: SPACING.sm,
  },
  periodList: {
    gap: SPACING.sm,
  },
  periodCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: 2,
  },
  periodTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  periodDesc: {
    fontSize: 12.5,
  },
});
