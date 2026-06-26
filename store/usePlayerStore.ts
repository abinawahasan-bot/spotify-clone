import { create } from "zustand";

export interface PlayerSong {
  id: string;
  title: string;
  audioUrl: string;
  duration: number;
  imageUrl?: string | null;
  artist: {
    id: string;
    name: string;
  };
}

interface PlayerState {
  currentSong: PlayerSong | null;
  isPlaying: boolean;
  volume: number;
  queue: PlayerSong[];
  queueIndex: number;
  progress: number;
  setSong: (song: PlayerSong, queue?: PlayerSong[], index?: number) => void;
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
  setVolume: (volume: number) => void;
  setProgress: (progress: number) => void;
  next: () => void;
  previous: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  volume: 0.7,
  queue: [],
  queueIndex: 0,
  progress: 0,

  setSong: (song, queue, index = 0) => {
    const nextQueue = queue && queue.length > 0 ? queue : [song];
    const nextIndex =
      queue && queue.length > 0
        ? Math.max(
            0,
            queue.findIndex((item) => item.id === song.id),
          )
        : index;

    set({
      currentSong: song,
      queue: nextQueue,
      queueIndex: nextIndex >= 0 ? nextIndex : 0,
      isPlaying: true,
      progress: 0,
    });
  },

  togglePlay: () => {
    set((state) => ({ isPlaying: !state.isPlaying }));
  },

  play: () => {
    set({ isPlaying: true });
  },

  pause: () => {
    set({ isPlaying: false });
  },

  setVolume: (volume) => {
    set({ volume: Math.min(1, Math.max(0, volume)) });
  },

  setProgress: (progress) => {
    set({ progress: Math.max(0, progress) });
  },

  next: () => {
    const { queue, queueIndex } = get();
    if (queue.length === 0) {
      return;
    }

    const nextIndex = queueIndex + 1 >= queue.length ? 0 : queueIndex + 1;
    set({
      queueIndex: nextIndex,
      currentSong: queue[nextIndex],
      isPlaying: true,
      progress: 0,
    });
  },

  previous: () => {
    const { queue, queueIndex, progress } = get();
    if (queue.length === 0) {
      return;
    }

    if (progress > 3) {
      set({ progress: 0 });
      return;
    }

    const previousIndex =
      queueIndex - 1 < 0 ? queue.length - 1 : queueIndex - 1;
    set({
      queueIndex: previousIndex,
      currentSong: queue[previousIndex],
      isPlaying: true,
      progress: 0,
    });
  },
}));
