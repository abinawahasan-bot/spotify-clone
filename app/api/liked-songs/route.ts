import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDemoUser } from "@/lib/demo-user";
import { SONG_INCLUDE } from "@/lib/constants";

export async function GET() {
  try {
    const user = await getDemoUser();
    if (!user) {
      return NextResponse.json({ songs: [] });
    }

    const likedSongs = await prisma.likedSong.findMany({
      where: { userId: user.id },
      include: {
        song: {
          include: SONG_INCLUDE,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      songs: likedSongs.map((entry) => entry.song),
    });
  } catch (error) {
    console.error("GET /api/liked-songs", error);
    return NextResponse.json(
      { error: "Failed to fetch liked songs" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getDemoUser();
    if (!user) {
      return NextResponse.json({ error: "Demo user not found" }, { status: 404 });
    }

    const body = await request.json();
    const songId = typeof body.songId === "string" ? body.songId : "";

    if (!songId) {
      return NextResponse.json({ error: "songId is required" }, { status: 400 });
    }

    await prisma.likedSong.upsert({
      where: {
        userId_songId: {
          userId: user.id,
          songId,
        },
      },
      update: {},
      create: {
        userId: user.id,
        songId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/liked-songs", error);
    return NextResponse.json(
      { error: "Failed to like song" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getDemoUser();
    if (!user) {
      return NextResponse.json({ error: "Demo user not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const songId = searchParams.get("songId");

    if (!songId) {
      return NextResponse.json({ error: "songId is required" }, { status: 400 });
    }

    await prisma.likedSong.delete({
      where: {
        userId_songId: {
          userId: user.id,
          songId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/liked-songs", error);
    return NextResponse.json(
      { error: "Failed to unlike song" },
      { status: 500 },
    );
  }
}
