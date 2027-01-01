"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { formatOccurredOnLong, formatOccurredOnShort } from "@/features/moments/formatOccurredOn";
import { SharingButton } from "./AlbumSharing";
import type { AlbumEntry, AlbumPage } from "../album";

type Album = { id: string; name: string; isOwner: boolean };

function Photo({ entry, family, media, full = false }: {
  entry: AlbumEntry; family: string; media: string; full?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const params = new URLSearchParams({
    family, moment: entry.id, media, size: full ? "display" : "thumb",
  });
  if (!media || failed) {
    return <span className="flex min-h-24 flex-col items-center justify-center gap-2 p-3 text-sm text-glow-text-secondary">
      <ImageIcon aria-hidden className="h-5 w-5" />Photo unavailable
    </span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the private handler requires the viewer's cookies
    <img src={`/api/family/photo?${params}`} alt={entry.title || "Shared family photo"}
      className={full ? "mx-auto max-h-[52dvh] w-full rounded-2xl object-contain" : "h-full w-full object-cover"}
      loading={full ? "eager" : "lazy"} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
  );
}

function GalleryCard({ entry, album }: { entry: AlbumEntry; album: Album }) {
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <li className="min-w-0">
      <button type="button" className="block w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] text-left transition hover:border-glow-primary/60 focus-visible:ring-2 focus-visible:ring-glow-primary"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}>
        <span className="grid aspect-square place-items-center overflow-hidden bg-white/[0.03]">
          <Photo entry={entry} family={album.id} media={entry.photos[0]} />
        </span>
        <span className="block truncate px-3 pt-3 text-sm font-medium">{entry.title || entry.caption || "A family Moment"}</span>
        <time dateTime={entry.date} className="block px-3 pb-3 pt-1 text-xs text-glow-text-secondary">{formatOccurredOnShort(entry.date)}</time>
      </button>
      <dialog ref={dialog} aria-labelledby={title} onClose={() => setOpen(false)}
        className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-[#111320] p-4 text-glow-text backdrop:bg-black/80">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 id={title} className="text-lg font-semibold [overflow-wrap:anywhere]">{entry.title || "A family Moment"}</h2>
            <p className="text-sm text-glow-text-secondary">{formatOccurredOnLong(entry.date)}</p>
          </div>
          <button type="button" aria-label="Close photo" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10"
            onClick={() => dialog.current?.close()}><X aria-hidden className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3">
          {open && entry.photos.map(id => <Photo key={id} entry={entry} family={album.id} media={id} full />)}
          {entry.caption && <p className="whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere]">{entry.caption}</p>}
          {album.isOwner && <SharingButton album={{ id: album.id, name: album.name, shared: true }} momentId={entry.id} />}
        </div>
      </dialog>
    </li>
  );
}

export function AlbumGallery({ album, data }: { album: Album; data: AlbumPage }) {
  return (
    <section aria-label="Shared Moments">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {data.entries.map(entry => <GalleryCard key={entry.id} album={album} entry={entry} />)}
      </ul>
      {(data.page > 1 || data.more) && (
        <nav aria-label="Album pages" className="mt-4 flex justify-between gap-3 text-sm text-glow-primary-light">
          {data.page > 1 && <Link className="py-3" href={`/family/${album.id}?page=${data.page - 1}`}>Newer Moments</Link>}
          {data.more && <Link className="ml-auto py-3" href={`/family/${album.id}?page=${data.page + 1}`}>Older Moments</Link>}
        </nav>
      )}
    </section>
  );
}
