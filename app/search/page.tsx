"use client";

import { FormEvent, useEffect, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import MediaCard from "@/components/MediaCard";
import TrackRow from "@/components/TrackRow";
import { PlayerSong } from "@/store/usePlayerStore";

interface SearchResponse {
  songs: PlayerSong[];
  artists: Array<{
    id: string;
    name: string;
    imageUrl: string | null;
  }>;
  albums: Array<{
    id: string;
    title: string;
    imageUrl: string | null;
    artist: {
      id: string;
      name: string;
    };
  }>;
  playlists: Array<{
    id: string;
    name: string;
    imageUrl: string | null;
    _count: {
      songs: number;
    };
  }>;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true);

      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Search failed");
        }

        const payload = (await response.json()) as SearchResponse;
        setResults(payload);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error(error);
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [query]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <div className="p-8">
      <form onSubmit={handleSubmit} className="mb-8">
        <label className="relative block">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-spotify-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="What do you want to listen to?"
            className="w-full rounded-full bg-white py-3 pl-12 pr-4 text-black outline-none"
          />
        </label>
      </form>

      {!query.trim() ? (
        <div>
          <h1 className="text-3xl font-bold text-white">Search</h1>
          <p className="mt-2 text-spotify-muted">
            Find songs, artists, albums, and playlists.
          </p>
        </div>
      ) : loading ? (
        <p className="text-spotify-muted">Searching...</p>
      ) : results ? (
        <div className="space-y-10">
          {results.songs.length > 0 ? (
            <section>
              <h2 className="mb-4 text-2xl font-bold text-white">Songs</h2>
              <div className="rounded-lg bg-black/20 p-2">
                {results.songs.map((song, index) => (
                  <TrackRow
                    key={song.id}
                    song={song}
                    index={index}
                    queue={results.songs}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {results.artists.length > 0 ? (
            <section>
              <h2 className="mb-4 text-2xl font-bold text-white">Artists</h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
                {results.artists.map((artist) => (
                  <MediaCard
                    key={artist.id}
                    title={artist.name}
                    subtitle="Artist"
                    imageUrl={artist.imageUrl}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {results.albums.length > 0 ? (
            <section>
              <h2 className="mb-4 text-2xl font-bold text-white">Albums</h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
                {results.albums.map((album) => (
                  <MediaCard
                    key={album.id}
                    title={album.title}
                    subtitle={album.artist.name}
                    imageUrl={album.imageUrl}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {results.playlists.length > 0 ? (
            <section>
              <h2 className="mb-4 text-2xl font-bold text-white">Playlists</h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
                {results.playlists.map((playlist) => (
                  <MediaCard
                    key={playlist.id}
                    title={playlist.name}
                    subtitle={`${playlist._count.songs} songs`}
                    imageUrl={playlist.imageUrl}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {results.songs.length === 0 &&
          results.artists.length === 0 &&
          results.albums.length === 0 &&
          results.playlists.length === 0 ? (
            <p className="text-spotify-muted">
              No results found for &quot;{query}&quot;.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
