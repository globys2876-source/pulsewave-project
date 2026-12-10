import type { Album, Track } from '../types/music';

export const GENRES = [
  'Synthwave',
  'Lo-Fi',
  'Ambient',
  'Deep House',
  'Indie Electronic',
  'Downtempo',
] as const;

export const ALBUMS: Album[] = [
  {
    id: 'alb-neon-horizon',
    title: 'Neon Horizon',
    artist: 'Kairo Vance',
    year: 2025,
    genre: 'Synthwave',
    coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&q=80',
    description: 'Ночные синтезаторы, тёплый аналоговый бас и горизонт мегаполиса.',
  },
  {
    id: 'alb-rain-on-glass',
    title: 'Rain on Glass',
    artist: 'Mina Sol',
    year: 2024,
    genre: 'Lo-Fi',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80',
    description: 'Мягкие ударные, виниловый треск и спокойные аккорды электропиано.',
  },
  {
    id: 'alb-orbital-drift',
    title: 'Orbital Drift',
    artist: 'Aetheris',
    year: 2025,
    genre: 'Ambient',
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80',
    description: 'Медленные космические пэды и глубокие реверберации для фокуса.',
  },
  {
    id: 'alb-velvet-pulse',
    title: 'Velvet Pulse',
    artist: 'Daria Moon',
    year: 2025,
    genre: 'Deep House',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80',
    description: 'Упругий грув, бархатные аккорды и вечерняя энергия танцпола.',
  },
  {
    id: 'alb-glass-echoes',
    title: 'Glass Echoes',
    artist: 'Northbound',
    year: 2024,
    genre: 'Indie Electronic',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80',
    description: 'Гитарные арпеджио, электронные биты и меланхоличный вокал.',
  },
  {
    id: 'alb-submerged-light',
    title: 'Submerged Light',
    artist: 'Sora & Co',
    year: 2025,
    genre: 'Downtempo',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&q=80',
    description: 'Расслабленный темп, тёплые суб-басы и кинематографическая атмосфера.',
  },
];

export const TRACKS: Track[] = Array.from({ length: 28 }, (_, idx) => {
  const num = idx + 1;
  const album = ALBUMS[idx % ALBUMS.length];
  const soundHelixIndex = (idx % 16) + 1;

  return {
    id: `trk-${String(num).padStart(2, '0')}`,
    title: `${album.title} — Part ${Math.ceil(num / ALBUMS.length)}.${(idx % 5) + 1}`,
    artist: album.artist,
    album: album.title,
    albumId: album.id,
    coverUrl: album.coverUrl,
    audioUrl: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${soundHelixIndex}.mp3`,
    duration: 165 + ((idx * 19) % 110),
    genre: album.genre,
    bpm: 84 + ((idx * 7) % 42),
  };
});
