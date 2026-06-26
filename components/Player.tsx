"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { formatDuration } from "@/lib/format";
import { usePlayerStore } from "@/store/usePlayerStore";

export default function Player() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const {
    currentSong,
    isPlaying,
    volume,
    progress,
    togglePlay,
    setVolume,
    setProgress,
    next,
    previous,
  } = usePlayerStore();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (isPlaying) {
      void audio.play().catch(() => {
        usePlayerStore.getState().pause();
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentSong?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) {
      return;
    }

    audio.src = currentSong.audioUrl;
    audio.load();
    setProgress(0);

    if (isPlaying) {
      void audio.play().catch(() => {
        usePlayerStore.getState().pause();
      });
    }
  }, [currentSong?.id, currentSong?.audioUrl, isPlaying, setProgress]);

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    setProgress(audio.currentTime);
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.currentTime = value;
    setProgress(value);
  };

  const handleEnded = () => {
    next();
  };

  const duration = currentSong?.duration ?? 0;

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-spotify-elevated px-4 py-3">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="metadata"
      />

      <div className="mx-auto grid max-w-[1800px] grid-cols-[1fr_2fr_1fr] items-center gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {currentSong ? (
            <>
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-spotify-card">
                {currentSong.imageUrl ? (
                  <Image
                    src={currentSong.imageUrl}
                    alt={currentSong.title}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {currentSong.title}
                </p>
                <p className="truncate text-xs text-spotify-muted">
                  {currentSong.artist.name}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-spotify-muted">No track selected</p>
          )}
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Shuffle"
              className="text-spotify-muted transition-colors hover:text-white"
            >
              <Shuffle className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Previous track"
              onClick={previous}
              className="text-spotify-muted transition-colors hover:text-white"
            >
              <SkipBack className="h-5 w-5 fill-current" />
            </button>
            <button
              type="button"
              aria-label={isPlaying ? "Pause" : "Play"}
              onClick={togglePlay}
              disabled={!currentSong}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current pl-0.5" />
              )}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={next}
              className="text-spotify-muted transition-colors hover:text-white"
            >
              <SkipForward className="h-5 w-5 fill-current" />
            </button>
            <button
              type="button"
              aria-label="Repeat"
              className="text-spotify-muted transition-colors hover:text-white"
            >
              <Repeat className="h-4 w-4" />
            </button>
          </div>

          <div className="flex w-full max-w-md items-center gap-2">
            <span className="w-10 text-right text-xs text-spotify-muted">
              {formatDuration(Math.floor(progress))}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 1}
              value={Math.min(progress, duration || 0)}
              onChange={(event) => handleSeek(Number(event.target.value))}
              className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-spotify-green"
              disabled={!currentSong}
            />
            <span className="w-10 text-xs text-spotify-muted">
              {formatDuration(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Volume2 className="h-4 w-4 text-spotify-muted" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-white/20 accent-spotify-green"
          />
        </div>
      </div>
    </footer>
  );
}
