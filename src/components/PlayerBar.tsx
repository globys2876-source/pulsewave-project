import {
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import styles from '../styles/Player.module.scss';
import { usePlayerStore } from '../store/usePlayerStore';
import { useAudioController } from '../hooks/useAudioController';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function PlayerBar() {
  const { currentTrack, currentTime, duration, seekTo } = useAudioController();
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const volume = usePlayerStore((s) => s.settings.volume);
  const muted = usePlayerStore((s) => s.settings.muted);
  const repeatMode = usePlayerStore((s) => s.settings.repeatMode);
  const shuffle = usePlayerStore((s) => s.settings.shuffle);
  const audioError = usePlayerStore((s) => s.audioError);

  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextTrack = usePlayerStore((s) => s.nextTrack);
  const prevTrack = usePlayerStore((s) => s.prevTrack);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const setRepeatMode = usePlayerStore((s) => s.setRepeatMode);

  const cycleRepeat = () => {
    const next = repeatMode === 'off' ? 'all' : repeatMode === 'all' ? 'one' : 'off';
    setRepeatMode(next);
  };

  const repeatLabel =
    repeatMode === 'off' ? 'Повтор выключен' : repeatMode === 'all' ? 'Повтор очереди' : 'Повтор трека';

  return (
    <footer className={styles.playerBar} aria-label="Аудиоплеер">
      <div className={styles.trackInfo}>
        {currentTrack ? (
          <>
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              className={styles.coverThumb}
            />
            <div className={styles.trackMeta}>
              <div className={styles.trackTitle}>{currentTrack.title}</div>
              <div className={styles.trackArtist}>{currentTrack.artist}</div>
              {audioError && (
                <div role="alert" className={styles.errorBanner}>
                  {audioError}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className={styles.trackMeta}>
            <div className={styles.trackArtist}>Выберите трек для воспроизведения</div>
          </div>
        )}
      </div>

      <div className={styles.centerControls}>
        <div className={styles.buttonsRow}>
          <button
            type="button"
            className={`${styles.iconBtn} ${shuffle ? styles.iconBtnActive : ''}`}
            onClick={toggleShuffle}
            aria-pressed={shuffle}
            aria-label="Перемешать"
            title="Перемешать"
          >
            <Shuffle size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={styles.iconBtn}
            onClick={prevTrack}
            aria-label="Предыдущий трек"
            title="Предыдущий трек"
          >
            <SkipBack size={18} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={styles.playBtn}
            onClick={togglePlay}
            aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
            title={isPlaying ? 'Пауза' : 'Воспроизвести'}
          >
            {isPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className={styles.iconBtn}
            onClick={nextTrack}
            aria-label="Следующий трек"
            title="Следующий трек"
          >
            <SkipForward size={18} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`${styles.iconBtn} ${repeatMode !== 'off' ? styles.iconBtnActive : ''}`}
            onClick={cycleRepeat}
            aria-label={repeatLabel}
            title={repeatLabel}
          >
            {repeatMode === 'one' ? (
              <Repeat1 size={16} aria-hidden="true" />
            ) : (
              <Repeat size={16} aria-hidden="true" />
            )}
          </button>
        </div>

        <div className={styles.seekRow}>
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            className={styles.range}
            min={0}
            max={duration || 1}
            value={Math.min(currentTime, duration || 1)}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Перемотка трека"
          />
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className={styles.rightControls}>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={toggleMute}
          aria-label={muted || volume === 0 ? 'Включить звук' : 'Выключить звук'}
          title={muted || volume === 0 ? 'Включить звук' : 'Выключить звук'}
        >
          {muted || volume === 0 ? (
            <VolumeX size={18} aria-hidden="true" />
          ) : (
            <Volume2 size={18} aria-hidden="true" />
          )}
        </button>
        <input
          type="range"
          className={styles.volumeRange}
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Громкость"
        />
      </div>
    </footer>
  );
}
