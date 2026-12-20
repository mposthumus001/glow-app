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
    description: "Gentle keys, solo or with rain.",
  },
  {
    id: "ocean",
    title: "Ocean",
    description: "Gentle waves at an unhurried pace.",
  },
  {
    id: "nature",
    title: "Nature",
    description: "Leaves and distant thunder.",
  },
  {
    id: "comfort",
    title: "Comfort",
    description: "A quiet hearth or a soft pulse.",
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
    volume: 1,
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
    volume: 1,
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
    volume: 1,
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
    volume: 1,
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
  {
    id: "rain-through-an-open-window",
    volume: 2,
    slug: "rain-through-an-open-window",
    title: "Rain Through an Open Window",
    summary: "A soft wash of rain just beyond the sill.",
    category: "rain",
    categoryLabel: "Rain",
    durationLabel: "5:20",
    source: { src: "/calm/audio/rain-through-an-open-window.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_210_683,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:d3d611b99c149c02600ec1efe48e4ab67553bdd67e77bb283517dfffe721a7c1",
    licenceRecordId: "rain-through-an-open-window",
    attributionRequired: false,
    attributionText: null,
    visual: "rain",
  },
  {
    id: "the-last-embers",
    volume: 2,
    slug: "the-last-embers",
    title: "The Last Embers",
    summary: "Low flames and the occasional crackle of wood.",
    category: "comfort",
    categoryLabel: "Comfort",
    durationLabel: "5:20",
    source: { src: "/calm/audio/the-last-embers.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_206_742,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:d76509b8df2e2cc690dfb89bcc8e16b95e318a26e8ca97ef45e3c5fa41a83b56",
    licenceRecordId: "the-last-embers",
    attributionRequired: false,
    attributionText: null,
    visual: "fire",
  },
  {
    id: "whispers-in-the-forest",
    volume: 2,
    slug: "whispers-in-the-forest",
    title: "Whispers in the Forest",
    summary: "Wind in the canopy and distant bird calls.",
    category: "nature",
    categoryLabel: "Nature",
    durationLabel: "5:20",
    source: { src: "/calm/audio/whispers-in-the-forest.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_205_891,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:ef2b3b532c8f77d2d4b950dd7c24b222e17d29dfdfa6e56b4ed95e71b9efbf13",
    licenceRecordId: "whispers-in-the-forest",
    attributionRequired: false,
    attributionText: null,
    visual: "tree",
  },
  {
    id: "distant-summer-storm",
    volume: 2,
    slug: "distant-summer-storm",
    title: "Distant Summer Storm",
    summary: "Long rolls of thunder behind steady rain.",
    category: "nature",
    categoryLabel: "Nature",
    durationLabel: "5:20",
    source: { src: "/calm/audio/distant-summer-storm.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_212_064,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:329f6380c8f38ac4a5ee1e510c8ead73c431c40900667ebdf220c9a4988a6bef",
    licenceRecordId: "distant-summer-storm",
    attributionRequired: false,
    attributionText: null,
    visual: "storm",
  },
  {
    id: "moonlight-lullaby",
    volume: 2,
    slug: "moonlight-lullaby",
    title: "Moonlight Lullaby",
    summary: "A slow piano melody with room between notes.",
    category: "piano",
    categoryLabel: "Piano",
    durationLabel: "5:20",
    source: { src: "/calm/audio/moonlight-lullaby.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_262_323,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:bb968463c2bcf89c78ea48879a19b7c6adf3ad5e972b12418a41cf89c58da030",
    licenceRecordId: "moonlight-lullaby",
    attributionRequired: false,
    attributionText: null,
    visual: "piano",
  },
  {
    id: "mums-heartbeat",
    volume: 2,
    slug: "mums-heartbeat",
    title: "Mum’s Heartbeat",
    summary: "A soft double pulse in a warm hush.",
    category: "comfort",
    categoryLabel: "Comfort",
    durationLabel: "5:20",
    source: { src: "/calm/audio/mums-heartbeat.v1.m4a", format: "m4a" },
    fileSizeBytes: 5_199_137,
    loop: true,
    enabled: true,
    previewOnly: true,
    productionApproved: false,
    assetVersion: "v1",
    checksum:
      "sha256:287724d3e9296c0abbf39bea3041348ab1870f628ed40729203e01e444cdb10c",
    licenceRecordId: "mums-heartbeat",
    attributionRequired: false,
    attributionText: null,
    visual: "pulse",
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
