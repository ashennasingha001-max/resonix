import { create } from 'zustand';
import { Audio } from 'expo-av';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Track = {
  uri: string;
  name: string;
};

type PlayerState = {
  // player
  track: Track | null;
  isPlaying: boolean;
  positionMillis: number;
  durationMillis: number;
  error: string | null;
  volume: number; // 0..1

  // internals
  sound: Audio.Sound | null;

  // EQ (just state for now)
  eq: number[]; // 5 bands
  setEqBand: (index: number, value: number) => void;
  applyEq: (values: number[]) => void;
  loadEq: () => Promise<void>;
  saveEq: () => Promise<void>;
  clearEq: () => Promise<void>;

  // Bluetooth
  devices: any[];
  connectedDevice: any | null;
  setDevices: (list: any[]) => void;
  setConnectedDevice: (d: any | null) => void;

  // actions
  pickLocalTrack: () => Promise<void>;
  togglePlay: () => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  stop: () => Promise<void>;
  setVolume: (v: number) => Promise<void>;
  resetAll: () => Promise<void>;
};

const EQ_KEY = 'resonix:eq:v1';
const VOL_KEY = 'resonix:vol:v1';

export const usePlayerStore = create<PlayerState>((set, get) => ({
  track: null,
  isPlaying: false,
  positionMillis: 0,
  durationMillis: 0,
  error: null,
  volume: 1,
  sound: null,

  eq: [0, 0, 0, 0, 0],

  devices: [],
  connectedDevice: null,
  setDevices: (list) => set({ devices: list }),
  setConnectedDevice: (d) => set({ connectedDevice: d }),

  setEqBand: (index, value) => {
    const eq = [...get().eq];
    eq[index] = value;
    set({ eq });
  },

  applyEq: (values) => {
    // Audio EQ real processing expo-av තුල direct support නෑ.
    // අපි දැන් state only තමා store කරන්නේ. Later BLE mapping / DSP කරන්න පුළුවන්.
    const safe = Array.isArray(values) && values.length === 5 ? values : [0, 0, 0, 0, 0];
    set({ eq: safe });
  },

  loadEq: async () => {
    try {
      const raw = await AsyncStorage.getItem(EQ_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 5) {
        set({ eq: parsed.map((n) => Number(n) || 0) });
      }
    } catch (e: any) {
      // ignore
    }
  },

  saveEq: async () => {
    try {
      await AsyncStorage.setItem(EQ_KEY, JSON.stringify(get().eq));
    } catch (e: any) {
      // ignore
    }
  },

  clearEq: async () => {
    try {
      await AsyncStorage.removeItem(EQ_KEY);
    } catch (e: any) {
      // ignore
    }
    set({ eq: [0, 0, 0, 0, 0] });
  },

  pickLocalTrack: async () => {
    try {
      set({ error: null });

      const res = await DocumentPicker.getDocumentAsync({
        type: ['audio/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (res.canceled) return;
      const file = res.assets?.[0];
      if (!file?.uri) return;

      // unload previous
      const prev = get().sound;
      if (prev) {
        try {
          await prev.stopAsync();
          await prev.unloadAsync();
        } catch {}
      }

      // ensure Audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });

      const initialVolume = get().volume ?? 1;

      const { sound, status } = await Audio.Sound.createAsync(
        { uri: file.uri },
        { shouldPlay: false, volume: initialVolume },
        (st) => {
          // playback callback
          if (!st.isLoaded) {
            set({ isPlaying: false });
            return;
          }
          set({
            isPlaying: st.isPlaying ?? false,
            positionMillis: st.positionMillis ?? 0,
            durationMillis: st.durationMillis ?? 0,
          });
        }
      );

      set({
        sound,
        track: { uri: file.uri, name: file.name ?? 'Unknown Track' },
        isPlaying: false,
        positionMillis: (status as any)?.positionMillis ?? 0,
        durationMillis: (status as any)?.durationMillis ?? 0,
      });
    } catch (e: any) {
      set({ error: e?.message ?? 'Failed to pick audio file.' });
    }
  },

  play: async () => {
    const sound = get().sound;
    if (!sound) return;
    try {
      set({ error: null });
      await sound.playAsync();
      set({ isPlaying: true });
    } catch (e: any) {
      set({ error: e?.message ?? 'Play failed.' });
    }
  },

  pause: async () => {
    const sound = get().sound;
    if (!sound) return;
    try {
      set({ error: null });
      await sound.pauseAsync();
      set({ isPlaying: false });
    } catch (e: any) {
      set({ error: e?.message ?? 'Pause failed.' });
    }
  },

  stop: async () => {
    const sound = get().sound;
    if (!sound) return;
    try {
      set({ error: null });
      await sound.stopAsync();
      await sound.setPositionAsync(0);
      set({ isPlaying: false, positionMillis: 0 });
    } catch (e: any) {
      set({ error: e?.message ?? 'Stop failed.' });
    }
  },

  togglePlay: async () => {
    const { sound, isPlaying } = get();
    if (!sound) return;
    if (isPlaying) {
      await get().pause();
    } else {
      await get().play();
    }
  },

  setVolume: async (v: number) => {
    const vol = Math.max(0, Math.min(1, Number(v)));
    set({ volume: vol });
    try {
      await AsyncStorage.setItem(VOL_KEY, String(vol));
    } catch {}

    const sound = get().sound;
    if (sound) {
      try {
        await sound.setVolumeAsync(vol);
      } catch {}
    }
  },

  resetAll: async () => {
    // Settings "Reset all" press කරාම crash වෙලා තිබ්බේ setVolume missing නිසා.
    // මේකෙන් EQ + volume + playback state reset වෙනවා.
    try {
      await get().stop();
    } catch {}

    await get().clearEq();
    await get().setVolume(1);

    set({
      error: null,
      positionMillis: 0,
      durationMillis: 0,
      // track keep කරනවද නැද්ද? -> reset all කියන එකට track remove කරමු
      track: null,
    });
  },
}));

// (Optional) App start එකේ volume load කරගන්න helper
export async function initPlayerStore() {
  try {
    const raw = await AsyncStorage.getItem(VOL_KEY);
    const v = raw ? Number(raw) : 1;
    const vol = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1;
    usePlayerStore.setState({ volume: vol });
  } catch {}
}
