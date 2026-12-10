export type RepeatMode = 'off' | 'all' | 'one';

export type QueueSourceType =
  | 'catalog'
  | 'album'
  | 'playlist'
  | 'favorites'
  | 'search'
  | 'home';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumId: string;
  coverUrl: string;
  audioUrl: string;
  duration: number;
  genre: string;
  bpm?: number;
  mood?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  genre: string;
  coverUrl: string;
  description: string;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  trackIds: string[];
  createdAt: string;
}

export interface QueueSource {
  type: QueueSourceType;
  id?: string;
  label: string;
}

export interface PlayerSettings {
  volume: number;
  muted: boolean;
  repeatMode: RepeatMode;
  shuffle: boolean;
}
