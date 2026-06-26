import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SONG_INCLUDE } from "@/lib/constants";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim() ?? "";

    if (!query) {
      return NextResponse.json({
        songs: [],
        artists: [],
        albums: [],
        playlists: [],
      });
    }

    const [songs, artists, albums, playlists] = await Promise.all([
      prisma.song.findMany({
        where: {
          OR: [
            { title: { contains: query } },
            { artist: { name: { contains: query } } },
            { album: { title: { contains: query } } },
          ],
        },
        include: SONG_INCLUDE,
        take: 20,
      }),
      prisma.artist.findMany({
        where: {
          name: { contains: query },
        },
        take: 10,
      }),
      prisma.album.findMany({
        where: {
          title: { contains: query },
        },
        include: {
          artist: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        take: 10,
      }),
      prisma.playlist.findMany({
        where: {
          name: { contains: query },
        },
        include: {
          _count: {
            select: { songs: true },
          },
        },
        take: 10,
      }),
    ]);

    return NextResponse.json({
      songs,
      artists,
      albums,
      playlists,
    });
  } catch (error) {
    console.error("GET /api/search", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
