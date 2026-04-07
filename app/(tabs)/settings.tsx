import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

import GlassBackground from '../components/GlassBackground';
import GlassCard from '../components/GlassCard';
import AnimatedPress from '../components/AnimatedPress';
import { colors } from '../theme/colors';
import { usePlayerStore } from '../state/usePlayerStore';

function pct(n: number) {
  return Math.round(n * 100);
}

export default function Settings() {
  const {
    isPlaying,
    volume,
    bass,
    muted,
    eq,
    device,
    togglePlay,
    setVolume,
    setBass,
    applyEq,
    setDevice,
  } = usePlayerStore();

  const eqSummary = useMemo(() => {
    const bassSum = eq[0] + eq[1];
    const mid = eq[2];
    const treble = eq[3] + eq[4];
    return { bassSum, mid, treble };
  }, [eq]);

  return (
    <GlassBackground>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.sub}>Diagnostics • Global State</Text>

        <GlassCard style={{ marginTop: 14 }}>
          <Text style={styles.h}>Connected Device</Text>
          <Text style={styles.p}>{device ? device.name : 'No device connected'}</Text>

          {device && (
            <AnimatedPress onPress={() => setDevice(null)} style={styles.btn}>
              <Text style={styles.btnText}>Disconnect</Text>
            </AnimatedPress>
          )}
        </GlassCard>

        <GlassCard style={{ marginTop: 14 }}>
          <Text style={styles.h}>Player State</Text>
          <Text style={styles.p}>Status: {isPlaying ? 'Playing' : 'Paused'}</Text>
          <Text style={styles.p}>Volume: {pct(muted ? 0 : volume)}%</Text>
          <Text style={styles.p}>Bass: {pct(bass)}%</Text>

          <View style={{ height: 10 }} />

          <AnimatedPress onPress={togglePlay} style={styles.btn}>
            <Text style={styles.btnText}>{isPlaying ? 'Pause' : 'Play'}</Text>
          </AnimatedPress>
        </GlassCard>

        <GlassCard style={{ marginTop: 14 }}>
          <Text style={styles.h}>EQ Summary</Text>
          <Text style={styles.p}>Bass: {eqSummary.bassSum} dB</Text>
          <Text style={styles.p}>Mid: {eqSummary.mid} dB</Text>
          <Text style={styles.p}>Treble: {eqSummary.treble} dB</Text>

          <View style={{ height: 10 }} />

          <AnimatedPress onPress={() => applyEq([0, 0, 0, 0, 0])} style={styles.btn}>
            <Text style={styles.btnText}>Reset EQ</Text>
          </AnimatedPress>
        </GlassCard>

        <GlassCard style={{ marginTop: 14 }} intensity={18}>
          <Text style={styles.h}>Quick Reset</Text>

          <AnimatedPress
            onPress={() => {
              setVolume(0.6);
              setBass(0.15);
              applyEq([0, 0, 0, 0, 0]);
              setDevice(null);
            }}
            style={styles.btnDanger}
          >
            <Text style={styles.btnText}>Reset All (Mock)</Text>
          </AnimatedPress>
        </GlassCard>

        <View style={{ height: 40 }} />
      </ScrollView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 56, paddingBottom: 110 },

  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  sub: { marginTop: 6, color: colors.muted, fontSize: 13 },

  h: { color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 8 },
  p: { color: colors.muted, fontSize: 14, marginBottom: 4 },

  btn: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
  },

  btnDanger: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,120,120,0.35)',
    backgroundColor: 'rgba(255,80,80,0.10)',
    alignItems: 'center',
  },

  btnText: { color: colors.text, fontWeight: '800' },
});
