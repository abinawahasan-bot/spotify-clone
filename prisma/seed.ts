import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { DEMO_USER_EMAIL } from "../lib/constants";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const artists = [
  {
    name: "Aurora Vale",
    bio: "Ambient electronic producer blending cinematic synths with organic textures.",
    imageUrl:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&auto=format&fit=crop&q=80",
  },
  {
    name: "Neon Harbor",
    bio: "Indie pop duo crafting upbeat hooks and late-night city soundscapes.",
    imageUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
  },
  {
    name: "River Atlas",
    bio: "Singer-songwriter rooted in folk storytelling and warm acoustic arrangements.",
    imageUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80",
  },
];

const albums = [
  {
    title: "Midnight Echoes",
    releaseDate: new Date("2024-02-14"),
    imageUrl:
      "https://images.unsplash.com/photo-1511379938546-c1f69419868d?w=800&auto=format&fit=crop&q=80",
    artistIndex: 0,
  },
  {
    title: "Coastal Lights",
    releaseDate: new Date("2023-09-08"),
    imageUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80",
    artistIndex: 1,
  },
  {
    title: "Open Roads",
    releaseDate: new Date("2022-11-19"),
    imageUrl:
      "https://images.unsplash.com/photo-1459749411176-9cf105105f91?w=800&auto=format&fit=crop&q=80",
    artistIndex: 2,
  },
];

const sampleSongs = [
  {
    title: "Golden Hour",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: 348,
    imageUrl:
      "https://images.unsplash.com/photo-1511379938546-c1f69419868d?w=800&auto=format&fit=crop&q=80",
    artistIndex: 0,
    albumIndex: 0,
  },
  {
    title: "Soft Signals",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: 425,
    imageUrl:
      "https://images.unsplash.com/photo-1511379938546-c1f69419868d?w=800&auto=format&fit=crop&q=80",
    artistIndex: 0,
    albumIndex: 0,
  },
  {
    title: "Neon Tide",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: 392,
    imageUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80",
    artistIndex: 1,
    albumIndex: 1,
  },
  {
    title: "City Bloom",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    duration: 301,
    imageUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80",
    artistIndex: 1,
    albumIndex: 1,
  },
  {
    title: "Harbor Lights",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    duration: 278,
    imageUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80",
    artistIndex: 1,
    albumIndex: 1,
  },
  {
    title: "Dust & Ember",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    duration: 356,
    imageUrl:
      "https://images.unsplash.com/photo-1459749411176-9cf105105f91?w=800&auto=format&fit=crop&q=80",
    artistIndex: 2,
    albumIndex: 2,
  },
  {
    title: "Wide Horizon",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    duration: 412,
    imageUrl:
      "https://images.unsplash.com/photo-1459749411176-9cf105105f91?w=800&auto=format&fit=crop&q=80",
    artistIndex: 2,
    albumIndex: 2,
  },
  {
    title: "Last Train Home",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    duration: 289,
    imageUrl:
      "https://images.unsplash.com/photo-1459749411176-9cf105105f91?w=800&auto=format&fit=crop&q=80",
    artistIndex: 2,
    albumIndex: 2,
  },
];

async function main() {
  await prisma.likedSong.deleteMany();
  await prisma.playlistSong.deleteMany();
  await prisma.playlist.deleteMany();
  await prisma.song.deleteMany();
  await prisma.album.deleteMany();
  await prisma.artist.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      email: DEMO_USER_EMAIL,
      name: "Demo Listener",
      image:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80",
    },
  });

  const createdArtists = await Promise.all(
    artists.map((artist) => prisma.artist.create({ data: artist })),
  );

  const createdAlbums = await Promise.all(
    albums.map((album) =>
      prisma.album.create({
        data: {
          title: album.title,
          imageUrl: album.imageUrl,
          releaseDate: album.releaseDate,
          artistId: createdArtists[album.artistIndex].id,
        },
      }),
    ),
  );

  const createdSongs = await Promise.all(
    sampleSongs.map((song) =>
      prisma.song.create({
        data: {
          title: song.title,
          audioUrl: song.audioUrl,
          duration: song.duration,
          imageUrl: song.imageUrl,
          artistId: createdArtists[song.artistIndex].id,
          albumId: createdAlbums[song.albumIndex].id,
        },
      }),
    ),
  );

  const chillMix = await prisma.playlist.create({
    data: {
      name: "Chill Mix",
      description: "Relax and unwind with these smooth tracks.",
      imageUrl: createdSongs[0].imageUrl,
      userId: user.id,
    },
  });

  const workout = await prisma.playlist.create({
    data: {
      name: "Workout Pump",
      description: "High-energy tracks to keep you moving.",
      imageUrl: createdSongs[2].imageUrl,
      userId: user.id,
    },
  });

  await prisma.playlistSong.createMany({
    data: [
      { playlistId: chillMix.id, songId: createdSongs[0].id, position: 0 },
      { playlistId: chillMix.id, songId: createdSongs[1].id, position: 1 },
      { playlistId: chillMix.id, songId: createdSongs[5].id, position: 2 },
      { playlistId: workout.id, songId: createdSongs[2].id, position: 0 },
      { playlistId: workout.id, songId: createdSongs[3].id, position: 1 },
      { playlistId: workout.id, songId: createdSongs[4].id, position: 2 },
      { playlistId: workout.id, songId: createdSongs[7].id, position: 3 },
    ],
  });

  await prisma.likedSong.createMany({
    data: createdSongs.slice(0, 5).map((song) => ({
      userId: user.id,
      songId: song.id,
    })),
  });

  console.log("Database seeded successfully.");
  console.log(
    `Created ${createdArtists.length} artists, ${createdAlbums.length} albums, ${createdSongs.length} songs.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
