import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { TRACKS } from '../data/catalog';
import { usePlayerStore } from '../store/usePlayerStore';
import pages from '../styles/Pages.module.scss';

export function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const playlist = usePlayerStore((s) => s.playlists.find((p) => p.id === id));
  const renamePlaylist = usePlayerStore((s) => s.renamePlaylist);
  const removeTrackFromPlaylist = usePlayerStore((s) => s.removeTrackFromPlaylist);
  const moveTrackInPlaylist = usePlayerStore((s) => s.moveTrackInPlaylist);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const [title, setTitle] = useState(playlist?.name ?? '');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  useEffect(() => {
    setTitle(playlist?.name ?? '');
  }, [playlist?.id, playlist?.name]);

  if (!playlist) {
    return (
      <section className={pages.page}>
        <div className={pages.mutedText}>Плейлист не найден.</div>
      </section>
    );
  }

  const tracks = playlist.trackIds
    .map((tid) => TRACKS.find((t) => t.id === tid))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <section className={pages.page}>
      <div className={pages.toolbar}>
        <input
          type="text"
          className={pages.input}
          value={title}
          aria-label="Название плейлиста"
          onChange={(e) => {
            setTitle(e.target.value);
            renamePlaylist(playlist.id, e.target.value);
          }}
        />
      </div>

      {tracks.length === 0 ? (
        <p className={pages.mutedText}>Плейлист пуст. Добавьте треки из каталога.</p>
      ) : (
        <ul className={pages.trackList}>
          {tracks.map((track, idx) => (
            <li
              key={track.id}
              className={pages.trackItem}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== idx) {
                  moveTrackInPlaylist(playlist.id, dragIndex, idx);
                }
                setDragIndex(null);
              }}
            >
              <button
                type="button"
                className={pages.trackPlayBtn}
                onClick={() =>
                  playTrack(
                    track.id,
                    tracks.map((t) => t.id),
                    { type: 'playlist', id: playlist.id, label: playlist.name }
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
                  disabled={idx === 0}
                  onClick={() => moveTrackInPlaylist(playlist.id, idx, idx - 1)}
                  aria-label="Переместить вверх"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={pages.btnSecondary}
                  disabled={idx === tracks.length - 1}
                  onClick={() => moveTrackInPlaylist(playlist.id, idx, idx + 1)}
                  aria-label="Переместить вниз"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={pages.btnSecondary}
                  onClick={() => removeTrackFromPlaylist(playlist.id, track.id)}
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
