import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveRefreshAttempt } from "./imageRefresh.ts";

describe("private photo link renewal", () => {
  it("accepts a first or replacement link without fetching the image", async () => {
    for (const previous of [null, "old"]) {
      const result = await resolveRefreshAttempt(
        async () => ({ ok: true, data: { url: "new" } }), previous,
      );
      assert.deepEqual(result, { ok: true, url: "new" });
    }
  });

  it("stops on a repeated link, empty response or denied request", async () => {
    for (const result of [
      { ok: true, data: { url: "old" } },
      { ok: true, data: { url: " " } },
      { ok: false },
    ] as const) {
      const reply = await resolveRefreshAttempt(async () => result, "old");
      assert.equal(reply.ok, false);
      assert.doesNotMatch(JSON.stringify(reply), /old/);
    }
  });

  it("converts a rejected request into a safe failure", async () => {
    const reply = await resolveRefreshAttempt(async () => {
      throw new Error("private detail");
    }, null);
    assert.deepEqual(reply, { ok: false, category: "network" });
  });
});
