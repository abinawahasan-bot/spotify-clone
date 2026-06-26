"use client";

import Image from "next/image";
import { Clock3, Heart, Pause, Play } from "lucide-react";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PlayerSong, usePlayerStore } from "@/store/usePlayerStore";

interface TrackRowProps {
  song: PlayerSong & {
    album?: {
      title: string;
    } | null;
  };
  index: number;
  queue?: PlayerSong[];
  showAlbum?: boolean;
  liked?: boolean;
  onToggleLike?: (songId: string) => void;
}

export default function TrackRow({
  song,
  index,
  queue,
  showAlbum = true,
  liked = false,
  onToggleLike,
}: TrackRowProps) {
  const { currentSong, isPlaying, setSong } = usePlayerStore();
  const isActive = currentSong?.id === song.id;
  const playing = isActive && isPlaying;

  const handlePlay = () => {
    const playQueue = queue && queue.length > 0 ? queue : [song];
    setSong(song, playQueue);
  };

  return (
    <div
      className={cn(
        "group grid grid-cols-[16px_4fr_3fr_1fr_40px] items-center gap-4 rounded-md px-4 py-2 text-sm transition-colors hover:bg-white/10",
        isActive && "text-spotify-green",
      )}
    >
      <div className="flex items-center justify-center">
        {playing ? (
          <Pause className="h-4 w-4 fill-current" />
        ) : (
          <>
            <span className="text-spotify-muted group-hover:hidden">
              {index + 1}
            </span>
            <button
              type="button"
              aria-label={`Play ${song.title}`}
              onClick={handlePlay}
              className="hidden text-white group-hover:block"
            >
              <Play className="h-4 w-4 fill-current" />
            </button>
          </>
        )}
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-spotify-elevated">
          {song.imageUrl ? (
            <Image
              src={song.imageUrl}
              alt={song.title}
              fill
              className="object-cover"
              sizes="40px"
            />
          ) : null}
        </div>
        <div className="min-w-0">
          <button
            type="button"
            onClick={handlePlay}
            className={cn(
              "block truncate text-left font-medium",
              isActive ? "text-spotify-green" : "text-white",
            )}
          >
            {song.title}
          </button>
          <p className="truncate text-spotify-muted">{song.artist.name}</p>
        </div>
      </div>

      {showAlbum ? (
        <p className="truncate text-spotify-muted">
          {song.album?.title ?? "Single"}
        </p>
      ) : (
        <span />
      )}

      <div className="flex items-center justify-end gap-3">
        {onToggleLike ? (
          <button
            type="button"
            aria-label={liked ? "Unlike song" : "Like song"}
            onClick={() => onToggleLike(song.id)}
            className={cn(
              "opacity-0 transition-opacity group-hover:opacity-100",
              liked ? "text-spotify-green opacity-100" : "text-spotify-muted",
            )}
          >
            <Heart className={cn("h-4 w-4", liked && "fill-current")} />
          </button>
        ) : null}
        <span className="text-spotify-muted">
          {formatDuration(song.duration)}
        </span>
      </div>

      <div className="hidden md:flex md:justify-end">
        <Clock3 className="h-4 w-4 text-spotify-muted opacity-0 group-hover:opacity-100" />
      </div>
    </div>
  );
}
