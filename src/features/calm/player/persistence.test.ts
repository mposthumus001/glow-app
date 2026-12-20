import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  CALM_PREFS_STORAGE_KEY,
  parsePersistedPrefs,
  serializePersistedPrefs,
  writePersistedPrefs,
  readPersistedPrefs,
  readPersistedPrefsV2,
} from "./persistence.ts";

describe("Calm persistence", () => {
  it("round-trips volume, favourite, and recent", () => {
    const raw = serializePersistedPrefs({
      version: 2,
      volume: 0.42,
      favouriteSoundIds: ["rain-at-3am"],
      favouriteSoundId: "rain-at-3am",
      recentSoundId: "sleepy-ocean",
      selectedSoundId: "sleepy-ocean",
    });
    const parsed = parsePersistedPrefs(raw);
    assert.deepEqual(parsed, {
      version: 2,
      volume: 0.42,
      favouriteSoundIds: ["rain-at-3am"],
      favouriteSoundId: "rain-at-3am",
      recentSoundId: "sleepy-ocean",
      selectedSoundId: "sleepy-ocean",
    });
  });

  it("drops invalid sound ids and clamps volume", () => {
    const parsed = parsePersistedPrefs(
      JSON.stringify({
        volume: 9,
        favouriteSoundIds: ["nope", "rain-at-3am", "rain-at-3am"],
        recentSoundId: "rain-at-3am",
        selectedSoundId: null,
      }),
    );
    assert.equal(parsed?.volume, 1);
    assert.deepEqual(parsed?.favouriteSoundIds, ["rain-at-3am"]);
    assert.equal(parsed?.recentSoundId, "rain-at-3am");
  });

  it("does not persist a sleep timer", () => {
    const raw = serializePersistedPrefs({
      version: 2,
      volume: 0.7,
      favouriteSoundIds: [],
      recentSoundId: null,
      selectedSoundId: null,
    });
    assert.equal(raw.includes("sleep"), false);
    assert.equal(raw.includes("timer"), false);
  });

  it("reads and writes through a storage-like object", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };

    writePersistedPrefs(storage, {
      version: 2,
      volume: 0.2,
      favouriteSoundIds: ["little-fireflies"],
      recentSoundId: "little-fireflies",
      selectedSoundId: "little-fireflies",
    });

    assert.ok(store.has(CALM_PREFS_STORAGE_KEY));
    const prefs = readPersistedPrefsV2(storage);
    assert.deepEqual(prefs?.favouriteSoundIds, ["little-fireflies"]);
    assert.equal(prefs?.volume, 0.2);
    assert.equal(readPersistedPrefs(storage)?.favouriteSoundId, "little-fireflies");
  });

  it("returns null for corrupt storage", () => {
    assert.equal(parsePersistedPrefs("{"), null);
    assert.equal(parsePersistedPrefs(null), null);
  });

  it("safely migrates the v1 single favourite shape", () => {
    const parsed = parsePersistedPrefs(
      JSON.stringify({
        volume: "invalid",
        favouriteSoundId: "rain-at-3am",
        selectedSoundId: "unknown",
      }),
    );
    assert.equal(parsed?.version, 2);
    assert.equal(parsed?.volume, 0.7);
    assert.deepEqual(parsed?.favouriteSoundIds, ["rain-at-3am"]);
    assert.equal(parsed?.selectedSoundId, null);
  });
});
