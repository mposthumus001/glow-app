import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { isMomentsEnabled } from "@/features/moments/config";
import { isFamilyAlbumEnabled } from "../config";
import { projectAlbum, type AlbumChoice, type AlbumPage } from "../album";

type Client = SupabaseClient<Database>;
const PAGE_SIZE = 24;

export function sharingEnabled() {
  return isFamilyAlbumEnabled() && isMomentsEnabled();
}

export async function loadAlbumChoices(
  db: Client, ownerId: string, momentId: string,
): Promise<AlbumChoice[] | null> {
  const [albums, links] = await Promise.all([
    db.from("shared_families").select("id, name")
      .eq("owner_parent_id", ownerId).eq("status", "active").order("name"),
    db.from("shared_family_moments").select("shared_family_id")
      .eq("moment_id", momentId).is("removed_at", null),
  ]);
  if (albums.error || links.error) return null;
  const shared = new Set(links.data.map(row => row.shared_family_id));
  return albums.data.map(({ id, name }) => ({ id, name, shared: shared.has(id) }));
}

export async function loadAlbumPage(
  db: Client, albumId: string, page: number,
): Promise<AlbumPage | null> {
  const start = (page - 1) * PAGE_SIZE;
  const links = await db.from("shared_family_moments").select("moment_id")
    .eq("shared_family_id", albumId).is("removed_at", null)
    .order("shared_at", { ascending: false }).order("id")
    .range(start, start + PAGE_SIZE);
  if (links.error) return null;
  const slice = links.data.slice(0, PAGE_SIZE);
  if (!slice.length) return { entries: [], page, more: false };
  const ids = slice.map(link => link.moment_id);
  const [moments, media] = await Promise.all([
    db.from("moments").select("id, title, caption, occurred_on")
      .in("id", ids).is("deleted_at", null),
    db.from("moment_media").select("id, moment_id")
      .in("moment_id", ids).eq("processing_status", "ready").is("deleted_at", null)
      .order("sort_order").order("id"),
  ]);
  if (moments.error || media.error) return null;
  return {
    page, more: links.data.length > PAGE_SIZE,
    entries: projectAlbum(slice, moments.data, media.data),
  };
}
