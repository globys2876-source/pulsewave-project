import { TRACKS } from '../data/catalog';
import { usePlayerStore } from '../store/usePlayerStore';
import pages from '../styles/Pages.module.scss';

export function FavoritesPage() {
  const favoriteIds = usePlayerStore((s) => s.favoriteIds);
  const toggleFavorite = usePlayerStore((s) => s.toggleFavorite);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const favTracks = favoriteIds
    .map((id) => TRACKS.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <section className={pages.page}>
      <h1 className={pages.pageTitle}>Избранное</h1>
      {favTracks.length === 0 ? (
        <p className={pages.mutedText}>Список избранного пока пуст.</p>
      ) : (
        <ul className={pages.trackList}>
          {favTracks.map((track) => (
            <li key={track.id} className={pages.trackItem}>
              <button
                type="button"
                className={pages.trackPlayBtn}
                onClick={() =>
                  playTrack(
                    track.id,
                    favTracks.map((t) => t.id),
                    { type: 'favorites', label: 'Избранное' }
                  )
                }
              >
                <img src={track.coverUrl} alt={track.title} className={pages.trackThumb} />
                <div className={pages.trackItemMeta}>
                  <div className={pages.trackItemTitle}>{track.title}</div>
                  <div className={pages.trackItemSub}>{track.artist}</div>
                </div>
              </button>
              <div className={pages.trackActions}>
                <button
                  type="button"
                  className={pages.btnSecondary}
                  onClick={() => toggleFavorite(track.id)}
                >
                  Убрать
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
