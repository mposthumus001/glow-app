import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PREVIEW_SOUND_CATALOGUE } from "./catalogue.ts";
import { getCalmSoundsMode } from "./flags.ts";
import { audioResponse, loadAudio } from "./serveAudio.ts";

const data = new Uint8Array([1, 2, 3, 4, 5]);
function get(range?: string, method = "GET") {
  return audioResponse(new Request("http://localhost/track", {
    method, headers: range ? { range } : {},
  }), data);
}

describe("Quiet Hours", () => {
  it("serves full audio privately and supports HEAD", async () => {
    const res = get();
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("Content-Type"), "audio/mp4");
    assert.equal(res.headers.get("Cache-Control"), "private, no-store");
    assert.deepEqual(new Uint8Array(await res.arrayBuffer()), data);
    const head = get(undefined, "HEAD");
    assert.equal(head.headers.get("Content-Length"), "5");
    assert.equal(head.body, null);
  });

  it("supports probes, seeking and suffixes", async () => {
    for (const [range, start, end] of [
      ["0-1", 0, 1], ["1-", 1, 4], ["-2", 3, 4], ["3-90", 3, 4],
    ] as const) {
      const res = get("bytes=" + range);
      assert.equal(res.status, 206);
      assert.equal(res.headers.get("Content-Range"), `bytes ${start}-${end}/5`);
      assert.deepEqual(new Uint8Array(await res.arrayBuffer()), data.slice(start, end + 1));
    }
  });

  it("rejects invalid ranges", () => {
    for (const range of ["5-", "3-1", "-", "-0", "x", "1-2,3-4"]) {
      const res = get("bytes=" + range);
      assert.equal(res.status, 416);
      assert.equal(res.headers.get("Content-Range"), "bytes */5");
    }
  });

  const hostedPreview = process.env.VERCEL === "1" && getCalmSoundsMode() === "preview";
  it("verifies every master against the register", {
    skip: !hostedPreview && !process.env.QUIET_HOURS_KEY,
  }, async () => {
    for (const track of PREVIEW_SOUND_CATALOGUE) {
      const audio = await loadAudio(track);
      assert.equal(audio.toString("ascii", 4, 8), "ftyp");
    }
  });
});
