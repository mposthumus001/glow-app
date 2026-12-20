import type {
  CalmCategory,
  CalmSound,
  CalmSoundId,
  CalmSoundsMode,
} from "./types.ts";
import { CALM_AUDIO_ASSET_REGISTRY } from "./assetRegistry.ts";
import { validateCalmSoundCatalogue } from "./validateCatalogue.ts";

export const CALM_SOUND_CATEGORIES: readonly CalmCategory[] = [
  {
    id: "rain",
    title: "Rain",
    description: "Soft rainfall for a quieter background.",
  },
  {
    id: "piano",
    title: "Piano",
    description: "Piano with soft rain in the background.",
  },
  {
    id: "ocean",
    title: "Ocean",
    description: "Gentle waves at an unhurried pace.",
  },
  {
    id: "night",
    title: "Lullaby",
    description: "Soft melodies for bedtime.",
  },
] as const;

export const PREVIEW_SOUND_CATALOGUE: readonly CalmSound[] = [
  {
    id: "rain-at-3am",
    slug: "rain-at-3am",
    title: "Rain at 3am",
    summary: "Soft piano over a hush of distant rain.",
    category: "piano",
    categoryLabel: "Piano",
    durationLabel: "5:20",
    source: { src: "/calm/audio/rain-at-3am.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_192_123,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:ee4a642957e3cf06c11d448ff40b1722b170f636d001e8bf28777ce4ea24bee4",
    licenceRecordId: "rain-at-3am",
    attributionRequired: false,
    attributionText: null,
    visual: "piano",
  },
  {
    id: "rain-in-the-garden",
    slug: "rain-in-the-garden",
    title: "Rain in the Garden",
    summary: "Steady rain settling on leaves.",
    category: "rain",
    categoryLabel: "Rain",
    durationLabel: "5:20",
    source: { src: "/calm/audio/rain-in-the-garden.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_201_664,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:bb9911c6b6880c9cae94c2ba930ee84633b4f0f3468add4673964c15b930bac7",
    licenceRecordId: "rain-in-the-garden",
    attributionRequired: false,
    attributionText: null,
    visual: "rain",
  },
  {
    id: "sleepy-ocean",
    slug: "sleepy-ocean",
    title: "Sleepy Ocean",
    summary: "Slow waves rolling in and drawing back.",
    category: "ocean",
    categoryLabel: "Ocean",
    durationLabel: "5:20",
    source: { src: "/calm/audio/sleepy-ocean.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_199_550,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:c965d56989216cc58d1603cfab5c11132eb49d00d20a2520dd53561c243ceccb",
    licenceRecordId: "sleepy-ocean",
    attributionRequired: false,
    attributionText: null,
    visual: "ocean",
  },
  {
    id: "little-fireflies",
    slug: "little-fireflies",
    title: "Little Fireflies",
    summary: "A music box melody over gentle harp.",
    category: "night",
    categoryLabel: "Lullaby",
    durationLabel: "5:20",
    source: { src: "/calm/audio/little-fireflies.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_252_298,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:f90c64c0961826708024a8a71c0916e21b6370164c36e5b54e69c1c51442a99e",
    licenceRecordId: "little-fireflies",
    attributionRequired: false,
    attributionText: null,
    visual: "night",
  },
] as const;

/**
 * Intentionally empty until an asset has an approved registry record and
 * passes production validation. Preview records are never merged into this.
 */
export const PRODUCTION_SOUND_CATALOGUE: readonly CalmSound[] = [];

const ALL_KNOWN_SOUNDS = [
  ...PREVIEW_SOUND_CATALOGUE,
  ...PRODUCTION_SOUND_CATALOGUE,
] as const;
const KNOWN_BY_ID = new Map(ALL_KNOWN_SOUNDS.map((sound) => [sound.id, sound]));

export function getSoundsForMode(mode: CalmSoundsMode): readonly CalmSound[] {
  if (mode === "preview") {
    return PREVIEW_SOUND_CATALOGUE.filter(
      (sound) =>
        sound.enabled &&
        sound.previewOnly &&
        validateCalmSoundCatalogue(
          [sound],
          CALM_AUDIO_ASSET_REGISTRY,
          { production: false },
        ).length === 0,
    );
  }
  if (mode === "production") {
    return PRODUCTION_SOUND_CATALOGUE.filter(
      (sound) =>
        sound.enabled &&
        sound.productionApproved &&
        !sound.previewOnly &&
        validateCalmSoundCatalogue(
          [sound],
          CALM_AUDIO_ASSET_REGISTRY,
          { production: true },
        ).length === 0,
    );
  }
  return [];
}

export function getSoundById(
  id: string | null | undefined,
  mode: CalmSoundsMode,
): CalmSound | null {
  if (!id) return null;
  return getSoundsForMode(mode).find((sound) => sound.id === id) ?? null;
}

export function getSoundsByCategory(
  categoryId: string,
  mode: CalmSoundsMode,
): readonly CalmSound[] {
  return getSoundsForMode(mode).filter(
    (sound) => sound.category === categoryId,
  );
}

export function isKnownCalmSoundId(
  value: unknown,
): value is CalmSoundId {
  return typeof value === "string" && KNOWN_BY_ID.has(value as CalmSoundId);
}
