import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  GraduationCap,
  PieChart,
  Plus,
  Sparkles,
  Wallet,
} from 'lucide-react-native';
import React from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AcademicEventCard } from '@/features/academic/components/AcademicEventCard';
import { EmptyAcademicState } from '@/features/academic/components/EmptyAcademicState';
import { useAcademicEvents } from '@/features/academic/hooks/useAcademicEvents';
import { AcademicEvent } from '@/features/academic/types/academic.types';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useFinance } from '@/features/finance/hooks/useFinance';
import { useFinanceReports } from '@/features/finance/hooks/useFinanceReports';
import { formatCOP } from '@/features/finance/utils/currency-format';
import { AVATAR_OPTIONS } from '@/features/profile/types';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

function getFirstName(fullName?: string | null): string {
  if (!fullName) return 'Estudiante';
  const first = fullName.trim().split(/\s+/)[0];
  return first || 'Estudiante';
}

export default function HomeScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const {
    metrics,
    isLoading,
    error,
    refresh,
    toggleComplete,
  } = useAcademicEvents();
  const { refresh: refreshFinance } = useFinance();
  const { report: monthFinance } = useFinanceReports('mes');

  const rawName =
    profile?.full_name ??
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : 'Estudiante');
  const firstName = getFirstName(rawName);
  const program =
    profile?.program ??
    (typeof user?.user_metadata?.program === 'string'
      ? user.user_metadata.program
      : 'Universidad de Pamplona');
  const semester =
    profile?.semester ?? (Number(user?.user_metadata?.semester) || 1);
  const avatarId = profile?.avatar_id ?? 'avatar_1';
  const avatar =
    AVATAR_OPTIONS.find((item) => item.id === avatarId) ?? AVATAR_OPTIONS[0];

  const handleOpenCreate = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push('/(app)/activity-form');
  };

  const handleOpenEvent = (event: AcademicEvent) => {
    router.push({
      pathname: '/(app)/activity-form',
      params: { id: event.id },
    });
  };

  const todayProgress =
    metrics.todayTotalCount > 0
      ? Math.round((metrics.todayCompletedCount / metrics.todayTotalCount) * 100)
      : metrics.overallCompletionPercent;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + SPACING.md,
            paddingBottom: 100,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              refresh();
              refreshFinance();
            }}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.push('/(app)/(tabs)/profile')}
            style={styles.greetingRow}
            accessibilityRole="button"
            accessibilityLabel="Ir a mi perfil"
          >
            <View
              style={[
                styles.avatarBadge,
                { backgroundColor: colors.accentSoft, borderColor: avatar.tint },
              ]}
            >
              <Text style={styles.avatarEmoji}>{avatar.emoji}</Text>
            </View>
            <View style={styles.greetingText}>
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                STUDENT LIFE · SEM. {semester}
              </Text>
              <Text
                style={[styles.greetingTitle, { color: colors.text }]}
                numberOfLines={1}
              >
                Hola, {firstName}
              </Text>
              <Text
                style={[styles.greetingSub, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {program}
              </Text>
            </View>
          </Pressable>

          <ThemeToggle compact />
        </View>

        {error ? <FeedbackBanner type="error" message={error} /> : null}

        <Animated.View
          entering={FadeInDown.duration(320)}
          style={[
            styles.heroCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.heroHeader}>
            <View
              style={[
                styles.heroTag,
                { backgroundColor: colors.accentSoft },
              ]}
            >
              <Sparkles size={13} color={colors.primary} />
              <Text style={[styles.heroTagText, { color: colors.primary }]}>
                Progreso académico
              </Text>
            </View>
            <Text style={[styles.percentText, { color: colors.primary }]}>
              {todayProgress}%
            </Text>
          </View>

          <Text style={[styles.heroHeadline, { color: colors.text }]}>
            {metrics.todayTotalCount > 0
              ? `${metrics.todayCompletedCount} de ${metrics.todayTotalCount} actividades completadas hoy`
              : metrics.pendingCount > 0
                ? `Tienes ${metrics.pendingCount} ${metrics.pendingCount === 1 ? 'actividad pendiente' : 'actividades pendientes'}`
                : 'Todo al día en tu agenda universitaria'}
          </Text>

          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${Math.max(4, todayProgress)}%`,
                },
              ]}
            />
          </View>

          <View style={styles.statsRow}>
            <View
              style={[
                styles.statBox,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <CalendarClock size={16} color={colors.primary} />
              <Text style={[styles.statNumber, { color: colors.text }]}>
                {metrics.pendingCount}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Pendientes
              </Text>
            </View>

            <View
              style={[
                styles.statBox,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <CheckCircle2 size={16} color={colors.success} />
              <Text style={[styles.statNumber, { color: colors.text }]}>
                {metrics.completedCount}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Completadas
              </Text>
            </View>

            <View
              style={[
                styles.statBox,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <GraduationCap size={16} color={colors.error} />
              <Text style={[styles.statNumber, { color: colors.text }]}>
                {metrics.examsSoonCount}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Exámenes 7d
              </Text>
            </View>
          </View>
        </Animated.View>

        <View
          style={[
            styles.financeCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.financeTopRow}>
            <View style={styles.financeTitleRow}>
              <View
                style={[
                  styles.financeIconBox,
                  { backgroundColor: colors.accentSoft },
                ]}
              >
                <Wallet size={16} color={colors.primary} />
              </View>
              <View style={styles.financeTextCol}>
                <Text
                  style={[styles.financeEyebrow, { color: colors.primary }]}
                  numberOfLines={1}
                >
                  RESUMEN DEL MES
                </Text>
                <Text
                  style={[
                    styles.financeBalance,
                    {
                      color:
                        monthFinance.balance < 0 ? colors.error : colors.text,
                    },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatCOP(monthFinance.balance)}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => router.push('/(app)/finance-reports')}
              style={[
                styles.reportChip,
                {
                  backgroundColor: colors.accentSoft,
                  borderColor: colors.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Ver reportes financieros"
            >
              <PieChart size={14} color={colors.primary} />
              <Text style={[styles.reportChipText, { color: colors.primary }]}>
                Reportes
              </Text>
            </Pressable>
          </View>

          <View style={styles.financeMetaRow}>
            <Text style={[styles.financeMetaText, { color: colors.success }]}>
              Ingresos: {formatCOP(monthFinance.totalIncome)}
            </Text>
            <Text style={[styles.financeMetaText, { color: colors.error }]}>
              Gastos: {formatCOP(monthFinance.totalExpenses)}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Próximas entregas urgentes
          </Text>
          <Pressable
            onPress={() => router.push('/(app)/(tabs)/academic')}
            hitSlop={8}
            style={styles.seeAllBtn}
            accessibilityRole="button"
          >
            <Text style={[styles.seeAllText, { color: colors.primary }]}>
              Ver todas
            </Text>
            <ArrowRight size={15} color={colors.primary} />
          </Pressable>
        </View>

        {metrics.urgentUpcomingEvents.length > 0 ? (
          <View style={styles.listStack}>
            {metrics.urgentUpcomingEvents.map((item) => (
              <AcademicEventCard
                key={item.id}
                event={item}
                onToggleComplete={toggleComplete}
                onPress={handleOpenEvent}
              />
            ))}
          </View>
        ) : (
          <EmptyAcademicState
            title="Sin entregas pendientes"
            subtitle="Agrega tu primera tarea, clase o examen para organizar tu semana y activar recordatorios."
            actionLabel="Agregar actividad"
            onAction={handleOpenCreate}
          />
        )}
      </ScrollView>

      {metrics.urgentUpcomingEvents.length > 0 ? (
        <Pressable
          onPress={handleOpenCreate}
          accessibilityRole="button"
          accessibilityLabel="Crear nueva actividad académica"
          style={({ pressed }) => [
            styles.fab,
            {
              backgroundColor: colors.primary,
              shadowColor: colors.shadowColor,
              bottom: SPACING.lg,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}
        >
          <Plus size={26} color="#FFFFFF" strokeWidth={2.6} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  greetingRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  avatarBadge: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 22,
  },
  greetingText: {
    flex: 1,
    gap: 1,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  greetingTitle: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  greetingSub: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  heroCard: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.md,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  heroTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
  percentText: {
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  heroHeadline: {
    fontSize: 16.5,
    fontWeight: '700',
    lineHeight: 22,
  },
  progressTrack: {
    height: 10,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: 4,
  },
  statBox: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  financeCard: {
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.md,
  },
  financeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  financeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
    minWidth: 0,
  },
  financeTextCol: {
    flex: 1,
    minWidth: 0,
  },
  financeIconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  financeEyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  financeBalance: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  reportChip: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    minHeight: 36,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  reportChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  financeMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  financeMetaText: {
    fontSize: 12.5,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 36,
  },
  seeAllText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  listStack: {
    gap: SPACING.md,
  },
  fab: {
    position: 'absolute',
    right: SPACING.xl,
    width: 58,
    height: 58,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
});
