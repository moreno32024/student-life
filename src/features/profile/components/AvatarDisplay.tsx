import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import { AVATAR_OPTIONS } from '../types';

interface AvatarDisplayProps {
  avatarId?: string | null;
  avatarUrl?: string | null;
  frameColor?: string | null;
  size?: number;
}

export function AvatarDisplay({
  avatarId,
  avatarUrl,
  frameColor,
  size = 72,
}: AvatarDisplayProps) {
  const colors = useThemeStore((s) => s.colors);
  const option =
    AVATAR_OPTIONS.find((item) => item.id === avatarId) ?? AVATAR_OPTIONS[0];
  const borderColor = frameColor || option.tint;

  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: RADIUS.full,
          borderColor,
          backgroundColor: colors.accentSoft,
        },
      ]}
    >
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <Text style={{ fontSize: Math.round(size * 0.44) }}>
          {option.emoji}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderWidth: 2.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
