import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import SpectrumBars from '../components/SpectrumBars';
import GlassCard from '../components/GlassCard';
import { colors } from '../theme/colors';
import { usePlayerStore } from '../state/usePlayerStore';

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

export default function Home() {
  const {
    track,
    isPlaying,
    positionMillis,
    durationMillis,
    error,
    pickLocalTrack,
    togglePlay,
  } = usePlayerStore();
  
  const device: { name: string } | null = null; // TODO: implement device connection

  const progress = useMemo(() => {
    if (!durationMillis || durationMillis <= 0) return 0;
    return Math.max(0, Math.min(1, positionMillis / durationMillis));
  }, [positionMillis, durationMillis]);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Background glow (NO LinearGradient) */}
      <View style={styles.bg}>
        <View style={styles.glowA} />
        <View style={styles.glowB} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Resonix</Text>
            <Text style={styles.sub}>
              Local player • EQ • Speaker control (step by step)
            </Text>
          </View>

          <View style={styles.chip}>
            <Text style={styles.chipText}>
              {device?.name ? 'Connected' : 'Not Connected'}
            </Text>
          </View>
        </View>

        {/* Device Quick Card */}
        <GlassCard style={{ marginTop: 14 }}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.h}>Speaker</Text>
              <Text style={styles.p} numberOfLines={1}>
                {device?.name ? device.name : 'Select a Bluetooth speaker to control'}
              </Text>
            </View>

            <Pressable
              onPress={() => router.push('/device')}
              style={styles.btnGhost}
            >
              <Text style={styles.btnGhostText}>Open</Text>
            </Pressable>
          </View>
        </GlassCard>

        {/* Pick song CTA */}
        <Pressable style={styles.pickBtn} onPress={pickLocalTrack}>
          <Text style={styles.pickText}>🎵 Pick a Song (MP3)</Text>
          <Text style={styles.pickSub}>Play inside Resonix to enable EQ + visualizer</Text>
        </Pressable>

        {/* Now Playing */}
        <GlassCard style={{ marginTop: 14 }}>
          <Text style={styles.h}>Now Playing</Text>

          {!track ? (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.p}>
                No track selected. Pick an MP3 to start.
              </Text>

              <View style={{ height: 14 }} />

              <View style={styles.quickRow}>
                <Pressable onPress={() => router.push('/equalizer')} style={styles.quickBtn}>
                  <Text style={styles.quickText}>🎚️ Equalizer</Text>
                </Pressable>
                <Pressable onPress={() => router.push('/settings')} style={styles.quickBtn}>
                  <Text style={styles.quickText}>⚙️ Settings</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.trackName} numberOfLines={1}>
                {track.name}
              </Text>

              <View style={{ height: 10 }} />
              <SpectrumBars active={isPlaying} />

              {/* Time */}
              <View style={styles.timeRow}>
                <Text style={styles.time}>{formatTime(positionMillis)}</Text>
                <Text style={styles.time}>{formatTime(durationMillis)}</Text>
              </View>

              {/* Progress bar */}
              <View style={styles.progressWrap}>
                <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
              </View>

              {/* Controls */}
              <View style={styles.controlsRow}>
                <Pressable onPress={togglePlay} style={styles.playBtn}>
                  <Text style={styles.playText}>{isPlaying ? 'Pause' : 'Play'}</Text>
                </Pressable>

                <Pressable onPress={() => router.push('/equalizer')} style={styles.btnGhost}>
                  <Text style={styles.btnGhostText}>EQ</Text>
                </Pressable>

                <Pressable onPress={() => router.push('/settings')} style={styles.btnGhost}>
                  <Text style={styles.btnGhostText}>Settings</Text>
                </Pressable>
              </View>
            </View>
          )}
        </GlassCard>

        {!!error && <Text style={styles.error}>{error}</Text>}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#07070A' },

  bg: { ...StyleSheet.absoluteFillObject },
  glowA: {
    position: 'absolute',
    top: -120,
    left: -120,
    width: 320,
    height: 320,
    borderRadius: 999,
    backgroundColor: 'rgba(140, 170, 255, 0.18)',
  },
  glowB: {
    position: 'absolute',
    bottom: -140,
    right: -120,
    width: 360,
    height: 360,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 120, 200, 0.12)',
  },

  container: { padding: 20, paddingBottom: 110 },

  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 34, fontWeight: '900', color: colors.text },
  sub: { marginTop: 6, color: colors.muted, fontSize: 13, maxWidth: 240 },

  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  chipText: { color: colors.text, fontWeight: '800', fontSize: 12 },

  h: { color: colors.text, fontSize: 16, fontWeight: '900' },
  p: { color: colors.muted, marginTop: 6, fontSize: 13 },

  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },

  pickBtn: {
    marginTop: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  pickText: { color: colors.text, fontSize: 16, fontWeight: '900' },
  pickSub: { marginTop: 6, color: colors.muted, fontSize: 12 },

  trackName: { color: colors.text, fontSize: 16, fontWeight: '900' },

  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  time: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '700' },

  progressWrap: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: { height: '100%', backgroundColor: 'rgba(255,255,255,0.92)' },

  controlsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },

  playBtn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  playText: { color: '#000', fontWeight: '900' },

  btnGhost: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  btnGhostText: { color: colors.text, fontWeight: '900' },

  quickRow: { flexDirection: 'row', gap: 10 },
  quickBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
  },
  quickText: { color: colors.text, fontWeight: '900' },

  error: { marginTop: 14, color: '#ff6b6b', fontWeight: '800' },
});
