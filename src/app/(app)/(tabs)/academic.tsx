import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Plus, Search, X } from 'lucide-react-native';
import React, { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AcademicEventCard } from '@/features/academic/components/AcademicEventCard';
import { EmptyAcademicState } from '@/features/academic/components/EmptyAcademicState';
import { useAcademicEvents } from '@/features/academic/hooks/useAcademicEvents';
import {
  AcademicEvent,
  AcademicEventType,
  AcademicPriority,
  AcademicStatusFilter,
  EVENT_TYPE_META,
  PRIORITY_META,
} from '@/features/academic/types/academic.types';
import { AnimatedWaveHeader } from '@/shared/components/AnimatedWaveHeader';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

const STATUS_OPTIONS: Array<{ value: AcademicStatusFilter; label: string }> = [
  { value: 'todas', label: 'Todas' },
  { value: 'pendientes', label: 'Pendientes' },
  { value: 'completadas', label: 'Completadas' },
];

const PRIORITY_FILTERS: Array<{ value: AcademicPriority | 'todas'; label: string }> = [
  { value: 'todas', label: 'Cualquier prioridad' },
  { value: 'alta', label: `Prioridad ${PRIORITY_META.alta.label}` },
  { value: 'media', label: `Prioridad ${PRIORITY_META.media.label}` },
  { value: 'baja', label: `Prioridad ${PRIORITY_META.baja.label}` },
];

const TYPE_FILTERS: Array<{ value: AcademicEventType | 'todos'; label: string }> = [
  { value: 'todos', label: 'Todos los tipos' },
  { value: 'tarea', label: EVENT_TYPE_META.tarea.pluralLabel },
  { value: 'clase', label: EVENT_TYPE_META.clase.pluralLabel },
  { value: 'examen', label: EVENT_TYPE_META.examen.pluralLabel },
];

export default function AcademicScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    filteredEvents,
    metrics,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    typeFilter,
    setTypeFilter,
    refresh,
    toggleComplete,
  } = useAcademicEvents();

  const handleOpenCreate = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push('/(app)/activity-form');
  }, [router]);

  const handleOpenEdit = useCallback(
    (event: AcademicEvent) => {
      router.push({
        pathname: '/(app)/activity-form',
        params: { id: event.id },
      });
    },
    [router]
  );

  const renderItem = useCallback(
    ({ item }: { item: AcademicEvent }) => (
      <AcademicEventCard
        event={item}
        onToggleComplete={toggleComplete}
        onPress={handleOpenEdit}
      />
    ),
    [toggleComplete, handleOpenEdit]
  );

  const keyExtractor = useCallback((item: AcademicEvent) => item.id, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AnimatedWaveHeader height={116} variant="compact" />
      <View
        style={[
          styles.headerWrap,
          { paddingTop: insets.top + SPACING.md },
        ]}
      >
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              ORGANIZACIÓN ACADÉMICA
            </Text>
            <Text style={[styles.screenTitle, { color: colors.text }]}>
              Mis Actividades
            </Text>
          </View>

          <Pressable
            onPress={handleOpenCreate}
            accessibilityRole="button"
            accessibilityLabel="Nueva actividad"
            style={({ pressed }) => [
              styles.addPill,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Plus size={17} color="#FFFFFF" strokeWidth={2.5} />
            <Text style={styles.addPillText}>Nueva</Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Search size={17} color={colors.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar tarea, materia o examen..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
          />
          {searchQuery ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
            >
              <X size={17} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <View
          style={[
            styles.segmentedBar,
            {
              backgroundColor: colors.surfaceSecondary,
              borderColor: colors.border,
            },
          ]}
        >
          {STATUS_OPTIONS.map((option) => {
            const active = statusFilter === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setStatusFilter(option.value);
                }}
                style={[
                  styles.segmentedItem,
                  active
                    ? { backgroundColor: colors.surface }
                    : undefined,
                ]}
              >
                <Text
                  style={[
                    styles.segmentedText,
                    {
                      color: active ? colors.primary : colors.textSecondary,
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsRow}
        >
          {TYPE_FILTERS.map((opt) => {
            const active = typeFilter === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setTypeFilter(opt.value);
                }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? colors.accentSoft
                      : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}

          {PRIORITY_FILTERS.slice(1).map((opt) => {
            const active = priorityFilter === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setPriorityFilter(active ? 'todas' : opt.value);
                }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? colors.accentSoft
                      : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {error ? (
        <View style={styles.errorWrap}>
          <FeedbackBanner type="error" message={error} />
        </View>
      ) : null}

      <FlatList
        data={filteredEvents}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyAcademicState
            title={
              metrics.totalCount === 0
                ? 'Tu agenda académica está vacía'
                : 'No hay actividades con estos filtros'
            }
            subtitle={
              metrics.totalCount === 0
                ? 'Crea tu primera tarea, clase o examen con fecha, prioridad y recordatorio.'
                : 'Prueba cambiar el buscador o limpiar los filtros seleccionados.'
            }
            actionLabel={
              metrics.totalCount === 0 ? 'Crear primera actividad' : 'Nueva actividad'
            }
            onAction={handleOpenCreate}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerWrap: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  titleRow: {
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
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 42,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
  },
  addPillText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  searchBox: {
    minHeight: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 10,
  },
  segmentedBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 4,
  },
  segmentedItem: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedText: {
    fontSize: 13,
    fontWeight: '700',
  },
  filterChipsRow: {
    gap: SPACING.sm,
    paddingRight: SPACING.md,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  errorWrap: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.sm,
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xxl,
    flexGrow: 1,
  },
  separator: {
    height: SPACING.md,
  },
});
