import type { CalmAudioAssetRecord } from "./types.ts";

/**
 * Code mirror of the auditable register in docs/CalmAudioAssetRegister.md.
 * Preview records are private beta only and can never satisfy production
 * catalogue validation.
 */
export const CALM_AUDIO_ASSET_REGISTRY: readonly CalmAudioAssetRecord[] = [
  {
    assetId: "rain-at-3am",
    title: "Rain at 3am",
    creatorOrSource: "Original procedural composition for Glow",
    licenceType: "Original listening draft",
    proofOfLicenceLocation: "Glow-Quiet-Hours-Vol-1.zip / Studio/Audio-register.json",
    attributionRequired: false,
    attributionText: null,
    allowedAppUsage: "Signed-in private beta",
    restrictions: "Pending release review",
    durationSeconds: 320,
    format: "m4a",
    fileSizeBytes: 5_192_123,
    checksum:
      "sha256:ee4a642957e3cf06c11d448ff40b1722b170f636d001e8bf28777ce4ea24bee4",
    version: "v1",
    approvalStatus: "preview-only",
    reviewDate: "2026-12-20",
  },
  {
    assetId: "rain-in-the-garden",
    title: "Rain in the Garden",
    creatorOrSource: "Original procedural composition for Glow",
    licenceType: "Original listening draft",
    proofOfLicenceLocation: "Glow-Quiet-Hours-Vol-1.zip / Studio/Audio-register.json",
    attributionRequired: false,
    attributionText: null,
    allowedAppUsage: "Signed-in private beta",
    restrictions: "Pending release review",
    durationSeconds: 320,
    format: "m4a",
    fileSizeBytes: 5_201_664,
    checksum:
      "sha256:bb9911c6b6880c9cae94c2ba930ee84633b4f0f3468add4673964c15b930bac7",
    version: "v1",
    approvalStatus: "preview-only",
    reviewDate: "2026-12-20",
  },
  {
    assetId: "sleepy-ocean",
    title: "Sleepy Ocean",
    creatorOrSource: "Original procedural composition for Glow",
    licenceType: "Original listening draft",
    proofOfLicenceLocation: "Glow-Quiet-Hours-Vol-1.zip / Studio/Audio-register.json",
    attributionRequired: false,
    attributionText: null,
    allowedAppUsage: "Signed-in private beta",
    restrictions: "Pending release review",
    durationSeconds: 320,
    format: "m4a",
    fileSizeBytes: 5_199_550,
    checksum:
      "sha256:c965d56989216cc58d1603cfab5c11132eb49d00d20a2520dd53561c243ceccb",
    version: "v1",
    approvalStatus: "preview-only",
    reviewDate: "2026-12-20",
  },
  {
    assetId: "little-fireflies",
    title: "Little Fireflies",
    creatorOrSource: "Original procedural composition for Glow",
    licenceType: "Original listening draft",
    proofOfLicenceLocation: "Glow-Quiet-Hours-Vol-1.zip / Studio/Audio-register.json",
    attributionRequired: false,
    attributionText: null,
    allowedAppUsage: "Signed-in private beta",
    restrictions: "Pending release review",
    durationSeconds: 320,
    format: "m4a",
    fileSizeBytes: 5_252_298,
    checksum:
      "sha256:f90c64c0961826708024a8a71c0916e21b6370164c36e5b54e69c1c51442a99e",
    version: "v1",
    approvalStatus: "preview-only",
    reviewDate: "2026-12-20",
  },
] as const;

const ASSET_BY_ID = new Map(
  CALM_AUDIO_ASSET_REGISTRY.map((record) => [record.assetId, record]),
);

export function getCalmAudioAssetRecord(assetId: string) {
  return ASSET_BY_ID.get(assetId as CalmAudioAssetRecord["assetId"]) ?? null;
}
