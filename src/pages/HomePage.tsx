import { Link } from 'react-router-dom';
import { ALBUMS, GENRES, TRACKS } from '../data/catalog';
import { usePlayerStore } from '../store/usePlayerStore';
import pages from '../styles/Pages.module.scss';

export function HomePage() {
  const playTrack = usePlayerStore((s) => s.playTrack);
  const recentlyPlayedIds = usePlayerStore((s) => s.recentlyPlayedIds);

  const recentTracks = recentlyPlayedIds
    .map((id) => TRACKS.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <section className={pages.page}>
      <h1 className={pages.pageTitle}>Главная</h1>

      <div>
        <h2 className={pages.sectionTitle}>Альбомы и подборки</h2>
        <div className={pages.albumsGrid}>
          {ALBUMS.map((album) => (
            <Link key={album.id} to={`/album/${album.id}`} className={pages.albumCard}>
              <img src={album.coverUrl} alt={album.title} className={pages.albumCover} />
              <div className={pages.albumTitle}>{album.title}</div>
              <div className={pages.albumArtist}>{album.artist}</div>
            </Link>
          ))}
        </div>
      </div>

      <div>
        <h2 className={pages.sectionTitle}>Недавно прослушанные</h2>
        <ul className={pages.trackList}>
          {recentTracks.map((track) => (
            <li key={track.id} className={pages.trackItem}>
              <button
                type="button"
                className={pages.trackPlayBtn}
                onClick={() =>
                  playTrack(
                    track.id,
                    recentTracks.map((t) => t.id),
                    { type: 'home', label: 'Недавно прослушанные' }
                  )
                }
              >
                <img src={track.coverUrl} alt={track.title} className={pages.trackThumb} />
                <div className={pages.trackItemMeta}>
                  <div className={pages.trackItemTitle}>{track.title}</div>
                  <div className={pages.trackItemSub}>{track.artist}</div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className={pages.sectionTitle}>Жанры</h2>
        <div className={pages.genresRow}>
          {GENRES.map((genre) => (
            <Link
              key={genre}
              to={`/catalog?genre=${encodeURIComponent(genre)}`}
              className={pages.genreChip}
            >
              {genre}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
