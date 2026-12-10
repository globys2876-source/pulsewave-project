import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GENRES, TRACKS } from '../data/catalog';
import { usePlayerStore } from '../store/usePlayerStore';
import pages from '../styles/Pages.module.scss';

export function CatalogPage() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>(params.get('genre') || 'ALL');
  const [sortBy, setSortBy] = useState<'title' | 'artist'>('title');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  const playTrack = usePlayerStore((s) => s.playTrack);
  const favoriteIds = usePlayerStore((s) => s.favoriteIds);
  const toggleFavorite = usePlayerStore((s) => s.toggleFavorite);
  const playlists = usePlayerStore((s) => s.playlists);
  const addTrackToPlaylist = usePlayerStore((s) => s.addTrackToPlaylist);

  const activePlaylistId = selectedPlaylistId || playlists[0]?.id || '';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRACKS.filter((t) => {
      const genreOk = selectedGenre === 'ALL' || t.genre === selectedGenre;
      const queryOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q);
      return genreOk && queryOk;
    }).sort((a, b) => a[sortBy].localeCompare(b[sortBy], 'ru'));
  }, [query, selectedGenre, sortBy]);

  const handleAddToPlaylist = (trackId: string, trackTitle: string) => {
    if (!activePlaylistId) return;
    const added = addTrackToPlaylist(activePlaylistId, trackId);
    const plName = playlists.find((p) => p.id === activePlaylistId)?.name ?? 'плейлист';
    setNotice(
      added
        ? `Трек «${trackTitle}» добавлен в «${plName}».`
        : `Трек «${trackTitle}» уже есть в «${plName}».`
    );
  };

  return (
    <section className={pages.page}>
      <h1 className={pages.pageTitle}>Каталог треков</h1>

      <div className={pages.toolbar}>
        <input
          type="search"
          className={pages.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по названию, исполнителю, альбому"
        />
        <select
          className={pages.select}
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
          aria-label="Фильтр по жанру"
        >
          <option value="ALL">Все жанры</option>
          {GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <select
          className={pages.select}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'title' | 'artist')}
          aria-label="Сортировка"
        >
          <option value="title">По названию</option>
          <option value="artist">По исполнителю</option>
        </select>
        {playlists.length > 0 && (
          <select
            className={pages.select}
            value={activePlaylistId}
            onChange={(e) => setSelectedPlaylistId(e.target.value)}
            aria-label="Целевой плейлист"
          >
            {playlists.map((p) => (
              <option key={p.id} value={p.id}>
                Плейлист: {p.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {notice && <p className={pages.statusMsg}>{notice}</p>}

      {filtered.length === 0 ? (
        <p className={pages.mutedText}>Ничего не найдено по текущим фильтрам.</p>
      ) : (
        <ul className={pages.trackList}>
          {filtered.map((track) => {
            const isFav = favoriteIds.includes(track.id);
            return (
              <li key={track.id} className={pages.trackItem}>
                <button
                  type="button"
                  className={pages.trackPlayBtn}
                  onClick={() =>
                    playTrack(
                      track.id,
                      filtered.map((x) => x.id),
                      { type: 'search', label: 'Каталог' }
                    )
                  }
                >
                  <img src={track.coverUrl} alt={track.title} className={pages.trackThumb} />
                  <div className={pages.trackItemMeta}>
                    <div className={pages.trackItemTitle}>{track.title}</div>
                    <div className={pages.trackItemSub}>
                      {track.artist} • {track.genre}
                    </div>
                  </div>
                </button>
                <div className={pages.trackActions}>
                  {activePlaylistId && (
                    <button
                      type="button"
                      className={pages.btnSecondary}
                      onClick={() => handleAddToPlaylist(track.id, track.title)}
                    >
                      + В плейлист
                    </button>
                  )}
                  <button
                    type="button"
                    className={`${pages.btnSecondary} ${isFav ? pages.btnActiveFav : ''}`}
                    onClick={() => toggleFavorite(track.id)}
                  >
                    {isFav ? '♥ В избранном' : '♡ В избранное'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
