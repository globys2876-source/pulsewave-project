import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayerStore } from '../store/usePlayerStore';
import pages from '../styles/Pages.module.scss';

export function PlaylistsPage() {
  const [name, setName] = useState('');
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const playlists = usePlayerStore((s) => s.playlists);
  const createPlaylist = usePlayerStore((s) => s.createPlaylist);
  const deletePlaylist = usePlayerStore((s) => s.deletePlaylist);
  const importPlaylists = usePlayerStore((s) => s.importPlaylists);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createPlaylist(name);
    if (created) {
      setName('');
      setStatusMsg(`Плейлист «${created.name}» создан.`);
    }
  };

  const handleExport = () => {
    setImportText(JSON.stringify(playlists, null, 2));
    setStatusMsg('Плейлисты выгружены в JSON ниже.');
  };

  const handleImport = () => {
    const res = importPlaylists(importText);
    setStatusMsg(res.ok ? `Импортировано плейлистов: ${res.count}` : res.error || 'Ошибка импорта');
  };

  return (
    <section className={pages.page}>
      <h1 className={pages.pageTitle}>Мои плейлисты</h1>

      <form onSubmit={handleCreate} className={pages.toolbar}>
        <input
          type="text"
          className={pages.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Название нового плейлиста"
        />
        <button type="submit" className={pages.btnPrimary}>
          Создать
        </button>
      </form>

      <ul className={pages.trackList}>
        {playlists.map((pl) => (
          <li key={pl.id} className={pages.playlistRow}>
            <div>
              <Link to={`/playlist/${pl.id}`} className={pages.playlistLink}>
                {pl.name}
              </Link>{' '}
              <span className={pages.mutedText}>({pl.trackIds.length} треков)</span>
            </div>
            <button
              type="button"
              className={pages.btnSecondary}
              onClick={() => deletePlaylist(pl.id)}
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>

      <div className={pages.ioSection}>
        <h2 className={pages.sectionTitle}>Импорт / Экспорт JSON</h2>
        <div className={pages.toolbar}>
          <button type="button" className={pages.btnSecondary} onClick={handleExport}>
            Экспортировать в JSON
          </button>
          <button type="button" className={pages.btnSecondary} onClick={handleImport}>
            Импортировать из JSON
          </button>
        </div>
        <textarea
          rows={6}
          className={pages.textarea}
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
        />
      </div>

      {statusMsg && <p className={pages.statusMsg}>{statusMsg}</p>}
    </section>
  );
}
