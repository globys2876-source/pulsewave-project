import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TRACKS } from '../data/catalog';
import type { PlayerSettings, Playlist, QueueSource, RepeatMode } from '../types/music';

export function buildShuffledOrder(queueIds: string[], currentTrackId: string | null): string[] {
  const pool = currentTrackId ? queueIds.filter((id) => id !== currentTrackId) : [...queueIds];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return currentTrackId ? [currentTrackId, ...pool] : pool;
}

export function resolveNextTrackId(params: {
  queueIds: string[];
  shuffleOrder: string[];
  currentTrackId: string | null;
  repeatMode: RepeatMode;
  shuffle: boolean;
  direction: 'next' | 'prev';
}): string | null {
  const { queueIds, shuffleOrder, currentTrackId, repeatMode, shuffle, direction } = params;
  if (queueIds.length === 0) return null;

  if (direction === 'next' && repeatMode === 'one' && currentTrackId) {
    return currentTrackId;
  }

  const activeList = shuffle && shuffleOrder.length > 0 ? shuffleOrder : queueIds;
  const idx = currentTrackId ? activeList.indexOf(currentTrackId) : -1;

  if (direction === 'next') {
    if (idx === -1) return activeList[0] ?? null;
    if (idx + 1 < activeList.length) return activeList[idx + 1];
    return repeatMode === 'all' ? activeList[0] : null;
  } else {
    if (idx === -1) return activeList[0] ?? null;
    if (idx - 1 >= 0) return activeList[idx - 1];
    return repeatMode === 'all' ? activeList[activeList.length - 1] : activeList[0];
  }
}

interface PlayerStoreState {
  currentTrackId: string | null;
  isPlaying: boolean;
  queueIds: string[];
  shuffleOrder: string[];
  queueSource: QueueSource;
  recentlyPlayedIds: string[];
  favoriteIds: string[];
  playlists: Playlist[];
  settings: PlayerSettings;
  audioError: string | null;

  playTrack: (trackId: string, newQueueIds?: string[], source?: QueueSource) => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  addToQueue: (trackId: string) => void;
  removeFromQueue: (trackId: string) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setRepeatMode: (mode: RepeatMode) => void;
  toggleShuffle: () => void;
  toggleFavorite: (trackId: string) => void;
  createPlaylist: (name: string, description?: string) => Playlist | null;
  renamePlaylist: (playlistId: string, name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => boolean;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  moveTrackInPlaylist: (playlistId: string, fromIndex: number, toIndex: number) => void;
  importPlaylists: (rawJson: string) => { ok: boolean; count: number; error?: string };
  setAudioError: (err: string | null) => void;
}

const DEFAULT_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-evening-focus',
    name: 'Вечерний фокус',
    description: 'Спокойные треки для работы и чтения',
    trackIds: TRACKS.slice(0, 5).map((t) => t.id),
    createdAt: '2026-01-15T18:00:00.000Z',
  },
  {
    id: 'pl-night-drive',
    name: 'Ночной драйв',
    description: 'Синты и глубокий пульс',
    trackIds: TRACKS.slice(5, 10).map((t) => t.id),
    createdAt: '2026-01-20T21:30:00.000Z',
  },
];

export const usePlayerStore = create<PlayerStoreState>()(
  persist(
    (set, get) => ({
      currentTrackId: TRACKS[0]?.id ?? null,
      isPlaying: false,
      queueIds: TRACKS.slice(0, 12).map((t) => t.id),
      shuffleOrder: [],
      queueSource: { type: 'catalog', label: 'Каталог' },
      recentlyPlayedIds: TRACKS.slice(0, 6).map((t) => t.id),
      favoriteIds: [TRACKS[0].id, TRACKS[2].id, TRACKS[4].id],
      playlists: DEFAULT_PLAYLISTS,
      settings: {
        volume: 0.75,
        muted: false,
        repeatMode: 'off',
        shuffle: false,
      },
      audioError: null,

      playTrack: (trackId, newQueueIds, source) => {
        const exists = TRACKS.some((t) => t.id === trackId);
        if (!exists) {
          set({ audioError: `Трек "${trackId}" не найден в каталоге.`, isPlaying: false });
          return;
        }
        const state = get();
        const queueIds =
          newQueueIds && newQueueIds.length > 0
            ? newQueueIds
            : state.queueIds.includes(trackId)
              ? state.queueIds
              : [...state.queueIds, trackId];
        const shuffleOrder = state.settings.shuffle ? buildShuffledOrder(queueIds, trackId) : [];
        const recentlyPlayedIds = [trackId, ...state.recentlyPlayedIds.filter((id) => id !== trackId)].slice(0, 12);

        set({
          currentTrackId: trackId,
          queueIds,
          shuffleOrder,
          queueSource: source ?? state.queueSource,
          recentlyPlayedIds,
          isPlaying: true,
          audioError: null,
        });
      },

      togglePlay: () => {
        const { currentTrackId, isPlaying, queueIds } = get();
        if (!currentTrackId && queueIds.length > 0) {
          get().playTrack(queueIds[0]);
          return;
        }
        set({ isPlaying: !isPlaying, audioError: null });
      },

      setIsPlaying: (playing) => set({ isPlaying: playing }),

      nextTrack: () => {
        const state = get();
        const nextId = resolveNextTrackId({
          queueIds: state.queueIds,
          shuffleOrder: state.shuffleOrder,
          currentTrackId: state.currentTrackId,
          repeatMode: state.settings.repeatMode,
          shuffle: state.settings.shuffle,
          direction: 'next',
        });
        if (!nextId) {
          set({ isPlaying: false });
          return;
        }
        const recentlyPlayedIds = [nextId, ...state.recentlyPlayedIds.filter((id) => id !== nextId)].slice(0, 12);
        set({ currentTrackId: nextId, recentlyPlayedIds, isPlaying: true, audioError: null });
      },

      prevTrack: () => {
        const state = get();
        const prevId = resolveNextTrackId({
          queueIds: state.queueIds,
          shuffleOrder: state.shuffleOrder,
          currentTrackId: state.currentTrackId,
          repeatMode: state.settings.repeatMode,
          shuffle: state.settings.shuffle,
          direction: 'prev',
        });
        if (!prevId) return;
        set({ currentTrackId: prevId, isPlaying: true, audioError: null });
      },

      addToQueue: (trackId) => {
        const state = get();
        const nextQueue = [...state.queueIds, trackId];
        const nextShuffle = state.settings.shuffle
          ? [...state.shuffleOrder, ...(state.shuffleOrder.includes(trackId) ? [] : [trackId])]
          : state.shuffleOrder;
        set({ queueIds: nextQueue, shuffleOrder: nextShuffle });
      },

      removeFromQueue: (trackId) => {
        const state = get();
        const isCurrent = state.currentTrackId === trackId;
        const remaining = state.queueIds.filter((id) => id !== trackId);
        const remainingShuffle = state.shuffleOrder.filter((id) => id !== trackId);

        if (isCurrent) {
          const nextId = remaining[0] ?? null;
          set({
            queueIds: remaining,
            shuffleOrder: remainingShuffle,
            currentTrackId: nextId,
            isPlaying: Boolean(nextId) && state.isPlaying,
            audioError: null,
          });
        } else {
          set({ queueIds: remaining, shuffleOrder: remainingShuffle });
        }
      },

      setVolume: (volume) => {
        const clamped = Math.max(0, Math.min(1, volume));
        set((s) => ({
          settings: { ...s.settings, volume: clamped, muted: clamped === 0 ? true : false },
        }));
      },

      toggleMute: () => {
        set((s) => ({
          settings: { ...s.settings, muted: !s.settings.muted },
        }));
      },

      setRepeatMode: (repeatMode) => {
        set((s) => ({ settings: { ...s.settings, repeatMode } }));
      },

      toggleShuffle: () => {
        set((s) => {
          const nextShuffle = !s.settings.shuffle;
          return {
            settings: { ...s.settings, shuffle: nextShuffle },
            shuffleOrder: nextShuffle ? buildShuffledOrder(s.queueIds, s.currentTrackId) : [],
          };
        });
      },

      toggleFavorite: (trackId) => {
        set((s) => {
          const exists = s.favoriteIds.includes(trackId);
          return {
            favoriteIds: exists ? s.favoriteIds.filter((id) => id !== trackId) : [trackId, ...s.favoriteIds],
          };
        });
      },

      createPlaylist: (name, description) => {
        const trimmed = name.trim();
        if (!trimmed) return null;
        const created: Playlist = {
          id: `pl-${Date.now().toString(36)}`,
          name: trimmed,
          description: description?.trim() || undefined,
          trackIds: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ playlists: [created, ...s.playlists] }));
        return created;
      },

      renamePlaylist: (playlistId, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((s) => ({
          playlists: s.playlists.map((p) => (p.id === playlistId ? { ...p, name: trimmed } : p)),
        }));
      },

      deletePlaylist: (playlistId) => {
        set((s) => ({ playlists: s.playlists.filter((p) => p.id !== playlistId) }));
      },

      addTrackToPlaylist: (playlistId, trackId) => {
        const pl = get().playlists.find((p) => p.id === playlistId);
        if (!pl || pl.trackIds.includes(trackId)) return false;
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === playlistId ? { ...p, trackIds: [...p.trackIds, trackId] } : p
          ),
        }));
        return true;
      },

      removeTrackFromPlaylist: (playlistId, trackId) => {
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === playlistId ? { ...p, trackIds: p.trackIds.filter((id) => id !== trackId) } : p
          ),
        }));
      },

      moveTrackInPlaylist: (playlistId, fromIndex, toIndex) => {
        set((s) => ({
          playlists: s.playlists.map((p) => {
            if (p.id !== playlistId) return p;
            if (fromIndex < 0 || toIndex < 0 || fromIndex >= p.trackIds.length || toIndex >= p.trackIds.length) {
              return p;
            }
            const next = [...p.trackIds];
            const [moved] = next.splice(fromIndex, 1);
            next.splice(toIndex, 0, moved);
            return { ...p, trackIds: next };
          }),
        }));
      },

      importPlaylists: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson);
          const list = Array.isArray(parsed) ? parsed : parsed?.playlists;
          if (!Array.isArray(list)) {
            return { ok: false, count: 0, error: 'Ожидался массив плейлистов в JSON.' };
          }
          const validTrackIds = new Set(TRACKS.map((t) => t.id));
          const imported: Playlist[] = [];
          for (const item of list) {
            if (item && typeof item.name === 'string' && item.name.trim() && Array.isArray(item.trackIds)) {
              imported.push({
                id: `pl-imp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
                name: item.name.trim(),
                description: typeof item.description === 'string' ? item.description : undefined,
                trackIds: Array.from(
                  new Set(item.trackIds.filter((id: unknown) => typeof id === 'string' && validTrackIds.has(id)))
                ),
                createdAt: new Date().toISOString(),
              });
            }
          }
          if (imported.length === 0) {
            return { ok: false, count: 0, error: 'Не найдено корректных плейлистов для импорта.' };
          }
          set((s) => ({ playlists: [...imported, ...s.playlists] }));
          return { ok: true, count: imported.length };
        } catch {
          return { ok: false, count: 0, error: 'Ошибка парсинга JSON.' };
        }
      },

      setAudioError: (audioError) => set({ audioError }),
    }),
    {
      name: 'pulsewave-store-v1',
      partialize: (state) => ({
        recentlyPlayedIds: state.recentlyPlayedIds,
        favoriteIds: state.favoriteIds,
        playlists: state.playlists,
        settings: state.settings,
        queueIds: state.queueIds,
        currentTrackId: state.currentTrackId,
      }),
    }
  )
);
