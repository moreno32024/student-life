import React, { useEffect, useId, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useThemeStore } from '@/shared/theme/useThemeStore';

/**
 * Tileable 2x-wide cubic Bezier paths (viewBox 0 0 800 260, exact period = 400).
 * Translating each layer horizontally from 0 -> -50% produces a seamless,
 * infinite organic wave loop running strictly on the GPU compositor thread
 * (no JS SVG path string rebuilding, 100% Web + iOS + Android safe).
 */
const WAVE_PATH_BACK =
  'M0,96 C66,148 134,36 200,96 C266,156 334,44 400,96 C466,148 534,36 600,96 C666,156 734,44 800,96 L800,0 L0,0 Z';

const WAVE_PATH_MID =
  'M0,122 C75,62 130,174 200,122 C270,70 325,180 400,122 C475,62 530,174 600,122 C670,70 725,180 800,122 L800,0 L0,0 Z';

const WAVE_PATH_FRONT =
  'M0,148 C82,196 142,88 200,148 C258,208 318,98 400,148 C482,196 542,88 600,148 C658,208 718,98 800,148 L800,0 L0,0 Z';

const WAVE_PATH_ACCENT =
  'M0,168 C70,118 140,218 200,168 C260,118 330,218 400,168 C470,118 540,218 600,168 C660,118 730,218 800,168 L800,0 L0,0 Z';

interface AnimatedWaveHeaderProps {
  /** Height of the sculpted wave header area in pixels. */
  height?: number;
  /** Visual intensity: 'hero' for Auth/Welcome, 'compact' for app tabs. */
  variant?: 'hero' | 'compact';
  /**
   * Optional morph progress (0 = Login / compact, 1 = Register / expanded).
   * Only used by the unified Auth screen.
   */
  morphProgress?: SharedValue<number>;
  /**
   * Optional curtain intro progress (0 = full-screen splash curtain, 1 = retracted header).
   */
  introProgress?: SharedValue<number>;
}

/**
 * Multi-layer breathing organic wave curtain inspired by the Duet motion study,
 * recolored in Student Life's electric blue palette for Light & Dark modes.
 */
export function AnimatedWaveHeader({
  height = 240,
  variant = 'compact',
  morphProgress,
  introProgress,
}: AnimatedWaveHeaderProps) {
  const mode = useThemeStore((s) => s.mode);
  const reduced = useReducedMotion();
  const isDark = mode === 'dark';
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const idBack = `slWaveBack_${uid}`;
  const idMid = `slWaveMid_${uid}`;
  const idFront = `slWaveFront_${uid}`;
  const idAccent = `slWaveAccent_${uid}`;

  const [measuredWidth, setMeasuredWidth] = useState(420);
  const widthSv = useSharedValue(420);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextW = Math.ceil(event.nativeEvent.layout.width);
    if (nextW > 0 && nextW !== measuredWidth) {
      setMeasuredWidth(nextW);
      widthSv.set(nextW);
    }
  };

  // Continuous horizontal drift values (0 -> 1 over different periods for parallax).
  const driftA = useSharedValue(0);
  const driftB = useSharedValue(0);
  const driftC = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      driftA.set(0);
      driftB.set(0);
      driftC.set(0);
      return;
    }

    driftA.set(
      withRepeat(
        withTiming(1, { duration: 14000, easing: Easing.linear }),
        -1,
        false
      )
    );
    driftB.set(
      withRepeat(
        withTiming(1, { duration: 10500, easing: Easing.linear }),
        -1,
        false
      )
    );
    driftC.set(
      withRepeat(
        withTiming(1, { duration: 7800, easing: Easing.linear }),
        -1,
        false
      )
    );
  }, [driftA, driftB, driftC, reduced]);

  const containerAnimStyle = useAnimatedStyle(() => {
    const morph = morphProgress ? morphProgress.get() : 0;
    const intro = introProgress ? introProgress.get() : 1;

    const translateY =
      interpolate(intro, [0, 1], [80, 0]) + interpolate(morph, [0, 1], [0, -18]);
    const scaleY =
      interpolate(intro, [0, 1], [1.9, 1]) + interpolate(morph, [0, 1], [0, -0.05]);

    return {
      transform: [{ translateY }, { scaleY }],
    };
  });

  const layerAStyle = useAnimatedStyle(() => {
    const morph = morphProgress ? morphProgress.get() : 0;
    const w = widthSv.get();
    return {
      transform: [
        { translateX: -driftA.get() * w },
        { translateY: morph * -8 },
      ],
    };
  });

  const layerBStyle = useAnimatedStyle(() => {
    const morph = morphProgress ? morphProgress.get() : 0;
    const w = widthSv.get();
    return {
      transform: [
        { translateX: -(1 - driftB.get()) * w },
        { translateY: morph * 10 },
      ],
    };
  });

  const layerCStyle = useAnimatedStyle(() => {
    const morph = morphProgress ? morphProgress.get() : 0;
    const w = widthSv.get();
    return {
      transform: [
        { translateX: -driftC.get() * w },
        { translateY: morph * -4 },
      ],
    };
  });

  const layerDStyle = useAnimatedStyle(() => {
    const morph = morphProgress ? morphProgress.get() : 0;
    const w = widthSv.get();
    return {
      transform: [
        { translateX: -(1 - driftA.get()) * w },
        { translateY: morph * 6 },
      ],
    };
  });

  // Palette adapted for crisp Light default and deep atmospheric Dark mode
  const stops = isDark
    ? {
        backStart: '#0F172A',
        backEnd: '#1E3A8A',
        midStart: '#1E3A8A',
        midEnd: '#2563EB',
        frontStart: '#1D4ED8',
        frontEnd: '#0EA5E9',
        accentStart: '#0EA5E9',
        accentEnd: '#38BDF8',
        glowOpacity: variant === 'hero' ? 0.55 : 0.22,
        layerOpacity: variant === 'hero' ? 1 : 0.65,
      }
    : {
        backStart: '#DBEAFE',
        backEnd: '#93C5FD',
        midStart: '#60A5FA',
        midEnd: '#38BDF8',
        frontStart: '#2563EB',
        frontEnd: '#0EA5E9',
        accentStart: '#1D4ED8',
        accentEnd: '#2563EB',
        glowOpacity: variant === 'hero' ? 0.42 : 0.16,
        layerOpacity: variant === 'hero' ? 1 : 0.34,
      };

  return (
    <View
      pointerEvents="none"
      onLayout={handleLayout}
      style={[
        styles.clipWrap,
        {
          height,
          opacity: stops.layerOpacity,
        },
      ]}
    >
      <Animated.View style={[styles.layersRoot, containerAnimStyle]}>
        {/* Layer 1 — Furthest soft glow wave */}
        <Animated.View style={[styles.waveBand, { width: measuredWidth * 2 }, layerAStyle]}>
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 800 260"
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id={idBack} x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop
                  offset="0%"
                  stopColor={stops.backStart}
                  stopOpacity={stops.glowOpacity}
                />
                <Stop
                  offset="100%"
                  stopColor={stops.backEnd}
                  stopOpacity={stops.glowOpacity}
                />
              </LinearGradient>
            </Defs>
            <Path d={WAVE_PATH_BACK} fill={`url(#${idBack})`} />
          </Svg>
        </Animated.View>

        {/* Layer 2 — Deep electric blue wave */}
        <Animated.View style={[styles.waveBand, { width: measuredWidth * 2 }, layerBStyle]}>
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 800 260"
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id={idMid} x1="0%" y1="0%" x2="100%" y2="60%">
                <Stop offset="0%" stopColor={stops.midStart} stopOpacity="0.88" />
                <Stop offset="100%" stopColor={stops.midEnd} stopOpacity="0.72" />
              </LinearGradient>
            </Defs>
            <Path d={WAVE_PATH_MID} fill={`url(#${idMid})`} />
          </Svg>
        </Animated.View>

        {/* Layer 3 — Vibrant primary gradient wave */}
        <Animated.View style={[styles.waveBand, { width: measuredWidth * 2 }, layerCStyle]}>
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 800 260"
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id={idFront} x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop
                  offset="0%"
                  stopColor={stops.frontStart}
                  stopOpacity="0.96"
                />
                <Stop
                  offset="100%"
                  stopColor={stops.frontEnd}
                  stopOpacity="0.84"
                />
              </LinearGradient>
            </Defs>
            <Path d={WAVE_PATH_FRONT} fill={`url(#${idFront})`} />
          </Svg>
        </Animated.View>

        {/* Layer 4 — Front crest highlight */}
        <Animated.View style={[styles.waveBand, { width: measuredWidth * 2 }, layerDStyle]}>
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 800 260"
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id={idAccent} x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop
                  offset="0%"
                  stopColor={stops.accentStart}
                  stopOpacity="0.72"
                />
                <Stop
                  offset="100%"
                  stopColor={stops.accentEnd}
                  stopOpacity="0.45"
                />
              </LinearGradient>
            </Defs>
            <Path d={WAVE_PATH_ACCENT} fill={`url(#${idAccent})`} />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

interface DiagonalWaveSweepProps {
  /** Animates 0 -> 1 -> 0 when switching between Login and Register. */
  sweepProgress: SharedValue<number>;
}

/**
 * Full-screen diagonal blue wave curtain that rolls across the viewport during
 * Login <-> Register transitions so the state swap feels like one living surface.
 */
export function DiagonalWaveSweep({ sweepProgress }: DiagonalWaveSweepProps) {
  const mode = useThemeStore((s) => s.mode);
  const isDark = mode === 'dark';
  const rawId = useId();
  const idSweep = `slSweepGrad_${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const curtainStyle = useAnimatedStyle(() => {
    const p = sweepProgress.get();
    // 0 -> -950 (above), 0.5 -> 0 (covering), 1 -> 950 (below)
    const translateY = interpolate(p, [0, 0.5, 1], [-950, 0, 950]);
    const opacity = interpolate(p, [0, 0.14, 0.5, 0.86, 1], [0, 0.96, 1, 0.96, 0]);
    return {
      opacity,
      transform: [{ translateY }, { rotate: '-5deg' }, { scale: 1.18 }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.sweepOverlay, curtainStyle]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 400"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id={idSweep} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop
              offset="0%"
              stopColor={isDark ? '#0B1120' : '#1E3A8A'}
              stopOpacity="1"
            />
            <Stop offset="50%" stopColor="#2563EB" stopOpacity="1" />
            <Stop offset="100%" stopColor="#38BDF8" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Path
          d="M0,45 C110,95 280,-10 400,55 L400,355 C280,295 110,410 0,345 Z"
          fill={`url(#${idSweep})`}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clipWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  layersRoot: {
    flex: 1,
    position: 'relative',
  },
  waveBand: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '200%',
    height: '100%',
  },
  sweepOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 30,
  },
});
