import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { albumPageNumber, processedPhotoPath, projectAlbum, validChange } from "./album.ts";

const owner = "11111111-1111-4111-8111-111111111111";
const moment = "22222222-2222-4222-8222-222222222222";
const photo = "33333333-3333-4333-8333-333333333333";
const row = { id: moment, title: "Morning", caption: null, occurred_on: "2026-07-17" };

describe("Family Moments", () => {
  it("requires an explicit action and valid IDs", () => {
    for (const share of [true, false]) {
      assert.ok(validChange({ albumId: owner, momentId: moment, share }));
    }
    assert.ok(!validChange({ albumId: "", momentId: moment, share: true }));
    assert.ok(!validChange({ albumId: owner, momentId: "../", share: false }));
    assert.ok(!validChange(JSON.parse('{"albumId":"' + owner + '","momentId":"' + moment + '","share":"false"}')));
  });

  it("keeps the album order and excludes private metadata and unrelated photos", () => {
    const entries = projectAlbum(
      [{ moment_id: "second" }, { moment_id: moment }],
      [{ ...row, id: "second" }, row, { ...row, id: "unrelated" }].map(m => ({
        ...m, baby_name: "Private", is_favourite: true, owner_parent_id: owner,
      })),
      [{ moment_id: moment, id: photo }, { moment_id: "unrelated", id: "other" }],
    );
    assert.deepEqual(entries, [
      { id: "second", title: row.title, caption: null, date: row.occurred_on, photos: [] },
      { id: moment, title: row.title, caption: null, date: row.occurred_on, photos: [photo] },
    ]);
  });

  it("omits deleted or inaccessible Moments even if a link remains", () => {
    assert.deepEqual(projectAlbum([{ moment_id: moment }], [], [{ moment_id: moment, id: photo }]), []);
    assert.deepEqual(projectAlbum([], [row], []), []);
  });

  it("only constructs the expected processed file paths", () => {
    for (const size of ["thumb", "display"]) {
      assert.equal(processedPhotoPath(owner, moment, photo, size), `${owner}/${moment}/${photo}/${size}.webp`);
    }
    assert.equal(processedPhotoPath(owner, moment, photo, "original"), null);
    assert.equal(processedPhotoPath("", moment, photo, "display"), null);
  });

  it("limits the album page to positive integer query strings", () => {
    assert.equal(albumPageNumber("2"), 2);
    for (const value of [undefined, "", "0", "-1", "1.1", "100000", ["2", "3"]]) {
      assert.equal(albumPageNumber(value), 1);
    }
  });
});
