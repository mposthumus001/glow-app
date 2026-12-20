import { loadAlbumChoices, sharingEnabled } from "@/features/family/server/albumQueries";
import { notFound, redirect } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";

import { MomentsAlbumScreen } from "@/features/moments/components/MomentsAlbumScreen";
import { MomentDetailScreen } from "@/features/moments/components/MomentDetailScreen";
import { NewMomentScreen } from "@/features/moments/components/NewMomentScreen";
import { isMomentsEnabled } from "@/features/moments/config";
import {
  loadBabyForMoments,
  verifyMomentAccess,
} from "@/features/moments/access";
import {
  countReadyMomentsForBaby,
  loadMomentDetail,
  loadMomentsForBaby,
  loadSystemTags,
} from "@/features/moments/queries";
import { requireAppUser } from "@/lib/auth/require-app-user";
import { createClient } from "@/lib/supabase/server";

/** Moments pages mint short-lived signed URLs — never statically cache. */
function preventMomentsSignedUrlCache() {
  noStore();
}

export async function requireBabyMomentsContext(babyId: string) {
  preventMomentsSignedUrlCache();

  if (!isMomentsEnabled()) {
    redirect("/baby");
  }

  const { user, parent } = await requireAppUser();
  if (!parent.family_id) {
    notFound();
  }

  const supabase = await createClient();
  const baby = await loadBabyForMoments(supabase, babyId, parent.family_id);
  if (!baby) {
    notFound();
  }

  return { user, parent, supabase, baby };
}

export async function renderMomentsAlbumPage(babyId: string) {
  const { user, supabase, baby } = await requireBabyMomentsContext(babyId);
  const [items, photoCount] = await Promise.all([
    loadMomentsForBaby(supabase, baby, user.id),
    countReadyMomentsForBaby(supabase, baby, user.id),
  ]);

  return (
    <MomentsAlbumScreen
      babyId={baby.babyId}
      babyName={baby.babyName}
      items={items}
      photoCount={photoCount}
    />
  );
}

export async function renderNewMomentPage(babyId: string) {
  const { supabase, baby } = await requireBabyMomentsContext(babyId);
  const systemTags = await loadSystemTags(supabase);

  return (
    <NewMomentScreen
      babyId={baby.babyId}
      babyName={baby.babyName}
      systemTags={systemTags}
    />
  );
}

export async function renderMomentDetailPage(babyId: string, momentId: string) {
  const { user, supabase, baby } = await requireBabyMomentsContext(babyId);

  const allowed = await verifyMomentAccess(
    supabase,
    momentId,
    user.id,
    baby.babyId,
  );
  if (!allowed) {
    notFound();
  }

  const moment = await loadMomentDetail(supabase, momentId, baby, user.id);
  if (!moment) {
    notFound();
  }

  const albums = sharingEnabled()
    ? await loadAlbumChoices(supabase, user.id, moment.id)
    : undefined;

  return (
    <MomentDetailScreen
      albums={albums}
      babyId={baby.babyId}
      babyName={baby.babyName}
      moment={moment}
    />
  );
}
