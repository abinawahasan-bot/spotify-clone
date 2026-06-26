"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface MediaCardProps {
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  onClick?: () => void;
  className?: string;
}

export default function MediaCard({
  title,
  subtitle,
  imageUrl,
  onClick,
  className,
}: MediaCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative w-full rounded-lg bg-spotify-card p-4 text-left transition-colors hover:bg-spotify-card-hover",
        className,
      )}
    >
      <div className="relative mb-4 aspect-square overflow-hidden rounded-md bg-spotify-elevated shadow-lg">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 200px"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-spotify-green/30 to-spotify-elevated text-4xl font-bold text-white">
            {title.charAt(0)}
          </div>
        )}

        <div className="absolute bottom-2 right-2 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-spotify-green text-black shadow-xl">
            <Play className="h-5 w-5 fill-current pl-0.5" />
          </span>
        </div>
      </div>

      <h3 className="truncate font-semibold text-white">{title}</h3>
      {subtitle ? (
        <p className="mt-1 truncate text-sm text-spotify-muted">{subtitle}</p>
      ) : null}
    </button>
  );
}
