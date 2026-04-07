import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';


import GlassBackground from '../components/GlassBackground';
import GlassCard from '../components/GlassCard';
import AnimatedPress from '../components/AnimatedPress';
import { colors } from '../theme/colors';
import { usePlayerStore } from '../state/usePlayerStore';

export default function Device() {
  const {
    devices,
    connectedDevice,
    setDevices,
    setConnectedDevice,
  } = usePlayerStore();

  const [isScanning, setIsScanning] = useState(false);

  const startScan = async () => {
    setIsScanning(true);
    setDevices([]);

    const found: any[] = [];

    await Bluetooth.startScanningAsync();

    Bluetooth.addDeviceDiscoveredListener((device) => {
      if (device.name && !found.find(d => d.id === device.id)) {
        found.push(device);
        setDevices([...found]);
      }
    });

    setTimeout(async () => {
      await Bluetooth.stopScanningAsync();
      setIsScanning(false);
    }, 8000);
  };

  const connect = async (device: any) => {
    await device.connectAsync();
    setConnectedDevice(device);
  };

  const disconnect = async () => {
    if (connectedDevice) {
      await connectedDevice.disconnectAsync();
      setConnectedDevice(null);
    }
  };

  return (
    <GlassBackground>
      <View style={styles.container}>
        <Text style={styles.title}>Bluetooth Devices</Text>

        <AnimatedPress
          onPress={startScan}
          style={styles.scanBtn}
        >
          <Text style={styles.scanText}>
            {isScanning ? 'Scanning...' : 'Scan for Devices'}
          </Text>
        </AnimatedPress>

        {connectedDevice && (
          <GlassCard style={{ marginTop: 14 }}>
            <Text style={styles.connected}>
              Connected: {connectedDevice.name}
            </Text>

            <AnimatedPress onPress={disconnect} style={styles.disconnectBtn}>
              <Text style={styles.disconnectText}>Disconnect</Text>
            </AnimatedPress>
          </GlassCard>
        )}

        <FlatList
          data={devices}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <GlassCard style={{ marginTop: 10 }}>
              <View style={styles.row}>
                <Text style={styles.deviceName}>{item.name}</Text>

                <AnimatedPress
                  onPress={() => connect(item)}
                  style={styles.connectBtn}
                >
                  <Text style={styles.connectText}>Connect</Text>
                </AnimatedPress>
              </View>
            </GlassCard>
          )}
        />
      </View>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },

  scanBtn: {
    marginTop: 20,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  scanText: { color: colors.text, fontWeight: '800', textAlign: 'center' },

  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  deviceName: { color: colors.text, fontWeight: '700' },

  connectBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  connectText: { color: colors.text, fontWeight: '800' },

  disconnectBtn: {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255,80,80,0.2)',
  },
  disconnectText: { color: '#ff8080', fontWeight: '800' },

  connected: { color: '#4ade80', fontWeight: '800' },
});
