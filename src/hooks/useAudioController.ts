import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../audio/AudioEngine';
import { TRACKS } from '../data/catalog';
import { usePlayerStore } from '../store/usePlayerStore';

export function useAudioController() {
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const volume = usePlayerStore((s) => s.settings.volume);
  const muted = usePlayerStore((s) => s.settings.muted);
  const setIsPlaying = usePlayerStore((s) => s.setIsPlaying);
  const nextTrack = usePlayerStore((s) => s.nextTrack);
  const setAudioError = usePlayerStore((s) => s.setAudioError);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const currentTrack = TRACKS.find((t) => t.id === currentTrackId) ?? null;

  const fallbackDurationRef = useRef<number>(0);
  const nextTrackRef = useRef(nextTrack);
  const setAudioErrorRef = useRef(setAudioError);
  const setIsPlayingRef = useRef(setIsPlaying);

  useEffect(() => {
    fallbackDurationRef.current = currentTrack?.duration ?? 0;
  }, [currentTrack?.duration]);

  useEffect(() => {
    nextTrackRef.current = nextTrack;
    setAudioErrorRef.current = setAudioError;
    setIsPlayingRef.current = setIsPlaying;
  }, [nextTrack, setAudioError, setIsPlaying]);

  useEffect(() => {
    const audio = audioEngine.element;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const handleLoadedMetadata = () => {
      const realDuration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      setDuration(realDuration || fallbackDurationRef.current || 0);
    };
    const handleEnded = () => nextTrackRef.current();
    const handleError = () => {
      if (!audio.getAttribute('src')) return;
      setAudioErrorRef.current('Не удалось загрузить аудиофайл. Выберите другой трек или переключитесь.');
      setIsPlayingRef.current(false);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    const audio = audioEngine.element;
    if (!currentTrack) {
      audio.pause();
      audio.removeAttribute('src');
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    if (audio.src !== currentTrack.audioUrl) {
      audio.src = currentTrack.audioUrl;
      audio.load();
      setCurrentTime(0);
      setDuration(currentTrack.duration);
    }
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioEngine.element;
    if (!currentTrack) return;

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlayingRef.current(false);
      });
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    audioEngine.element.volume = muted ? 0 : volume;
  }, [volume, muted]);

  const seekTo = (sec: number) => {
    const audio = audioEngine.element;
    const target = Math.max(0, Math.min(sec, duration || 0));
    audio.currentTime = target;
    setCurrentTime(target);
  };

  return { currentTrack, currentTime, duration, seekTo };
}
