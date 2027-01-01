"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isFamilyAlbumEnabled } from "../config";
import { createClient } from "@/lib/supabase/server";
import { requireAppUser } from "@/lib/auth/require-app-user";
import { validId, validChange, type ShareChange } from "../album";
import { sharingEnabled } from "./albumQueries";

export async function changeSharing(input: ShareChange) {
  const error = "We couldn’t confirm that change. Refresh the page to check who has access.";
  if (!sharingEnabled() || !validChange(input)) return { ok: false, error } as const;
  const { user } = await requireAppUser();
  const db = await createClient();
  const { albumId, momentId, share } = input;
  // The RPC also checks ownership in the same transaction as the change.
  if (share) {
    const { data: media, error: mediaError } = await db.from("moment_media")
      .select("processing_status").eq("moment_id", momentId)
      .eq("owner_parent_id", user.id).is("deleted_at", null);
    if (mediaError || !media?.length || media.some(row => row.processing_status !== "ready")) {
      return { ok: false, error: "Wait until your photo is ready before sharing." } as const;
    }
  }
  const { data, error: rpcError } = await db.rpc(
    share ? "share_private_moment" : "unshare_private_moment",
    { p_shared_family_id: albumId, p_moment_id: momentId },
  );
  if (rpcError || !data || typeof data !== "object" || !("ok" in data) || data.ok !== true) {
    return { ok: false, error } as const;
  }
  revalidatePath(`/family/${albumId}`);
  revalidatePath("/baby/[babyId]/moments/[momentId]", "page");
  return { ok: true } as const;
}

export async function leaveAlbum(albumId: string): Promise<string> {
  const message = "We couldn’t confirm that you left. Refresh and check your albums.";
  if (!isFamilyAlbumEnabled() || !validId(albumId)) return message;
  await requireAppUser();
  const db = await createClient();
  const { data, error } = await db.rpc("leave_shared_family", { p_shared_family_id: albumId });
  if (error || !data || typeof data !== "object" || !("ok" in data) || data.ok !== true) {
    return message;
  }
  revalidatePath("/family", "layout");
  redirect("/family");
}
