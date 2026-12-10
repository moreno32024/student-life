import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Check,
  FlipHorizontal2,
  FlipVertical2,
  ImagePlus,
  RotateCw,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import { uploadProfileAvatar } from '../services/profileService';
import { AVATAR_FRAME_OPTIONS, AVATAR_OPTIONS } from '../types';

interface ProfilePhotoEditorModalProps {
  visible: boolean;
  userId: string;
  currentAvatarId: string;
  currentAvatarUrl?: string | null;
  currentFrameColor?: string | null;
  onClose: () => void;
  onApply: (result: {
    avatar_url: string | null;
    avatar_frame: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

const ZOOM_LEVELS = [1, 1.25, 1.5] as const;

export function ProfilePhotoEditorModal({
  visible,
  userId,
  currentAvatarId,
  currentAvatarUrl,
  currentFrameColor,
  onClose,
  onApply,
}: ProfilePhotoEditorModalProps) {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();

  const [sourceUri, setSourceUri] = useState<string | null>(
    currentAvatarUrl ?? null
  );
  const [sourceWidth, setSourceWidth] = useState<number>(0);
  const [sourceHeight, setSourceHeight] = useState<number>(0);
  const [hasNewLocalPhoto, setHasNewLocalPhoto] = useState(false);

  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [zoom, setZoom] = useState<(typeof ZOOM_LEVELS)[number]>(1);
  const [frameColor, setFrameColor] = useState<string>(
    currentFrameColor || '#2563EB'
  );
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setSourceUri(currentAvatarUrl ?? null);
      setSourceWidth(0);
      setSourceHeight(0);
      setHasNewLocalPhoto(false);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setZoom(1);
      setFrameColor(currentFrameColor || '#2563EB');
      setErrorMsg(null);
    }
  }, [visible, currentAvatarUrl, currentFrameColor]);

  const activeEmoji =
    AVATAR_OPTIONS.find((a) => a.id === currentAvatarId)?.emoji ?? '🎓';

  const pickFromGallery = async () => {
    setErrorMsg(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setErrorMsg(
        'Necesitamos permiso para acceder a tu galería y elegir una foto.'
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    Haptics.selectionAsync().catch(() => {});
    setSourceUri(asset.uri);
    setSourceWidth(asset.width || 0);
    setSourceHeight(asset.height || 0);
    setHasNewLocalPhoto(true);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setZoom(1);
  };

  const captureFromCamera = async () => {
    setErrorMsg(null);
    if (Platform.OS === 'web') {
      setErrorMsg('La cámara directa está disponible en Expo Go (iOS/Android).');
      return;
    }
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setErrorMsg('Necesitamos permiso de cámara para tomar una foto.');
      return;
    }

    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    Haptics.selectionAsync().catch(() => {});
    setSourceUri(asset.uri);
    setSourceWidth(asset.width || 0);
    setSourceHeight(asset.height || 0);
    setHasNewLocalPhoto(true);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setZoom(1);
  };

  const handleResetEdits = () => {
    Haptics.selectionAsync().catch(() => {});
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setZoom(1);
  };

  const handleRemovePhoto = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setSourceUri(null);
    setHasNewLocalPhoto(false);
    handleResetEdits();
  };

  const handleSave = async () => {
    setErrorMsg(null);
    setIsSaving(true);
    try {
      let finalAvatarUrl: string | null = sourceUri;

      const hasTransformEdits =
        rotation !== 0 || flipH || flipV || zoom !== 1;

      if (sourceUri && (hasNewLocalPhoto || hasTransformEdits)) {
        const actions: ImageManipulator.Action[] = [];

        if (rotation !== 0) {
          actions.push({ rotate: rotation });
        }
        if (flipH) {
          actions.push({ flip: ImageManipulator.FlipType.Horizontal });
        }
        if (flipV) {
          actions.push({ flip: ImageManipulator.FlipType.Vertical });
        }

        if (zoom > 1 && sourceWidth > 0 && sourceHeight > 0) {
          const baseSize = Math.min(sourceWidth, sourceHeight);
          const cropSize = Math.max(100, Math.round(baseSize / zoom));
          const originX = Math.max(0, Math.round((sourceWidth - cropSize) / 2));
          const originY = Math.max(0, Math.round((sourceHeight - cropSize) / 2));
          actions.push({
            crop: {
              originX,
              originY,
              width: cropSize,
              height: cropSize,
            },
          });
        }

        actions.push({ resize: { width: 512, height: 512 } });

        const manipulated = await ImageManipulator.manipulateAsync(
          sourceUri,
          actions,
          {
            compress: 0.85,
            format: ImageManipulator.SaveFormat.JPEG,
          }
        );

        finalAvatarUrl = await uploadProfileAvatar(userId, manipulated.uri);
      }

      const saveRes = await onApply({
        avatar_url: finalAvatarUrl,
        avatar_frame: frameColor,
      });

      if (!saveRes.ok) {
        setErrorMsg(saveRes.error ?? 'No se pudo guardar tu foto de perfil.');
        return;
      }

      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Error al procesar o subir la imagen.'
      );
      if (Platform.OS !== 'web') {
        Alert.alert(
          'No se pudo subir la foto',
          err instanceof Error
            ? err.message
            : 'Verifica tu conexión o que el bucket avatars exista en Supabase.'
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            paddingTop: Platform.OS === 'ios' ? SPACING.lg : insets.top + SPACING.md,
            paddingBottom: Math.max(insets.bottom, SPACING.lg),
          },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              PERSONALIZAR PERFIL
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>
              Editor de foto
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Cerrar editor de foto"
            style={[
              styles.closeBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <X size={20} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {errorMsg ? <FeedbackBanner type="error" message={errorMsg} /> : null}

          <View
            style={[
              styles.previewCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.previewCircle,
                {
                  borderColor: frameColor,
                  backgroundColor: colors.accentSoft,
                },
              ]}
            >
              {sourceUri ? (
                <Image
                  source={{ uri: sourceUri }}
                  style={[
                    styles.previewImage,
                    {
                      transform: [
                        { rotate: `${rotation}deg` },
                        { scaleX: flipH ? -zoom : zoom },
                        { scaleY: flipV ? -zoom : zoom },
                      ],
                    },
                  ]}
                  contentFit="cover"
                />
              ) : (
                <Text style={styles.emojiFallback}>{activeEmoji}</Text>
              )}
            </View>

            <View style={styles.importRow}>
              <Pressable
                onPress={pickFromGallery}
                style={[
                  styles.importBtn,
                  {
                    backgroundColor: colors.primary,
                  },
                ]}
              >
                <ImagePlus size={17} color="#FFFFFF" />
                <Text style={styles.importPrimaryText}>Galería</Text>
              </Pressable>

              <Pressable
                onPress={captureFromCamera}
                style={[
                  styles.importBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Camera size={17} color={colors.text} />
                <Text style={[styles.importSecText, { color: colors.text }]}>
                  Cámara
                </Text>
              </Pressable>

              {sourceUri ? (
                <Pressable
                  onPress={handleRemovePhoto}
                  accessibilityLabel="Quitar foto y usar avatar"
                  style={[
                    styles.trashBtn,
                    {
                      backgroundColor: colors.errorSoft,
                      borderColor: colors.error,
                    },
                  ]}
                >
                  <Trash2 size={17} color={colors.error} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {sourceUri ? (
            <View
              style={[
                styles.toolsCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.toolsHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Herramientas de ajuste
                </Text>
                <Pressable onPress={handleResetEdits} hitSlop={8}>
                  <Text style={[styles.resetText, { color: colors.primary }]}>
                    Restablecer
                  </Text>
                </Pressable>
              </View>

              <View style={styles.toolsRow}>
                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setRotation((prev) => (prev + 90) % 360);
                  }}
                  style={[
                    styles.toolBtn,
                    {
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <RotateCw size={18} color={colors.primary} />
                  <Text style={[styles.toolLabel, { color: colors.text }]}>
                    Rotar 90°
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setFlipH((prev) => !prev);
                  }}
                  style={[
                    styles.toolBtn,
                    {
                      backgroundColor: flipH
                        ? colors.accentSoft
                        : colors.surfaceSecondary,
                      borderColor: flipH ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <FlipHorizontal2
                    size={18}
                    color={flipH ? colors.primary : colors.text}
                  />
                  <Text
                    style={[
                      styles.toolLabel,
                      { color: flipH ? colors.primary : colors.text },
                    ]}
                  >
                    Voltear H
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setFlipV((prev) => !prev);
                  }}
                  style={[
                    styles.toolBtn,
                    {
                      backgroundColor: flipV
                        ? colors.accentSoft
                        : colors.surfaceSecondary,
                      borderColor: flipV ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <FlipVertical2
                    size={18}
                    color={flipV ? colors.primary : colors.text}
                  />
                  <Text
                    style={[
                      styles.toolLabel,
                      { color: flipV ? colors.primary : colors.text },
                    ]}
                  >
                    Voltear V
                  </Text>
                </Pressable>
              </View>

              <View style={styles.zoomSection}>
                <View style={styles.zoomHeader}>
                  <ZoomIn size={15} color={colors.textSecondary} />
                  <Text
                    style={[styles.zoomLabel, { color: colors.textSecondary }]}
                  >
                    Encuadre / Zoom
                  </Text>
                </View>
                <View style={styles.zoomRow}>
                  {ZOOM_LEVELS.map((lvl) => {
                    const active = zoom === lvl;
                    return (
                      <Pressable
                        key={lvl}
                        onPress={() => {
                          Haptics.selectionAsync().catch(() => {});
                          setZoom(lvl);
                        }}
                        style={[
                          styles.zoomChip,
                          {
                            backgroundColor: active
                              ? colors.primary
                              : colors.surfaceSecondary,
                            borderColor: active ? colors.primary : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.zoomChipText,
                            { color: active ? '#FFFFFF' : colors.textSecondary },
                          ]}
                        >
                          {lvl === 1 ? 'Original (1x)' : `${lvl}x`}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          ) : null}

          <View
            style={[
              styles.toolsCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Color del marco
            </Text>
            <View style={styles.framesRow}>
              {AVATAR_FRAME_OPTIONS.map((opt) => {
                const selected = frameColor === opt.color;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setFrameColor(opt.color);
                    }}
                    accessibilityLabel={`Marco ${opt.label}`}
                    style={[
                      styles.frameDotWrap,
                      {
                        borderColor: selected ? colors.text : 'transparent',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.frameDot,
                        { backgroundColor: opt.color },
                      ]}
                    >
                      {selected ? (
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title="Guardar foto de perfil"
            onPress={handleSave}
            loading={isSaving}
            icon={<Check size={18} color="#FFFFFF" />}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  previewCard: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    alignItems: 'center',
    gap: SPACING.lg,
  },
  previewCircle: {
    width: 152,
    height: 152,
    borderRadius: RADIUS.full,
    borderWidth: 4,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  emojiFallback: {
    fontSize: 62,
  },
  importRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    width: '100%',
  },
  importBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  importPrimaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  importSecText: {
    fontSize: 14,
    fontWeight: '700',
  },
  trashBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolsCard: {
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.md,
  },
  toolsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  resetText: {
    fontSize: 13,
    fontWeight: '700',
  },
  toolsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  toolBtn: {
    flex: 1,
    minHeight: 58,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  toolLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  zoomSection: {
    gap: SPACING.sm,
  },
  zoomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  zoomLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  zoomRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  zoomChip: {
    flex: 1,
    minHeight: 38,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  framesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  frameDotWrap: {
    padding: 3,
    borderRadius: RADIUS.full,
    borderWidth: 2,
  },
  frameDot: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingTop: SPACING.sm,
  },
});
