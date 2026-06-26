"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  Home,
  Library,
  Music2,
  Plus,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

const mainNav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/liked-songs", label: "Liked Songs", icon: Heart },
];

interface SidebarProps {
  playlists?: Array<{
    id: string;
    name: string;
  }>;
}

export default function Sidebar({ playlists = [] }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[280px] shrink-0 flex-col gap-2 bg-black p-2">
      <div className="rounded-lg bg-spotify-elevated p-4">
        <div className="mb-6 flex items-center gap-2 px-2">
          <Music2 className="h-8 w-8 text-spotify-green" />
          <span className="text-xl font-bold text-white">Spotify Clone</span>
        </div>

        <nav className="space-y-2">
          {mainNav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;

            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-4 rounded-md px-3 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "text-white"
                    : "text-spotify-muted hover:text-white",
                )}
              >
                <Icon className="h-6 w-6" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-lg bg-spotify-elevated p-4">
        <div className="mb-4 flex items-center justify-between px-2">
          <div className="flex items-center gap-3 text-spotify-muted">
            <Library className="h-5 w-5" />
            <span className="text-sm font-semibold">Your Library</span>
          </div>
          <button
            type="button"
            aria-label="Create playlist"
            className="rounded-full p-1 text-spotify-muted transition-colors hover:bg-white/10 hover:text-white"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {playlists.length === 0 ? (
            <p className="px-2 text-sm text-spotify-muted">
              Create your first playlist to see it here.
            </p>
          ) : (
            <ul className="space-y-1">
              {playlists.map((playlist) => (
                <li key={playlist.id}>
                  <button
                    type="button"
                    className="w-full truncate rounded-md px-2 py-2 text-left text-sm text-spotify-muted transition-colors hover:text-white"
                  >
                    {playlist.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
