export const DEMO_USER_EMAIL = "demo@spotify-clone.local";

export const SONG_INCLUDE = {
  artist: {
    select: {
      id: true,
      name: true,
      imageUrl: true,
    },
  },
  album: {
    select: {
      id: true,
      title: true,
      imageUrl: true,
    },
  },
} as const;
