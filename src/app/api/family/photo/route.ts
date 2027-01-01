import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { MOMENTS_BUCKET } from "@/features/moments/constants";
import { processedPhotoPath, validId } from "@/features/family/album";
import { sharingEnabled } from "@/features/family/server/albumQueries";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};
const unavailable = () => new Response(null, { status: 404, headers });

// Check the current viewer on every request. No reusable Storage URL is issued.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const family = params.get("family");
  const moment = params.get("moment");
  const media = params.get("media");
  const size = params.get("size");
  if (!sharingEnabled() || !validId(family) || !validId(moment) ||
      !validId(media) || (size !== "display" && size !== "thumb")) return unavailable();

  try {
    const db = await createClient();
    const { data: { user } } = await db.auth.getUser();
    if (!user) return unavailable();
    const { data: allowed, error } = await db.rpc("shared_family_can_access_moment_media", {
      p_shared_family_id: family, p_moment_id: moment, p_media_id: media,
      p_parent_id: user.id,
    });
    if (error || allowed !== true) return unavailable();

    // Members cannot read private media rows. Resolve only the authorised derivative.
    const admin = createAdminClient();
    const { data: row, error: readError } = await admin.from("moment_media")
      .select("owner_parent_id, storage_path, thumbnail_path")
      .eq("moment_id", moment).eq("id", media)
      .eq("processing_status", "ready").is("deleted_at", null).maybeSingle();
    if (readError || !row) return unavailable();
    const path = processedPhotoPath(row.owner_parent_id, moment, media, size);
    if (!path || path !== (size === "thumb" ? row.thumbnail_path : row.storage_path)) {
      return unavailable();
    }
    // Privileged access is limited to a single verified derivative.
    const file = await admin.storage.from(MOMENTS_BUCKET).download(path);
    if (file.error || !file.data) return unavailable();
    return new Response(file.data, { headers: { ...headers, "Content-Type": "image/webp" } });
  } catch {
    return unavailable();
  }
}
