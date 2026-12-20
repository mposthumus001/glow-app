export type AlbumChoice = { id: string; name: string; shared: boolean };
export type AlbumEntry = {
  id: string;
  title: string | null;
  caption: string | null;
  date: string;
  photos: string[];
};
export type AlbumPage = { entries: AlbumEntry[]; page: number; more: boolean };
export type ShareChange = { albumId: string; momentId: string; share: boolean };

export function validId(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(value);
}

export function validChange(input: ShareChange) {
  return validId(input?.albumId) && validId(input?.momentId) &&
    typeof input.share === "boolean";
}

export function albumPageNumber(raw?: string | string[]) {
  return typeof raw === "string" && /^[1-9]\d{0,4}$/.test(raw) ? Number(raw) : 1;
}

// Keep the projection explicit. The shared UI never needs a child, parent,
// household, original filename, storage path, favourite or private tag.
export function projectAlbum(
  links: { moment_id: string }[],
  moments: { id: string; title: string | null; caption: string | null; occurred_on: string }[],
  media: { id: string; moment_id: string }[],
): AlbumEntry[] {
  const byId = new Map(moments.map(m => [m.id, m]));
  const photos = new Map<string, string[]>();
  for (const item of media) {
    const list = photos.get(item.moment_id) ?? [];
    list.push(item.id);
    photos.set(item.moment_id, list);
  }
  return links.flatMap(({ moment_id }) => {
    const row = byId.get(moment_id);
    if (!row) return [];
    return [{
      id: row.id, title: row.title, caption: row.caption,
      date: row.occurred_on, photos: photos.get(row.id) ?? [],
    }];
  });
}

export function processedPhotoPath(
  owner: string, moment: string, media: string, size: string,
): string | null {
  if (![owner, moment, media].every(validId)) return null;
  if (size !== "thumb" && size !== "display") return null;
  return `${owner}/${moment}/${media}/${size}.webp`;
}
