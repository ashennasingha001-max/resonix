import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import Slider from '@react-native-community/slider';

import GlassBackground from '../components/GlassBackground';
import GlassCard from '../components/GlassCard';
import AnimatedPress from '../components/AnimatedPress';
import { colors } from '../theme/colors';
import { usePlayerStore } from '../state/usePlayerStore';

type Preset = { name: string; values: number[] };

const bands = [
  { label: '60', unit: 'Hz' },
  { label: '230', unit: 'Hz' },
  { label: '910', unit: 'Hz' },
  { label: '3.6', unit: 'kHz' },
  { label: '14', unit: 'kHz' },
];

const presets: Preset[] = [
  { name: 'Flat', values: [0, 0, 0, 0, 0] },
  { name: 'Bass+', values: [6, 4, 1, -1, -2] },
  { name: 'Vocal', values: [-2, 0, 4, 5, 2] },
  { name: 'Party', values: [5, 3, 0, 3, 5] },
  { name: 'Night', values: [-1, -2, 1, 2, -1] },
];

export default function Equalizer() {
  const { eq, setEqBand, applyEq, loadEq, saveEq, clearEq } = usePlayerStore();
  const [selected, setSelected] = useState<string>('Custom');
  const [loadedOnce, setLoadedOnce] = useState(false);

  useEffect(() => {
    (async () => {
      await loadEq();
      setLoadedOnce(true);
      setSelected('Saved');
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary = useMemo(() => {
    const bass = eq[0] + eq[1];
    const mid = eq[2];
    const treble = eq[3] + eq[4];
    return { bass, mid, treble };
  }, [eq]);

  const applyPreset = (p: Preset) => {
    applyEq(p.values);
    setSelected(p.name);
  };

  const reset = () => applyPreset(presets[0]);

  const onSave = async () => {
    await saveEq();
    setSelected('Saved');
    Alert.alert('Saved', 'Your EQ settings were saved.');
  };

  const onClear = async () => {
    await clearEq();
    setSelected('Custom');
    Alert.alert('Cleared', 'Saved EQ removed (reset to Flat).');
  };

  return (
    <GlassBackground>
      <View style={styles.container}>
        <Text style={styles.title}>Equalizer</Text>
        <Text style={styles.sub}>
          {loadedOnce ? 'Store-bound • saved presets supported' : 'Loading saved EQ...'}
        </Text>

        <GlassCard style={{ marginTop: 14 }} intensity={26}>
          <View style={styles.headerRow}>
            <Text style={styles.h}>Preset</Text>
            <Text style={styles.badge}>{selected}</Text>
          </View>

          <View style={styles.presetRow}>
            {presets.map((p) => {
              const active = selected === p.name;
              return (
                <AnimatedPress
                  key={p.name}
                  onPress={() => applyPreset(p)}
                  style={[styles.presetBtn, active && styles.presetBtnActive]}
                >
                  <Text style={[styles.presetText, active && styles.presetTextActive]}>{p.name}</Text>
                </AnimatedPress>
              );
            })}
          </View>

          <View style={{ height: 12 }} />

          <View style={styles.actionRow}>
            <AnimatedPress onPress={reset} style={styles.actionBtn}>
              <Text style={styles.actionText}>Reset (Flat)</Text>
            </AnimatedPress>

            <AnimatedPress onPress={onSave} style={styles.actionBtnPrimary}>
              <Text style={styles.actionTextPrimary}>Save Current</Text>
            </AnimatedPress>

            <AnimatedPress onPress={onClear} style={styles.actionBtn}>
              <Text style={styles.actionText}>Clear Saved</Text>
            </AnimatedPress>
          </View>
        </GlassCard>

        <GlassCard style={{ marginTop: 14 }}>
          <Text style={styles.h}>Bands (-12 dB to +12 dB)</Text>

          {bands.map((b, i) => (
            <View key={b.label} style={styles.bandRow}>
              <View style={{ width: 64 }}>
                <Text style={styles.bandLabel}>
                  {b.label}
                  <Text style={styles.bandUnit}>{b.unit}</Text>
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Slider
                  minimumValue={-12}
                  maximumValue={12}
                  step={1}
                  value={eq[i]}
                  onValueChange={(v) => {
                    setEqBand(i, v);
                    setSelected('Custom');
                  }}
                  minimumTrackTintColor="rgba(255,255,255,0.75)"
                  maximumTrackTintColor="rgba(255,255,255,0.18)"
                  thumbTintColor="rgba(255,255,255,0.95)"
                />
              </View>

              <View style={{ width: 44, alignItems: 'flex-end' }}>
                <Text style={styles.db}>{eq[i]} dB</Text>
              </View>
            </View>
          ))}
        </GlassCard>

        <GlassCard style={{ marginTop: 14 }} intensity={18}>
          <Text style={styles.h}>Quick Mix</Text>
          <Text style={styles.p}>
            Bass: {summary.bass} • Mid: {summary.mid} • Treble: {summary.treble}
          </Text>
          <Text style={styles.note}>
            Later we map these values to your speaker’s BLE protocol (if supported).
          </Text>
        </GlassCard>
      </View>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 56, paddingBottom: 110 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  sub: { marginTop: 6, color: colors.muted, fontSize: 13 },

  h: { color: colors.text, fontSize: 16, fontWeight: '800' },
  p: { color: colors.muted, marginTop: 8, fontSize: 14 },
  note: { color: 'rgba(234,240,255,0.55)', marginTop: 6, fontSize: 12 },

  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: {
    color: colors.text,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },

  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  presetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  presetBtnActive: {
    borderColor: 'rgba(255,255,255,0.30)',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  presetText: { color: colors.muted, fontWeight: '800' },
  presetTextActive: { color: colors.text },

  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  actionText: { color: colors.text, fontWeight: '800' },

  actionBtnPrimary: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  actionTextPrimary: { color: colors.text, fontWeight: '900' },

  bandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  bandLabel: { color: colors.text, fontWeight: '800' },
  bandUnit: { color: 'rgba(234,240,255,0.55)', fontWeight: '700' },
  db: { color: colors.muted, fontWeight: '700' },
});
