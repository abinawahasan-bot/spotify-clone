import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDemoUser } from "@/lib/demo-user";
import { SONG_INCLUDE } from "@/lib/constants";

export async function GET() {
  try {
    const user = await getDemoUser();
    if (!user) {
      return NextResponse.json({ playlists: [] });
    }

    const playlists = await prisma.playlist.findMany({
      where: { userId: user.id },
      include: {
        _count: {
          select: { songs: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ playlists });
  } catch (error) {
    console.error("GET /api/playlists", error);
    return NextResponse.json(
      { error: "Failed to fetch playlists" },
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
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : undefined;
    const imageUrl =
      typeof body.imageUrl === "string" ? body.imageUrl.trim() : undefined;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const playlist = await prisma.playlist.create({
      data: {
        name,
        description,
        imageUrl,
        userId: user.id,
      },
    });

    return NextResponse.json({ playlist }, { status: 201 });
  } catch (error) {
    console.error("POST /api/playlists", error);
    return NextResponse.json(
      { error: "Failed to create playlist" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getDemoUser();
    if (!user) {
      return NextResponse.json({ error: "Demo user not found" }, { status: 404 });
    }

    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    const name = typeof body.name === "string" ? body.name.trim() : undefined;
    const description =
      typeof body.description === "string" ? body.description.trim() : undefined;
    const imageUrl =
      typeof body.imageUrl === "string" ? body.imageUrl.trim() : undefined;

    if (!id) {
      return NextResponse.json({ error: "Playlist id is required" }, { status: 400 });
    }

    const existing = await prisma.playlist.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
    }

    const playlist = await prisma.playlist.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(imageUrl !== undefined ? { imageUrl } : {}),
      },
    });

    return NextResponse.json({ playlist });
  } catch (error) {
    console.error("PUT /api/playlists", error);
    return NextResponse.json(
      { error: "Failed to update playlist" },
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
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Playlist id is required" }, { status: 400 });
    }

    const existing = await prisma.playlist.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
    }

    await prisma.playlist.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/playlists", error);
    return NextResponse.json(
      { error: "Failed to delete playlist" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getDemoUser();
    if (!user) {
      return NextResponse.json({ error: "Demo user not found" }, { status: 404 });
    }

    const body = await request.json();
    const playlistId = typeof body.playlistId === "string" ? body.playlistId : "";
    const songId = typeof body.songId === "string" ? body.songId : "";
    const action = body.action === "remove" ? "remove" : "add";

    if (!playlistId || !songId) {
      return NextResponse.json(
        { error: "playlistId and songId are required" },
        { status: 400 },
      );
    }

    const playlist = await prisma.playlist.findFirst({
      where: { id: playlistId, userId: user.id },
    });

    if (!playlist) {
      return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
    }

    if (action === "remove") {
      await prisma.playlistSong.delete({
        where: {
          playlistId_songId: {
            playlistId,
            songId,
          },
        },
      });
    } else {
      const song = await prisma.song.findUnique({ where: { id: songId } });
      if (!song) {
        return NextResponse.json({ error: "Song not found" }, { status: 404 });
      }

      const lastSong = await prisma.playlistSong.findFirst({
        where: { playlistId },
        orderBy: { position: "desc" },
      });

      await prisma.playlistSong.upsert({
        where: {
          playlistId_songId: {
            playlistId,
            songId,
          },
        },
        update: {},
        create: {
          playlistId,
          songId,
          position: (lastSong?.position ?? -1) + 1,
        },
      });
    }

    const updatedPlaylist = await prisma.playlist.findUnique({
      where: { id: playlistId },
      include: {
        songs: {
          orderBy: { position: "asc" },
          include: {
            song: {
              include: SONG_INCLUDE,
            },
          },
        },
      },
    });

    return NextResponse.json({ playlist: updatedPlaylist });
  } catch (error) {
    console.error("PATCH /api/playlists", error);
    return NextResponse.json(
      { error: "Failed to update playlist songs" },
      { status: 500 },
    );
  }
}
