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
  const { data, error } = await db.rpc("shared_album_page", { p_album: albumId, p_page: page });
  if (error || !data) return null;
  return {
    page,
    more: data.length > PAGE_SIZE,
    entries: projectAlbum(data.slice(0, PAGE_SIZE)),
  };
}
