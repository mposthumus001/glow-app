import assert from "node:assert/strict";
import { it } from "node:test";
import { PREVIEW_SOUND_CATALOGUE as sounds } from "../sounds/catalogue.ts";
import { validMix } from "./SoundMixer.ts";

const rain = { id: "rain-in-the-garden", level: 0.64 };
const moon = { id: "moonlight-lullaby", level: 0.36 };
const sea = { id: "sleepy-ocean", level: 0 };

it("supports two or three layers from either volume, including a muted layer", () => {
  assert.ok(validMix([rain, moon], sounds));
  assert.ok(validMix([rain, moon, sea], sounds));
});

it("rejects disabled sounds, duplicates, invalid levels and extra layers", () => {
  assert.equal(validMix([rain, moon], []), false);
  for (const value of [null, {}, [rain], [rain, rain], [rain, moon, sea, moon],
    [moon, null], [rain, { id: "unknown", level: 1 }],
    ...[-1, 1.2, NaN, Infinity, "0"].map((level) => [rain, { ...moon, level }])]) {
    assert.equal(validMix(value, sounds), false);
  }
});
