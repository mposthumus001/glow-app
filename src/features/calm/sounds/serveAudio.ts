import { createDecipheriv, createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { CalmSound } from "./types.ts";

export async function loadAudio(sound: CalmSound) {
  const secret = sound.volume === 2 ? process.env.QUIET_HOURS_VOL2_KEY : process.env.QUIET_HOURS_KEY;
  const key = Buffer.from(secret ?? "", "hex");
  const file = await readFile(join(process.cwd(), "audio", "quiet-hours", sound.id + ".enc"));
  const decipher = createDecipheriv("aes-256-gcm", key, file.subarray(0, 12));
  decipher.setAAD(Buffer.from(sound.id));
  decipher.setAuthTag(file.subarray(-16));
  const data = Buffer.concat([decipher.update(file.subarray(12, -16)), decipher.final()]);
  if (data.length !== sound.fileSizeBytes ||
      "sha256:" + createHash("sha256").update(data).digest("hex") !== sound.checksum) {
    throw new Error("Audio does not match the catalogue");
  }
  return data;
}

// Browsers can probe the header, request the tail, or resume a partially loaded loop.
export function audioResponse(request: Request, data: Uint8Array) {
  const size = data.length;
  const headers = new Headers({
    "Content-Type": "audio/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Length": String(size),
  });
  if (request.method === "HEAD") return new Response(null, { headers });
  const range = request.headers.get("range");
  let start = 0;
  let end = size - 1;
  if (range !== null) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
    if (match) {
      start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
    }
    if (!match || start > end) {
      headers.set("Content-Range", "bytes */" + size);
      headers.set("Content-Length", "0");
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
  }

  let offset = start;
  const body = new ReadableStream({
    pull(controller) {
      const next = Math.min(offset + 64 * 1024, end + 1);
      controller.enqueue(data.subarray(offset, next));
      offset = next;
      if (offset > end) controller.close();
    },
  });
  return new Response(body, { status: range !== null ? 206 : 200, headers });
}
