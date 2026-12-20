import { getSoundsForMode } from "@/features/calm/sounds/catalogue";
import { getCalmSoundsMode } from "@/features/calm/sounds/flags";
import { audioResponse, loadAudio } from "@/features/calm/sounds/serveAudio";
import { requireAppUser } from "@/lib/auth/require-app-user";

export const runtime = "nodejs";

export async function GET(request: Request, context: RouteContext<"/calm/audio/[track]">) {
  const { track } = await context.params;
  const sound = getCalmSoundsMode() === "preview"
    ? getSoundsForMode("preview").find((entry) => entry.source.src === "/calm/audio/" + track)
    : undefined;
  if (!sound) return new Response(null, { status: 404 });

  await requireAppUser();
  try {
    return audioResponse(request, await loadAudio(sound));
  } catch {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

export const HEAD = GET;
