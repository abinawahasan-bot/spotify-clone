"use client";

import { useEffect, useState } from "react";
import MediaCard from "@/components/MediaCard";
import TrackRow from "@/components/TrackRow";
import { PlayerSong, usePlayerStore } from "@/store/usePlayerStore";

interface PlaylistSummary {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  _count: {
    songs: number;
  };
}

interface ArtistSummary {
  id: string;
  name: string;
  imageUrl: string | null;
}

interface RecommendationsResponse {
  featuredPlaylists: PlaylistSummary[];
  recentlyAdded: PlayerSong[];
  topArtists: ArtistSummary[];
  madeForYou: PlayerSong[];
}

export default function HomePage() {
  const [data, setData] = useState<RecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const setSong = usePlayerStore((state) => state.setSong);

  useEffect(() => {
    async function loadRecommendations() {
      try {
        const response = await fetch("/api/recommendations");
        if (!response.ok) {
          throw new Error("Failed to load recommendations");
        }

        const payload = (await response.json()) as RecommendationsResponse;
        setData(payload);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    void loadRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <p className="text-spotify-muted">Loading your music...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8">
        <p className="text-spotify-muted">
          Unable to load recommendations. Make sure the database is seeded.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-spotify-green/20 to-spotify-base p-8">
      <section className="mb-10">
        <h1 className="text-4xl font-bold text-white">Good evening</h1>
        <p className="mt-2 text-spotify-muted">
          Jump back into your playlists, artists, and fresh picks.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-bold text-white">Featured Playlists</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {data.featuredPlaylists.map((playlist) => (
            <MediaCard
              key={playlist.id}
              title={playlist.name}
              subtitle={`${playlist._count.songs} songs`}
              imageUrl={playlist.imageUrl}
            />
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-bold text-white">Made For You</h2>
        <div className="rounded-lg bg-black/20 p-2">
          <div className="mb-2 hidden grid-cols-[16px_4fr_3fr_1fr_40px] gap-4 px-4 text-xs uppercase tracking-widest text-spotify-muted md:grid">
            <span>#</span>
            <span>Title</span>
            <span>Album</span>
            <span className="text-right">Duration</span>
            <span />
          </div>
          {data.madeForYou.map((song, index) => (
            <TrackRow
              key={song.id}
              song={song}
              index={index}
              queue={data.madeForYou}
            />
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-bold text-white">Recently Added</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {data.recentlyAdded.map((song) => (
            <MediaCard
              key={song.id}
              title={song.title}
              subtitle={song.artist.name}
              imageUrl={song.imageUrl}
              onClick={() => setSong(song, data.recentlyAdded)}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-white">Popular Artists</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {data.topArtists.map((artist) => (
            <MediaCard
              key={artist.id}
              title={artist.name}
              subtitle="Artist"
              imageUrl={artist.imageUrl}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
