import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import { DateTimeField } from '@/features/academic/components/DateTimeField';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { CategoryPicker } from '@/features/finance/components/CategoryPicker';
import { useFinanceStore } from '@/features/finance/store/useFinanceStore';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TransactionType,
} from '@/features/finance/types/finance.types';
import {
  formatAmountInputDisplay,
  parseAmountInput,
} from '@/features/finance/utils/currency-format';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { FormField } from '@/shared/components/FormField';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export default function TransactionFormScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; type?: TransactionType }>();

  const userId = useAuthStore((s) => s.user?.id ?? null);
  const transactions = useFinanceStore((s) => s.transactions);
  const isSubmitting = useFinanceStore((s) => s.isSubmitting);
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const editTransaction = useFinanceStore((s) => s.editTransaction);
  const removeTransaction = useFinanceStore((s) => s.removeTransaction);

  const editingTx = useMemo(
    () => (params.id ? transactions.find((t) => t.id === params.id) : undefined),
    [transactions, params.id]
  );
  const isEditing = Boolean(editingTx);

  const initialType: TransactionType =
    editingTx?.type ?? (params.type === 'ingreso' ? 'ingreso' : 'gasto');

  const [type, setType] = useState<TransactionType>(initialType);
  const [amountDisplay, setAmountDisplay] = useState<string>(() =>
    editingTx ? formatAmountInputDisplay(String(Math.round(editingTx.amount))) : ''
  );
  const [description, setDescription] = useState<string>(
    editingTx?.description ?? ''
  );
  const [category, setCategory] = useState<string>(
    editingTx?.category ??
      (initialType === 'ingreso'
        ? INCOME_CATEGORIES[0].id
        : EXPENSE_CATEGORIES[0].id)
  );
  const [txDate, setTxDate] = useState<Date>(() =>
    editingTx ? new Date(editingTx.transaction_date) : new Date()
  );

  const [amountError, setAmountError] = useState<string | undefined>(undefined);
  const [descError, setDescError] = useState<string | undefined>(undefined);
  const [categoryError, setCategoryError] = useState<string | undefined>(
    undefined
  );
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

  const handleSwitchType = (nextType: TransactionType) => {
    if (nextType === type) return;
    Haptics.selectionAsync().catch(() => {});
    setType(nextType);
    setCategory(
      nextType === 'ingreso'
        ? INCOME_CATEGORIES[0].id
        : EXPENSE_CATEGORIES[0].id
    );
    setCategoryError(undefined);
  };

  const validateAmount = (display: string): string | undefined => {
    const val = parseAmountInput(display);
    if (val <= 0) return 'El valor debe ser mayor que cero.';
    return undefined;
  };

  const validateDescription = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) return 'La descripción es obligatoria.';
    if (trimmed.length < 2) return 'Ingresa al menos 2 caracteres.';
    return undefined;
  };

  const handleSave = async () => {
    setBanner(null);
    const nextAmountErr = validateAmount(amountDisplay);
    const nextDescErr = validateDescription(description);
    const nextCatErr = !category ? 'Selecciona una categoría.' : undefined;

    if (nextAmountErr || nextDescErr || nextCatErr) {
      setAmountError(nextAmountErr);
      setDescError(nextDescErr);
      setCategoryError(nextCatErr);
      setBanner({
        type: 'error',
        message: 'Revisa los campos obligatorios antes de guardar.',
      });
      triggerShake();
      return;
    }

    if (!userId) {
      setBanner({
        type: 'error',
        message: 'Debes tener una sesión activa.',
      });
      return;
    }

    const numericAmount = parseAmountInput(amountDisplay);
    const payload = {
      type,
      amount: numericAmount,
      category,
      description: description.trim(),
      transaction_date: txDate.toISOString(),
    };

    const res = editingTx
      ? await editTransaction(userId, editingTx.id, payload)
      : await addTransaction(userId, payload);

    if (!res.ok) {
      setBanner({
        type: 'error',
        message: res.error ?? 'No se pudo guardar el movimiento.',
      });
      triggerShake();
      return;
    }

    router.back();
  };

  const handleDelete = () => {
    if (!userId || !editingTx) return;
    const performDelete = async () => {
      const res = await removeTransaction(userId, editingTx.id);
      if (!res.ok) {
        setBanner({
          type: 'error',
          message: res.error ?? 'No se pudo eliminar el movimiento.',
        });
        return;
      }
      router.back();
    };

    if (Platform.OS === 'web') {
      performDelete();
      return;
    }

    Alert.alert(
      'Eliminar movimiento',
      `¿Seguro que deseas eliminar "${editingTx.description}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: performDelete },
      ]
    );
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
              {isEditing ? 'EDITAR MOVIMIENTO' : 'NUEVO MOVIMIENTO'}
            </Text>
            <Text style={[styles.screenTitle, { color: colors.text }]}>
              {isEditing
                ? 'Actualizar registro'
                : type === 'ingreso'
                  ? 'Registrar ingreso'
                  : 'Registrar gasto'}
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

          <View
            style={[
              styles.typeToggle,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
              },
            ]}
          >
            <Pressable
              onPress={() => handleSwitchType('ingreso')}
              style={[
                styles.typeBtn,
                type === 'ingreso'
                  ? { backgroundColor: colors.success }
                  : undefined,
              ]}
            >
              <ArrowDownLeft
                size={16}
                color={type === 'ingreso' ? '#FFFFFF' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.typeBtnText,
                  {
                    color:
                      type === 'ingreso' ? '#FFFFFF' : colors.textSecondary,
                  },
                ]}
              >
                Ingreso
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleSwitchType('gasto')}
              style={[
                styles.typeBtn,
                type === 'gasto'
                  ? { backgroundColor: colors.error }
                  : undefined,
              ]}
            >
              <ArrowUpRight
                size={16}
                color={type === 'gasto' ? '#FFFFFF' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.typeBtnText,
                  {
                    color: type === 'gasto' ? '#FFFFFF' : colors.textSecondary,
                  },
                ]}
              >
                Gasto
              </Text>
            </Pressable>
          </View>

          <View style={styles.amountWrapper}>
            <Text style={[styles.label, { color: colors.text }]}>
              Valor (COP)
            </Text>
            <View
              style={[
                styles.amountBox,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: amountError ? colors.error : colors.border,
                  borderWidth: amountError ? 1.5 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.currencyPrefix,
                  {
                    color: type === 'ingreso' ? colors.success : colors.error,
                  },
                ]}
              >
                $
              </Text>
              <TextInput
                value={amountDisplay}
                onChangeText={(raw) => {
                  const formatted = formatAmountInputDisplay(raw);
                  setAmountDisplay(formatted);
                  if (amountError) {
                    setAmountError(validateAmount(formatted));
                  }
                }}
                placeholder="0"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                style={[styles.amountInput, { color: colors.text }]}
              />
            </View>
            {amountError ? (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {amountError}
              </Text>
            ) : null}
          </View>

          <FormField
            label="Descripción"
            placeholder={
              type === 'ingreso'
                ? 'Ej. Mesada de diciembre / Monitoría'
                : 'Ej. Almuerzo cafetería / Fotocopias'
            }
            value={description}
            onChangeText={(val) => {
              setDescription(val);
              if (descError) setDescError(validateDescription(val));
            }}
            error={descError}
            leftIcon={<FileText size={18} color={colors.textSecondary} />}
          />

          <CategoryPicker
            type={type}
            value={category}
            onChange={(cat) => {
              setCategory(cat);
              setCategoryError(undefined);
            }}
            error={categoryError}
          />

          <DateTimeField value={txDate} onChange={setTxDate} />
        </Animated.View>

        <View style={styles.actions}>
          <PrimaryButton
            title={
              isEditing
                ? 'Guardar cambios'
                : type === 'ingreso'
                  ? 'Guardar ingreso'
                  : 'Guardar gasto'
            }
            onPress={handleSave}
            loading={isSubmitting}
          />

          {isEditing ? (
            <PrimaryButton
              title="Eliminar movimiento"
              variant="danger"
              onPress={handleDelete}
              disabled={isSubmitting}
              icon={<Trash2 size={18} color={colors.error} />}
            />
          ) : null}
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
    gap: SPACING.lg,
  },
  typeToggle: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 4,
  },
  typeBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  typeBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  amountWrapper: {
    gap: 6,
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
    fontSize: 26,
    fontWeight: '800',
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    paddingVertical: SPACING.sm,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  actions: {
    gap: SPACING.md,
  },
});
