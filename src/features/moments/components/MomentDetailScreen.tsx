"use client";

import { useCallback, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, Trash2 } from "lucide-react";

import { GlowButton, GlowCard } from "@/components/ui";
import { GlowContainer } from "@/components/layout";
import { PageHeader } from "@/components/shell/PageHeader";
import {
  deletePrivateMoment,
  retryMomentMediaProcessing,
  toggleMomentFavourite,
} from "@/features/moments/actions";
import { AlbumSharing } from "@/features/family/components/AlbumSharing";
import type { AlbumChoice } from "@/features/family/album";
import { cn } from "@/lib/utils/cn";

import { formatOccurredOnLong } from "../formatOccurredOn";
import { MomentMediaTile } from "./MomentMediaTile";
import { MomentSignedImage } from "./MomentSignedImage";
import { useMomentProcessingPoll } from "../hooks/useMomentProcessingPoll";
import type { MomentDetailView } from "../types";

export type MomentDetailScreenProps = {
  babyId: string;
  babyName: string;
  moment: MomentDetailView;
  albums?: AlbumChoice[] | null;
};

export function MomentDetailScreen({
  babyId,
  babyName,
  moment,
  albums,
}: MomentDetailScreenProps) {
  const router = useRouter();
  const deleteTitleId = useId();
  const deleteLock = useRef(false);
  const [isFavourite, setIsFavourite] = useState(moment.isFavourite);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const primaryMedia = moment.media.find(item => item.id === moment.displayMediaId) ?? moment.media[0] ?? null;
  const pollingEnabled =
    primaryMedia?.status === "processing" || primaryMedia?.status === "pending";

  const refreshMoment = useCallback(() => router.refresh(), [router]);
  const showProgress = useCallback((_outcome: string, message: string) => setStatusMessage(message), []);
  useMomentProcessingPoll({
    mediaId: primaryMedia?.id ?? null,
    enabled: pollingEnabled,
    onUpdate: showProgress,
    onSettled: refreshMoment,
  });

  async function handleFavourite() {
    setBusy(true);
    const next = !isFavourite;
    const result = await toggleMomentFavourite({
      babyId,
      momentId: moment.id,
      isFavourite: next,
    });
    setBusy(false);
    if (result.ok) {
      setIsFavourite(next);
    }
  }

  async function handleRetry() {
    if (!primaryMedia) return;
    setBusy(true);
    setStatusMessage(null);
    const result = await retryMomentMediaProcessing(primaryMedia.id);
    setBusy(false);
    if (result.ok) {
      setStatusMessage(result.data.message);
      router.refresh();
    } else {
      setStatusMessage(result.error);
    }
  }

  async function handleDelete() {
    if (deleteLock.current || deleting) return;
    deleteLock.current = true;
    setDeleting(true);
    setDeleteError(null);

    try {
      const result = await deletePrivateMoment({
        babyId,
        momentId: moment.id,
      });

      if (!result.ok) {
        setDeleteError(result.error);
        return;
      }

      setDeleteOpen(false);
      router.push(`/baby/${babyId}/moments`);
      router.refresh();
    } catch {
      setDeleteError("Something didn't work just now. Please try again.");
    } finally {
      deleteLock.current = false;
      setDeleting(false);
    }
  }

  const canRetry = primaryMedia?.canRetry === true;

  return (
    <div className="overflow-y-auto pt-safe">
      <GlowContainer size="md" as="div" className="pb-10 pt-6">
        <Link
          href={`/baby/${babyId}/moments`}
          className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-glow-text-secondary hover:text-glow-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glow-primary/40"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Moments
        </Link>

        <PageHeader
          title={moment.title?.trim() || "Moment"}
          subtitle={babyName}
        />

        <GlowCard padding="md" className="mb-5 border-white/[0.06]">
          {moment.displayMediaId && primaryMedia?.status === "ready" ? (
            <MomentSignedImage
              key={moment.displayMediaId}
              mediaId={moment.displayMediaId}
              preferThumbnail={false}
              initialUrl={moment.displayUrl}
              processingStatus={primaryMedia.status}
              alt={
                moment.title?.trim()
                  ? `Photo: ${moment.title.trim()}`
                  : "Private moment photo"
              }
              className="overflow-hidden rounded-2xl border border-white/[0.08] aspect-[4/3]"
              imgClassName="w-full"
            />
          ) : (
            <MomentMediaTile
              media={primaryMedia}
              title={moment.title}
              aspect="wide"
            />
          )}

          {statusMessage ? (
            <p className="mt-3 text-sm text-glow-text-secondary" role="status">
              {statusMessage}
            </p>
          ) : null}

          {canRetry ? (
            <div className="mt-4">
              <GlowButton
                type="button"
                variant="secondary"
                size="sm"
                isLoading={busy}
                onClick={() => void handleRetry()}
              >
                Try again
              </GlowButton>
            </div>
          ) : null}
        </GlowCard>

        <GlowCard padding="md" className="mb-5 border-white/[0.06]">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-glow-text-tertiary">Date</dt>
              <dd className="mt-0.5 text-glow-text">{formatOccurredOnLong(moment.occurredOn)}</dd>
            </div>
            {moment.ageLabel ? (
              <div>
                <dt className="text-glow-text-tertiary">Age then</dt>
                <dd className="mt-0.5 text-glow-text">{moment.ageLabel}</dd>
              </div>
            ) : null}
            {moment.caption?.trim() ? (
              <div>
                <dt className="text-glow-text-tertiary">Caption</dt>
                <dd className="mt-0.5 whitespace-pre-wrap text-glow-text">
                  {moment.caption.trim()}
                </dd>
              </div>
            ) : null}
            {moment.tags.length > 0 ? (
              <div>
                <dt className="text-glow-text-tertiary">Tags</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {moment.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs text-glow-text-secondary"
                    >
                      {tag.label}
                    </span>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>

        </GlowCard>

        {albums !== undefined && (
          <AlbumSharing albums={albums} momentId={moment.id}
            ready={moment.media.length > 0 && moment.media.every(item => item.status === "ready")} />
        )}

        <div className="flex flex-wrap gap-2">
          <GlowButton
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={
              <Heart
                className={cn("h-4 w-4", isFavourite && "fill-glow-primary text-glow-primary")}
                aria-hidden="true"
              />
            }
            isLoading={busy}
            disabled={deleting}
            onClick={() => void handleFavourite()}
          >
            {isFavourite ? "Favourited" : "Favourite"}
          </GlowButton>

          <GlowButton
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            disabled={busy || deleting}
            onClick={() => {
              setDeleteError(null);
              setDeleteOpen(true);
            }}
          >
            Delete moment
          </GlowButton>
        </div>
      </GlowContainer>

      {deleteOpen ? (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-4 sm:items-center"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) setDeleteOpen(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={deleteTitleId}
            aria-describedby={deleteError ? `${deleteTitleId}-error` : undefined}
            className="box-border w-full max-w-sm min-w-0 overflow-x-hidden rounded-[1.75rem] border border-white/[0.08] bg-[rgba(12,16,30,0.97)] p-5 shadow-xl"
          >
            <h2 id={deleteTitleId} className="text-lg font-semibold text-glow-text">
              Delete this moment?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-glow-text-secondary">
              This removes the photo and details from your album. You won&apos;t
              see it in Moments or on Baby any more.
            </p>
            {deleteError ? (
              <p
                id={`${deleteTitleId}-error`}
                className="mt-3 text-sm text-red-300"
                role="alert"
              >
                {deleteError}
              </p>
            ) : null}
            <div className="mt-5 flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-stretch">
              <GlowButton
                type="button"
                variant="ghost"
                size="md"
                disabled={deleting}
                className="box-border min-w-0 w-full max-w-full justify-center sm:w-auto sm:flex-1"
                onClick={() => {
                  if (!deleting) {
                    setDeleteError(null);
                    setDeleteOpen(false);
                  }
                }}
              >
                Cancel
              </GlowButton>
              <GlowButton
                type="button"
                variant="secondary"
                size="md"
                isLoading={deleting}
                className="box-border min-w-0 w-full max-w-full justify-center sm:w-auto sm:flex-1"
                onClick={() => void handleDelete()}
              >
                Delete moment
              </GlowButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
