import * as Haptics from 'expo-haptics';
import {
  BookOpen,
  Camera,
  Check,
  Edit3,
  GraduationCap,
  LogOut,
  Mail,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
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
  validateFullName,
  validateProgram,
} from '@/features/auth/utils/validation';
import { AvatarDisplay } from '@/features/profile/components/AvatarDisplay';
import { ProfilePhotoEditorModal } from '@/features/profile/components/ProfilePhotoEditorModal';
import { AVATAR_OPTIONS } from '@/features/profile/types';
import { AnimatedWaveHeader } from '@/shared/components/AnimatedWaveHeader';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { FormField } from '@/shared/components/FormField';
import { RevealBlock } from '@/shared/components/MotionPrimitives';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { SemesterPicker } from '@/shared/components/SemesterPicker';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export default function ProfileHubScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();

  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const isBusy = useAuthStore((s) => s.isBusy);
  const saveProfile = useAuthStore((s) => s.saveProfile);
  const signOut = useAuthStore((s) => s.signOut);

  const [isEditing, setIsEditing] = useState(false);
  const [isPhotoEditorOpen, setIsPhotoEditorOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [program, setProgram] = useState('');
  const [semester, setSemester] = useState(1);
  const [avatarId, setAvatarId] = useState('avatar_1');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarFrame, setAvatarFrame] = useState<string>('#2563EB');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    program?: string;
  }>({});
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setProgram(profile.program);
      setSemester(profile.semester);
      setAvatarId(profile.avatar_id || 'avatar_1');
      setAvatarUrl(profile.avatar_url ?? null);
      setAvatarFrame(profile.avatar_frame || '#2563EB');
    } else if (user) {
      const meta = user.user_metadata ?? {};
      setFullName(typeof meta.full_name === 'string' ? meta.full_name : 'Estudiante');
      setProgram(typeof meta.program === 'string' ? meta.program : 'Sin definir');
      setSemester(Number(meta.semester) || 1);
      setAvatarId(typeof meta.avatar_id === 'string' ? meta.avatar_id : 'avatar_1');
      setAvatarUrl(null);
      setAvatarFrame('#2563EB');
    }
  }, [profile, user]);

  const activeAvatar =
    AVATAR_OPTIONS.find((item) => item.id === avatarId) ?? AVATAR_OPTIONS[0];

  const handleSave = async () => {
    setBanner(null);
    const nameErr = validateFullName(fullName);
    const progErr = validateProgram(program);

    if (nameErr || progErr) {
      setFieldErrors({ fullName: nameErr, program: progErr });
      setBanner({
        type: 'error',
        message: 'Revisa los campos antes de guardar tu perfil.',
      });
      return;
    }

    const result = await saveProfile({
      full_name: fullName,
      program,
      semester,
      avatar_id: avatarId,
      avatar_url: avatarUrl,
      avatar_frame: avatarFrame,
    });

    if (!result.ok) {
      setBanner({
        type: 'error',
        message: result.error ?? 'No se pudo actualizar tu perfil.',
      });
      return;
    }

    setIsEditing(false);
    setBanner({
      type: 'success',
      message: 'Perfil actualizado correctamente.',
    });
  };

  const handleConfirmSignOut = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (Platform.OS === 'web') {
      signOut();
      return;
    }
    Alert.alert(
      'Cerrar sesión',
      '¿Seguro que deseas salir de tu cuenta de Student Life?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: () => {
            signOut();
          },
        },
      ]
    );
  };

  const displayEmail = profile?.email || user?.email || '';

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <AnimatedWaveHeader height={132} variant="compact" />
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
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              STUDENT LIFE
            </Text>
            <Text style={[styles.screenTitle, { color: colors.text }]}>
              Mi Perfil
            </Text>
          </View>
          <View style={styles.topActions}>
            <ThemeToggle compact />
            <Pressable
              onPress={handleConfirmSignOut}
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              style={({ pressed }) => [
                styles.signOutPill,
                {
                  backgroundColor: colors.errorSoft,
                  borderColor: colors.error,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <LogOut size={16} color={colors.error} />
              <Text style={[styles.signOutText, { color: colors.error }]}>
                Salir
              </Text>
            </Pressable>
          </View>
        </View>

        {banner && (
          <FeedbackBanner type={banner.type} message={banner.message} />
        )}

        <RevealBlock
          delay={40}
          style={[
            styles.heroCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.identityRow}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setIsPhotoEditorOpen(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="Personalizar foto de perfil"
              style={styles.avatarTouchable}
            >
              <AvatarDisplay
                avatarId={avatarId}
                avatarUrl={avatarUrl}
                frameColor={avatarFrame}
                size={76}
              />
              <View
                style={[
                  styles.cameraBadge,
                  {
                    backgroundColor: colors.primary,
                    borderColor: colors.surface,
                  },
                ]}
              >
                <Camera size={12} color="#FFFFFF" />
              </View>
            </Pressable>
            <View style={styles.identityMeta}>
              <Text
                style={[styles.studentName, { color: colors.text }]}
                numberOfLines={2}
              >
                {fullName || 'Estudiante'}
              </Text>
              <Text
                style={[styles.studentProgram, { color: colors.textSecondary }]}
                numberOfLines={2}
              >
                {program || 'Programa por definir'}
              </Text>
              <View style={styles.badgesRow}>
                <View
                  style={[
                    styles.semesterPill,
                    { backgroundColor: colors.accentSoft },
                  ]}
                >
                  <GraduationCap size={14} color={colors.primary} />
                  <Text
                    style={[styles.semesterPillText, { color: colors.primary }]}
                  >
                    Semestre {semester}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border },
            ]}
          />

          <View style={styles.infoRow}>
            <Mail size={16} color={colors.textSecondary} />
            <Text
              style={[styles.infoText, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {displayEmail}
            </Text>
          </View>

          {!isEditing && (
            <View style={styles.profileBtnsRow}>
              <View style={styles.profileBtnHalf}>
                <PrimaryButton
                  title="Foto"
                  variant="secondary"
                  icon={<Camera size={16} color={colors.primary} />}
                  onPress={() => {
                    setBanner(null);
                    setIsPhotoEditorOpen(true);
                  }}
                />
              </View>
              <View style={styles.profileBtnHalf}>
                <PrimaryButton
                  title="Editar datos"
                  variant="secondary"
                  icon={<Edit3 size={16} color={colors.text} />}
                  onPress={() => {
                    setBanner(null);
                    setIsEditing(true);
                  }}
                />
              </View>
            </View>
          )}
        </RevealBlock>

        {isEditing && (
          <Animated.View
            entering={FadeInDown.duration(260)}
            style={[
              styles.editCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.editHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Actualizar información
              </Text>
              <Pressable
                onPress={() => {
                  setIsEditing(false);
                  setFieldErrors({});
                  if (profile) {
                    setFullName(profile.full_name);
                    setProgram(profile.program);
                    setSemester(profile.semester);
                    setAvatarId(profile.avatar_id);
                  }
                }}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Cancelar edición"
              >
                <X size={20} color={colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.avatarSection}>
              <Text style={[styles.avatarLabel, { color: colors.text }]}>
                Elige tu avatar
              </Text>
              <View style={styles.avatarGrid}>
                {AVATAR_OPTIONS.map((option) => {
                  const selected = option.id === avatarId;
                  return (
                    <Pressable
                      key={option.id}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setAvatarId(option.id);
                      }}
                      style={[
                        styles.avatarOption,
                        {
                          backgroundColor: selected
                            ? colors.accentSoft
                            : colors.surfaceSecondary,
                          borderColor: selected
                            ? colors.primary
                            : colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.avatarOptionEmoji}>{option.emoji}</Text>
                      <Text
                        style={[
                          styles.avatarOptionLabel,
                          {
                            color: selected
                              ? colors.primary
                              : colors.textSecondary,
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <FormField
              label="Nombre completo"
              value={fullName}
              onChangeText={(value) => {
                setFullName(value);
                setFieldErrors((prev) => ({
                  ...prev,
                  fullName: validateFullName(value),
                }));
              }}
              error={fieldErrors.fullName}
              leftIcon={<UserIcon size={18} color={colors.textSecondary} />}
            />

            <FormField
              label="Programa / Carrera"
              value={program}
              onChangeText={(value) => {
                setProgram(value);
                setFieldErrors((prev) => ({
                  ...prev,
                  program: validateProgram(value),
                }));
              }}
              error={fieldErrors.program}
              leftIcon={<BookOpen size={18} color={colors.textSecondary} />}
            />

            <SemesterPicker value={semester} onChange={setSemester} />

            <PrimaryButton
              title="Guardar cambios"
              onPress={handleSave}
              loading={isBusy}
              icon={<Check size={18} color="#FFFFFF" />}
            />
          </Animated.View>
        )}

        <View
          style={[
            styles.scopeCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.scopeHeader}>
            <ShieldCheck size={18} color={colors.success} />
            <Text style={[styles.scopeTitle, { color: colors.text }]}>
              Sesión protegida · Student Life
            </Text>
          </View>
          <Text style={[styles.scopeCopy, { color: colors.textSecondary }]}>
            Tu cuenta y perfil académico están sincronizados con Supabase y
            protegidos con Row Level Security (RLS) por estudiante.
          </Text>
        </View>

        <View style={styles.bottomSignOut}>
          <PrimaryButton
            title="Cerrar sesión"
            variant="danger"
            onPress={handleConfirmSignOut}
            icon={<LogOut size={18} color={colors.error} />}
          />
        </View>
      </ScrollView>

      {user?.id ? (
        <ProfilePhotoEditorModal
          visible={isPhotoEditorOpen}
          userId={user.id}
          currentAvatarId={avatarId}
          currentAvatarUrl={avatarUrl}
          currentFrameColor={avatarFrame}
          onClose={() => setIsPhotoEditorOpen(false)}
          onApply={async ({ avatar_url, avatar_frame }) => {
            const res = await saveProfile({
              full_name: fullName || profile?.full_name || 'Estudiante',
              program: program || profile?.program || 'Sin definir',
              semester: semester || profile?.semester || 1,
              avatar_id: avatarId,
              avatar_url,
              avatar_frame,
            });
            if (res.ok) {
              setAvatarUrl(avatar_url);
              setAvatarFrame(avatar_frame);
              setBanner({
                type: 'success',
                message: 'Foto de perfil actualizada correctamente.',
              });
            }
            return res;
          }}
        />
      ) : null}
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
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  signOutPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  signOutText: {
    fontSize: 13,
    fontWeight: '700',
  },
  heroCard: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.lg,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  avatarTouchable: {
    position: 'relative',
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileBtnsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  profileBtnHalf: {
    flex: 1,
  },
  identityMeta: {
    flex: 1,
    gap: 4,
  },
  studentName: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  studentProgram: {
    fontSize: 14,
    fontWeight: '500',
  },
  badgesRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  semesterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  semesterPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    width: '100%',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  editCard: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.lg,
  },
  editHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  avatarSection: {
    gap: SPACING.sm,
  },
  avatarLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  avatarOption: {
    width: '31%',
    minHeight: 68,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: SPACING.sm,
  },
  avatarOptionEmoji: {
    fontSize: 22,
  },
  avatarOptionLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  scopeCard: {
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    gap: SPACING.xs,
  },
  scopeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  scopeTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  scopeCopy: {
    fontSize: 13,
    lineHeight: 19,
  },
  bottomSignOut: {
    marginTop: 'auto',
    paddingTop: SPACING.sm,
  },
});
