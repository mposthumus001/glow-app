import { createCipheriv, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const second = process.argv[3] === "2";
const keyName = second ? "QUIET_HOURS_VOL2_KEY" : "QUIET_HOURS_KEY";
const key = Buffer.from(process.env[keyName] ?? "", "hex");
if (key.length !== 32) throw new Error(`Set ${keyName} to a 32-byte hex key`);
const tracks = second ? {
  "rain-through-an-open-window": "Glow-Rain-Through-an-Open-Window.m4a",
  "the-last-embers": "Glow-The-Last-Embers.m4a",
  "whispers-in-the-forest": "Glow-Whispers-in-the-Forest.m4a",
  "distant-summer-storm": "Glow-Distant-Summer-Storm.m4a",
  "moonlight-lullaby": "Glow-Moonlight-Lullaby.m4a",
  "mums-heartbeat": "Glow-Mums-Heartbeat.m4a",
} : {
  "rain-at-3am": "Glow-Rain-at-3am-Soft.m4a",
  "rain-in-the-garden": "Glow-Rain-in-the-Garden.m4a",
  "sleepy-ocean": "Glow-Sleepy-Ocean.m4a",
  "little-fireflies": "Glow-Little-Fireflies.m4a",
};
for (const [id, file] of Object.entries(tracks)) {
  const audio = readFileSync(join(process.argv[2], file));
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(Buffer.from(id));
  const payload = Buffer.concat([nonce, cipher.update(audio), cipher.final(), cipher.getAuthTag()]);
  writeFileSync(join("audio/quiet-hours", id + ".enc"), payload);
}
