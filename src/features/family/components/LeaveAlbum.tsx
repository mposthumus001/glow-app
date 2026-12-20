"use client";

import { useActionState, useId, useRef } from "react";
import { GlowButton } from "@/components/ui";
import { leaveAlbum } from "../server/changeSharing";

export function LeaveAlbum({ id, name }: { id: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [error, action, pending] = useActionState(leaveAlbum.bind(null, id), "");

  return (
    <div>
      <button type="button" onClick={() => dialog.current?.showModal()}
        className="min-h-11 text-sm text-glow-text-secondary underline underline-offset-4">
        Leave album
      </button>
      <dialog ref={dialog} aria-labelledby={title}
        onCancel={event => { if (pending) event.preventDefault(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-white/10 bg-[#151624] p-6 text-glow-text backdrop:bg-black/75">
        <h2 id={title} className="text-lg font-semibold [overflow-wrap:anywhere]">Leave {name}?</h2>
        <p className="mt-3 text-sm leading-relaxed text-glow-text-secondary">
          You’ll lose access to this album and need a new invitation to rejoin. Your own Moments won’t change.
        </p>
        <form action={action} className="mt-5 grid gap-2">
          {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
          <GlowButton type="button" variant="ghost" disabled={pending} onClick={() => dialog.current?.close()}>
            Stay in album
          </GlowButton>
          <GlowButton type="submit" isLoading={pending}>Leave this album</GlowButton>
        </form>
      </dialog>
    </div>
  );
}
