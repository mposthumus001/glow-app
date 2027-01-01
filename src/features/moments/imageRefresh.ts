type SignResult = { ok: true; data: { url: string } } | { ok: false };
type Failure = "network" | "sign_failed" | "unknown";

export type RefreshResult =
  | { ok: true; url: string }
  | { ok: false; category: Failure };

/** Never reissue a failed link or fetch a private photo to diagnose an error. */
export async function resolveRefreshAttempt(
  sign: () => Promise<SignResult>,
  failedUrl: string | null,
): Promise<RefreshResult> {
  try {
    const result = await sign();
    if (!result.ok || !result.data.url.trim()) {
      return { ok: false, category: "sign_failed" };
    }
    if (result.data.url === failedUrl) {
      return { ok: false, category: "unknown" };
    }
    return { ok: true, url: result.data.url };
  } catch {
    return { ok: false, category: "network" };
  }
}
