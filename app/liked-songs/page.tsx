"use client";

import { useEffect, useState } from "react";
import TrackRow from "@/components/TrackRow";
import { PlayerSong } from "@/store/usePlayerStore";

export default function LikedSongsPage() {
  const [songs, setSongs] = useState<PlayerSong[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLikedSongs() {
      try {
        const response = await fetch("/api/liked-songs");
        if (!response.ok) {
          throw new Error("Failed to load liked songs");
        }

        const payload = (await response.json()) as { songs: PlayerSong[] };
        setSongs(payload.songs);
        setLikedIds(new Set(payload.songs.map((song) => song.id)));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    void loadLikedSongs();
  }, []);

  const handleToggleLike = async (songId: string) => {
    const isLiked = likedIds.has(songId);

    try {
      const response = await fetch(
        isLiked
          ? `/api/liked-songs?songId=${encodeURIComponent(songId)}`
          : "/api/liked-songs",
        {
          method: isLiked ? "DELETE" : "POST",
          headers: isLiked ? undefined : { "Content-Type": "application/json" },
          body: isLiked ? undefined : JSON.stringify({ songId }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to update liked song");
      }

      if (isLiked) {
        setSongs((current) => current.filter((song) => song.id !== songId));
        setLikedIds((current) => {
          const next = new Set(current);
          next.delete(songId);
          return next;
        });
      } else {
        setLikedIds((current) => new Set(current).add(songId));
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="bg-gradient-to-b from-indigo-900/40 to-spotify-base p-8">
      <div className="mb-8 flex items-end gap-6">
        <div className="flex h-48 w-48 items-center justify-center rounded bg-gradient-to-br from-indigo-500 to-purple-700 shadow-2xl">
          <span className="text-7xl">♥</span>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-white">
            Playlist
          </p>
          <h1 className="mt-2 text-5xl font-bold text-white">Liked Songs</h1>
          <p className="mt-4 text-sm text-spotify-muted">
            {songs.length} {songs.length === 1 ? "song" : "songs"}
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-spotify-muted">Loading liked songs...</p>
      ) : songs.length === 0 ? (
        <p className="text-spotify-muted">
          Songs you like will appear here. Seed the database to get started.
        </p>
      ) : (
        <div className="rounded-lg bg-black/20 p-2">
          <div className="mb-2 hidden grid-cols-[16px_4fr_3fr_1fr_40px] gap-4 px-4 text-xs uppercase tracking-widest text-spotify-muted md:grid">
            <span>#</span>
            <span>Title</span>
            <span>Album</span>
            <span className="text-right">Duration</span>
            <span />
          </div>
          {songs.map((song, index) => (
            <TrackRow
              key={song.id}
              song={song}
              index={index}
              queue={songs}
              liked={likedIds.has(song.id)}
              onToggleLike={handleToggleLike}
            />
          ))}
        </div>
      )}
    </div>
  );
}
