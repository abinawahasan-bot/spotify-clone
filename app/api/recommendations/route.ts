import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDemoUser } from "@/lib/demo-user";
import { SONG_INCLUDE } from "@/lib/constants";

export async function GET() {
  try {
    const user = await getDemoUser();

    const [featuredPlaylists, recentlyAdded, topArtists, madeForYou] =
      await Promise.all([
        prisma.playlist.findMany({
          where: user ? { userId: user.id } : undefined,
          include: {
            _count: {
              select: { songs: true },
            },
          },
          take: 6,
          orderBy: { updatedAt: "desc" },
        }),
        prisma.song.findMany({
          include: SONG_INCLUDE,
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.artist.findMany({
          take: 6,
          orderBy: { name: "asc" },
        }),
        prisma.song.findMany({
          include: SONG_INCLUDE,
          orderBy: { title: "asc" },
          take: 10,
        }),
      ]);

    return NextResponse.json({
      featuredPlaylists,
      recentlyAdded,
      topArtists,
      madeForYou,
    });
  } catch (error) {
    console.error("GET /api/recommendations", error);
    return NextResponse.json(
      { error: "Failed to load recommendations" },
      { status: 500 },
    );
  }
}
