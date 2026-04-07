import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

type Props = any;

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  home: 'home',
  equalizer: 'options',
  device: 'bluetooth',
  settings: 'settings',
};

export default function GlassTabBar({ state, descriptors, navigation }: Props) {
  return (
    <View style={styles.wrap}>
      <BlurView intensity={28} tint="dark" style={styles.bar}>
        <View style={styles.inner}>
          {state.routes.map((route: any, index: number) => {
            const { options } = descriptors[route.key];
            const label = options.title ?? route.name;

            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const iconName = ICONS[route.name] ?? 'ellipse';

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={({ pressed }) => [
                  styles.item,
                  isFocused && styles.itemFocused,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Ionicons
                  name={iconName}
                  size={20}
                  color={isFocused ? colors.text : 'rgba(234,240,255,0.55)'}
                />
                <Text style={[styles.label, isFocused && styles.labelFocused]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
  bar: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  inner: {
    flexDirection: 'row',
    padding: 10,
    gap: 8,
    justifyContent: 'space-between',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 16,
  },
  itemFocused: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  label: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(234,240,255,0.55)',
  },
  labelFocused: {
    color: colors.text,
  },
});
