import { useParams } from 'react-router-dom';
import { ALBUMS, TRACKS } from '../data/catalog';
import { usePlayerStore } from '../store/usePlayerStore';
import pages from '../styles/Pages.module.scss';

export function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const playTrack = usePlayerStore((s) => s.playTrack);
  const favoriteIds = usePlayerStore((s) => s.favoriteIds);
  const toggleFavorite = usePlayerStore((s) => s.toggleFavorite);
  const album = ALBUMS.find((a) => a.id === id);

  if (!album) {
    return (
      <section className={pages.page}>
        <div className={pages.mutedText}>Альбом не найден.</div>
      </section>
    );
  }

  const tracks = TRACKS.filter((t) => t.albumId === album.id);

  return (
    <section className={pages.page}>
      <div className={pages.albumHeader}>
        <img src={album.coverUrl} alt={album.title} className={pages.albumHeroCover} />
        <div className={pages.albumHeroInfo}>
          <h1 className={pages.pageTitle}>{album.title}</h1>
          <p className={pages.mutedText}>
            {album.artist} • {album.year} • {album.genre}
          </p>
          <p className={pages.mutedText}>{album.description}</p>
          {tracks.length > 0 && (
            <div>
              <button
                type="button"
                className={pages.btnPrimary}
                onClick={() =>
                  playTrack(
                    tracks[0].id,
                    tracks.map((t) => t.id),
                    { type: 'album', id: album.id, label: album.title }
                  )
                }
              >
                Запустить альбом целиком
              </button>
            </div>
          )}
        </div>
      </div>

      <ul className={pages.trackList}>
        {tracks.map((t, index) => {
          const isFav = favoriteIds.includes(t.id);
          return (
            <li key={t.id} className={pages.trackItem}>
              <button
                type="button"
                className={pages.trackPlayBtn}
                onClick={() =>
                  playTrack(
                    t.id,
                    tracks.map((x) => x.id),
                    { type: 'album', id: album.id, label: album.title }
                  )
                }
              >
                <span className={pages.albumArtist}>{index + 1}.</span>
                <div className={pages.trackItemMeta}>
                  <div className={pages.trackItemTitle}>{t.title}</div>
                  <div className={pages.trackItemSub}>{t.artist}</div>
                </div>
              </button>
              <div className={pages.trackActions}>
                <button
                  type="button"
                  className={`${pages.btnSecondary} ${isFav ? pages.btnActiveFav : ''}`}
                  onClick={() => toggleFavorite(t.id)}
                >
                  {isFav ? '♥' : '♡'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
