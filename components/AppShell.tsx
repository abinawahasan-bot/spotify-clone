import Sidebar from "@/components/Sidebar";
import Player from "@/components/Player";
import { prisma } from "@/lib/prisma";
import { getDemoUser } from "@/lib/demo-user";

export default async function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getDemoUser();
  const playlists = user
    ? await prisma.playlist.findMany({
        where: { userId: user.id },
        select: { id: true, name: true },
        orderBy: { updatedAt: "desc" },
      })
    : [];

  return (
    <div className="flex h-screen overflow-hidden bg-spotify-base pb-[90px]">
      <Sidebar playlists={playlists} />
      <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
      <Player />
    </div>
  );
}
