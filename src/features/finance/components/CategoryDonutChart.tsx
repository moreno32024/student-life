import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import { formatCOP } from '../utils/currency-format';
import { CategoryBreakdownItem } from '../utils/reports';

interface CategoryDonutChartProps {
  items: CategoryBreakdownItem[];
  totalAmount: number;
  centerLabel?: string;
}

export function CategoryDonutChart({
  items,
  totalAmount,
  centerLabel = 'Total gastos',
}: CategoryDonutChartProps) {
  const colors = useThemeStore((s) => s.colors);

  const size = 184;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let cumulativeOffset = 0;

  return (
    <View style={styles.container}>
      <View style={styles.chartWrap}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${center}, ${center}`}>
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke={colors.surfaceSecondary}
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {totalAmount > 0 &&
              items.map((item) => {
                const ratio = item.totalAmount / totalAmount;
                const arcLength = Math.max(0, ratio * circumference);
                const gap = items.length > 1 ? 3 : 0;
                const visibleLength = Math.max(0, arcLength - gap);
                const strokeDashoffset = -cumulativeOffset;
                cumulativeOffset += arcLength;

                return (
                  <Circle
                    key={item.categoryId}
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={item.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${visibleLength} ${circumference}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="butt"
                    fill="transparent"
                  />
                );
              })}
          </G>
        </Svg>

        <View style={styles.centerOverlay} pointerEvents="none">
          <Text style={[styles.centerHint, { color: colors.textSecondary }]}>
            {centerLabel}
          </Text>
          <Text
            style={[styles.centerAmount, { color: colors.text }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatCOP(totalAmount)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  chartWrap: {
    width: 184,
    height: 184,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerOverlay: {
    position: 'absolute',
    width: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  centerHint: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  centerAmount: {
    fontSize: 17,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
});
