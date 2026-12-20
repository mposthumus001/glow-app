"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImageIcon } from "lucide-react";

import { getMomentMediaSignedUrl } from "@/features/moments/actions";
import { cn } from "@/lib/utils/cn";

import { resolveRefreshAttempt } from "../imageRefresh";
import { logMomentMediaDevDiagnostic } from "../momentMediaDevDiagnostics";
import type { MomentsMediaResponseCategory } from "../mediaUrl";
import { reportMomentsMediaIssue } from "../reportMomentsMediaIssue";

export type MomentSignedImageProps = {
  mediaId: string;
  preferThumbnail: boolean;
  /** Server-minted signed URL — rendered identically on server and client. */
  initialUrl?: string | null;
  processingStatus?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
};

/**
 * Renders short-lived private signed URLs with a plain <img>.
 * When initialUrl is present, server and client both render the same <img src>
 * on first paint — no time-based freshness branching in render.
 * Refresh only runs after a real image error (post-hydration).
 */
export function MomentSignedImage(props: MomentSignedImageProps) {
  // A changed server link must reset even a previously failed image. Keep the
  // private link out of the React key and never paint the previous photo.
  const [source, setSource] = useState({ url: props.initialUrl, revision: 0 });
  if (source.url !== props.initialUrl) {
    setSource({ url: props.initialUrl, revision: source.revision + 1 });
  }
  const remountKey = [props.mediaId, props.preferThumbnail, source.revision].join(":");
  return <SignedImageAttempt key={remountKey} {...props} />;
}

function SignedImageAttempt({
  mediaId,
  preferThumbnail,
  initialUrl = null,
  processingStatus = "ready",
  alt,
  className,
  imgClassName,
}: MomentSignedImageProps) {
  const [src, setSrc] = useState<string | null>(initialUrl);
  const [failed, setFailed] = useState(false);
  const retry = useRef<AbortController | null>(null);

  const resolveAfterRefreshFailed = useCallback(
    (responseCategory: MomentsMediaResponseCategory, initial: boolean) => {
      setFailed(true);
      reportMomentsMediaIssue({
        mediaId,
        processingStatus,
        responseCategory,
        operation: `client_${initial ? "refresh" : "image_error"}_${preferThumbnail ? "thumbnail" : "display"}`,
      });
    },
    [mediaId, processingStatus, preferThumbnail],
  );

  const requestLink = useCallback(
    async (failedUrl: string | null, signal: AbortSignal) => {
      const result = await resolveRefreshAttempt(
        () => getMomentMediaSignedUrl({ mediaId, preferThumbnail }),
        failedUrl,
      );
      if (signal.aborted) return;
      logMomentMediaDevDiagnostic({
        hasInitialUrl: Boolean(initialUrl),
        refreshReturnedUrl: result.ok,
      });
      if (result.ok) {
        setSrc(result.url);
      } else {
        resolveAfterRefreshFailed(result.category, failedUrl === null);
      }
    },
    [mediaId, preferThumbnail, initialUrl, resolveAfterRefreshFailed],
  );

  useEffect(() => {
    if (initialUrl) return;
    const controller = new AbortController();
    // Skip work if React immediately cleans up this effect (Strict Mode).
    queueMicrotask(() => {
      if (!controller.signal.aborted) void requestLink(null, controller.signal);
    });
    return () => controller.abort();
  }, [initialUrl, requestLink]);

  useEffect(() => () => retry.current?.abort(), []);

  function handleImageError(failedUrl: string) {
    if (retry.current) {
      // The replacement image failed too. Do not keep re-signing it.
      resolveAfterRefreshFailed("unknown", false);
      return;
    }
    retry.current = new AbortController();
    void requestLink(failedUrl, retry.current.signal);
  }

  if (failed) {
    return (
      <div
        className={cn(
          "flex h-full w-full min-h-0 min-w-0 flex-col items-center justify-center bg-white/[0.03] p-3 text-center",
          className,
        )}
      >
        <ImageIcon className="h-5 w-5 text-glow-text-tertiary" aria-hidden="true" />
        <p className="mt-2 text-xs leading-relaxed text-glow-text-secondary">
          Photo unavailable
        </p>
      </div>
    );
  }

  if (!src) {
    return (
      <div
        className={cn(
          "h-full w-full min-h-0 min-w-0 animate-pulse bg-white/[0.04]",
          className,
        )}
        aria-busy="true"
        aria-label="Loading photo"
      />
    );
  }

  return (
    <div
      className={cn(
        "h-full w-full min-h-0 min-w-0 overflow-hidden bg-white/[0.03]",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URLs must not go through the image optimiser */}
      <img
        src={src}
        alt={alt}
        width={512}
        height={512}
        className={cn("h-full w-full object-cover", imgClassName)}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => logMomentMediaDevDiagnostic({
          hasInitialUrl: Boolean(initialUrl),
          loaded: true,
        })}
        onError={() => handleImageError(src)}
      />
    </div>
  );
}
