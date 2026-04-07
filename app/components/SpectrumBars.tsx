import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, View, StyleSheet } from 'react-native';

type Props = { active?: boolean; bars?: number; height?: number };

export default function SpectrumBars({ active = true, bars = 12, height = 26 }: Props) {
  const phases = useMemo(() => Array.from({ length: bars }, (_, i) => i), [bars]);
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    t.stopAnimation();

    if (!active) {
      Animated.timing(t, { toValue: 0, duration: 160, useNativeDriver: true }).start();
      return;
    }

    Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 420, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 420, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    ).start();
  }, [active, t]);

  return (
    <View style={[styles.row, { height }]}>
      {phases.map((p) => (
        <Bar key={p} phase={p} t={t} height={height} />
      ))}
    </View>
  );
}

function Bar({ phase, t, height }: { phase: number; t: Animated.Value; height: number }) {
  const base = 0.25 + ((phase % 5) * 0.07);

  // wave = base + 0.65*|sin(...)| approx by interpolating
  const scaleY = t.interpolate({
    inputRange: [0, 1],
    outputRange: [base, base + 0.65],
  });

  return (
    <View style={styles.barWrap}>
      <Animated.View style={[styles.bar, { height, transform: [{ scaleY }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, alignItems: 'flex-end', marginTop: 10 },
  barWrap: { width: 6, height: '100%', justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 6 },
  bar: { width: 6, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.75)' },
});
