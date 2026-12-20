"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Check, Lock, Users } from "lucide-react";
import { GlowButton, GlowCard } from "@/components/ui";
import type { AlbumChoice } from "../album";
import { changeSharing } from "../server/changeSharing";

export function SharingButton({ album, momentId, disabled = false }: {
  album: AlbumChoice;
  momentId: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const verb = album.shared ? "Stop sharing" : "Share";

  async function confirm() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await changeSharing({ momentId, albumId: album.id, share: !album.shared });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      dialog.current?.close();
      setNotice(album.shared ? "Removed from this album." : "Added to this album.");
      router.refresh();
    } catch {
      setError("Check your connection and refresh the page to see the current sharing settings.");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }

  return (
    <div className="min-w-0">
      <GlowButton type="button" variant={album.shared ? "ghost" : "secondary"} size="sm"
        className="min-h-11" disabled={disabled || busy}
        aria-label={`${verb} ${album.shared ? "in" : "with"} ${album.name}`}
        onClick={() => {
          setError("");
          setNotice("");
          dialog.current?.showModal();
        }}>
        {verb}
      </GlowButton>
      <span className="sr-only" role="status">{notice}</span>
      <dialog ref={dialog} aria-labelledby={titleId} onCancel={event => {
        if (busy) event.preventDefault();
      }} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-white/10 bg-[#151624] p-6 text-glow-text backdrop:bg-black/75">
        <h3 id={titleId} className="text-lg font-semibold [overflow-wrap:anywhere]">
          {album.shared ? `Remove this Moment from ${album.name}?` : `Share this Moment with ${album.name}?`}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-glow-text-secondary">
          {album.shared
            ? "This Moment will stay in your collection. Other albums won’t change. Anyone who saved a copy will still have it."
            : "Everyone in this album, including people who join later, can see this Moment’s photos, title, date and caption. They can save a copy. Your other Moments stay as they are."}
        </p>
        {error && <p className="mt-3 text-sm text-rose-200" role="alert">{error}</p>}
        <div className="mt-5 grid gap-2">
          <GlowButton type="button" variant="ghost" disabled={busy} onClick={() => dialog.current?.close()}>
            Cancel
          </GlowButton>
          <GlowButton type="button" isLoading={busy} onClick={() => void confirm()}>
            {album.shared ? "Stop sharing" : "Share this Moment"}
          </GlowButton>
        </div>
      </dialog>
    </div>
  );
}

export function AlbumSharing({ albums, momentId, ready }: {
  albums: AlbumChoice[] | null;
  momentId: string;
  ready: boolean;
}) {
  const shared = albums?.filter(album => album.shared).length ?? 0;
  const Icon = shared ? Users : Lock;
  return (
    <GlowCard padding="md" className="mb-5 border-white/[0.07]">
      <h2 className="flex items-center gap-2 font-semibold">
        <Icon aria-hidden className="h-4 w-4 text-glow-primary-light" />
        {albums === null ? "Family albums" : shared ? `Shared in ${shared} ${shared === 1 ? "album" : "albums"}` : "Only you can see this"}
      </h2>
      {albums === null ? (
        <p role="alert" className="mt-2 text-sm text-glow-text-secondary">We couldn’t check who can see this Moment. Refresh to try again.</p>
      ) : albums.length === 0 ? (
        <Link className="inline-flex min-h-11 items-center text-sm text-glow-primary-light" href="/family/new">
          Create a family album
        </Link>
      ) : (
        <>
          <p className="mt-1 text-sm text-glow-text-secondary">
            {ready ? "Choose a family album for this Moment." : "You can share once your photo is ready."}
          </p>
          <ul className="mt-3 divide-y divide-white/10">
            {albums.map(album => (
              <li key={album.id} className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
                <Link href={`/family/${album.id}`} className="min-w-0 flex-1 basis-32 py-1 text-sm [overflow-wrap:anywhere] hover:underline">
                  {album.name}
                  {album.shared && <span className="mt-1 flex items-center gap-1 text-xs text-glow-primary-light"><Check aria-hidden className="h-3 w-3" />Shared</span>}
                </Link>
                <SharingButton album={album} momentId={momentId} disabled={!ready && !album.shared} />
              </li>
            ))}
          </ul>
        </>
      )}
    </GlowCard>
  );
}
