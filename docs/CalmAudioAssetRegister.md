# Calm audio asset register

This register is the release gate for Glow Sounds audio. A production catalogue
record must match an **Approved** entry here and in
`src/features/calm/sounds/assetRegistry.ts`. An asset without documented
provenance, redistribution rights, checksum, and review may not render in
production.

## Accepted provenance

- Original Glow-owned recordings.
- Commissioned recordings with written rights to edit, loop, distribute, and
  redistribute inside the Glow app.
- Commercial royalty-free licences that explicitly permit app redistribution.
- Verified public-domain recordings with retained evidence of status.

YouTube, Spotify or Apple Music extraction; personal-use-only licences; unclear
free-download sites; licences prohibiting in-app redistribution; and assets
without retained proof are rejected.

## Production audio standard

- Primary delivery: AAC-LC in M4A at 96–128 kbps, with MP3 at 128 kbps as the
  broad-compatibility alternative when QA requires it.
- Optional secondary delivery: WebM/Opus only when a broadly compatible primary
  source is also present.
- Target duration: 5–10 minutes for natural soundscapes; shorter generated noise
  may loop only after device QA confirms that repetition is not perceptible.
- Loop: sample-accurate, with matching ambience, DC offset, phase, and level at
  the boundary. No click, codec-padding gap, or volume jump is acceptable.
- Loudness: target approximately -23 LUFS integrated, checked by ear at low
  mobile volume; true peak no higher than -2 dBTP.
- Fade treatment: do not bake a fade into a continuously looping boundary.
  Remove transient edges and use a transparent crossfade while mastering when
  needed. The delivered first and last samples must remain loop-compatible.
- Channels: stereo for spatial natural recordings; mono is acceptable for
  intentionally non-spatial noise and must be declared.
- Sample rate: 48 kHz.
- Maximum size: 10 MB per primary asset. Prefer 6–8 MB where quality permits.
- Strip location, creator workstation, comments, and other nonessential embedded
  metadata before delivery.
- Version immutable asset URLs, for example
  `/calm/audio/soft-rain.v1.m4a`. Never replace bytes at an existing versioned
  URL.
- Record a lowercase SHA-256 checksum of the exact deployed bytes.

## Quiet Hours, Volume 1

These original pieces were composed and synthesised for Glow without third-party samples.
The listening masters and studio register are in the private archive `Glow-Quiet-Hours-Vol-1.zip`.
All four are preview only, pending release review and physical device listening tests.
Each file is 320 seconds of stereo AAC-LC at 48 kHz, nominally 128 kbps.
No external attribution is required for the private beta.

| ID | Title | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| rain-at-3am | Rain at 3am | 5192123 | `ee4a642957e3cf06c11d448ff40b1722b170f636d001e8bf28777ce4ea24bee4` |
| rain-in-the-garden | Rain in the Garden | 5201664 | `bb9911c6b6880c9cae94c2ba930ee84633b4f0f3468add4673964c15b930bac7` |
| sleepy-ocean | Sleepy Ocean | 5199550 | `c965d56989216cc58d1603cfab5c11132eb49d00d20a2520dd53561c243ceccb` |
| little-fireflies | Little Fireflies | 5252298 | `f90c64c0961826708024a8a71c0916e21b6370164c36e5b54e69c1c51442a99e` |

The server requires a signed-in, onboarded account and preview mode. It serves
`/calm/audio/<id>.v1.m4a` from authenticated AES-256-GCM files outside the public
directory. Keep `QUIET_HOURS_KEY` server-only (32 bytes encoded as hex).
To repack with that variable set, run `node scripts/pack-quiet-hours.mjs <masters-directory>`
from the project root. Verify decoded file checksums before deployment.
Never commit the key or the plain masters.

## Quiet Hours, Volume 2

Six original synthesised soundscapes and compositions, 320 seconds each.
The heartbeat is a stylised effect. No third-party audio samples were used.
Private beta only, pending listening and release review. Stereo AAC-LC at
48 kHz, nominally 128 kbps. No external attribution required for private testing.

| ID | Title | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| rain-through-an-open-window | Rain Through an Open Window | 5210683 | `d3d611b99c149c02600ec1efe48e4ab67553bdd67e77bb283517dfffe721a7c1` |
| the-last-embers | The Last Embers | 5206742 | `d76509b8df2e2cc690dfb89bcc8e16b95e318a26e8ca97ef45e3c5fa41a83b56` |
| whispers-in-the-forest | Whispers in the Forest | 5205891 | `ef2b3b532c8f77d2d4b950dd7c24b222e17d29dfdfa6e56b4ed95e71b9efbf13` |
| distant-summer-storm | Distant Summer Storm | 5212064 | `329f6380c8f38ac4a5ee1e510c8ead73c431c40900667ebdf220c9a4988a6bef` |
| moonlight-lullaby | Moonlight Lullaby | 5262323 | `bb968463c2bcf89c78ea48879a19b7c6adf3ad5e972b12418a41cf89c58da030` |
| mums-heartbeat | Mum’s Heartbeat | 5199137 | `287724d3e9296c0abbf39bea3041348ab1870f628ed40729203e01e444cdb10c` |

Masters and studio sources are in the private archive `Glow-Quiet-Hours-Vol-2.zip`.
To repack only this volume, set the separate server secret `QUIET_HOURS_VOL2_KEY`
and run `node scripts/pack-quiet-hours.mjs <masters-directory> 2`.
The existing Volume 1 key and files stay unchanged.

## Retired placeholder records

The four files in `public/calm/placeholders/` are procedurally generated,
Glow-owned, private-QA placeholders. Each is an 8-second, mono, 22.05 kHz,
16-bit PCM WAV file of 352,844 bytes. They are not production approved.

### soft-rain

- Asset ID: `soft-rain`
- Title: Soft Rain placeholder
- Creator/source: Glow procedurally generated test asset
- Licence type: Glow-owned development placeholder
- Proof: `public/calm/placeholders/README.md`
- Attribution: Not required
- Allowed usage: Private preview QA only
- Restrictions: Must not render in production Sounds
- Duration: 8 seconds
- Format: PCM WAV, mono, 22.05 kHz, 16-bit
- File size: 352,844 bytes
- SHA-256: `16925dc6e716f070ba101169527be219901057b2ccfdf2e5177010b2f53f9587`
- Version: `preview-1`
- Approval: Preview only
- Review date: 2026-07-24

### steady-hush

- Asset ID: `steady-hush`
- Title: Steady Hush placeholder
- Creator/source: Glow procedurally generated test asset
- Licence type: Glow-owned development placeholder
- Proof: `public/calm/placeholders/README.md`
- Attribution: Not required
- Allowed usage: Private preview QA only
- Restrictions: Must not render in production Sounds
- Duration: 8 seconds
- Format: PCM WAV, mono, 22.05 kHz, 16-bit
- File size: 352,844 bytes
- SHA-256: `4d9d3119123f29cda72a7290a0e8044884e82f6aac2b220dfa8084acbe727e0b`
- Version: `preview-1`
- Approval: Preview only
- Review date: 2026-07-24

### gentle-waves

- Asset ID: `gentle-waves`
- Title: Gentle Waves placeholder
- Creator/source: Glow procedurally generated test asset
- Licence type: Glow-owned development placeholder
- Proof: `public/calm/placeholders/README.md`
- Attribution: Not required
- Allowed usage: Private preview QA only
- Restrictions: Must not render in production Sounds
- Duration: 8 seconds
- Format: PCM WAV, mono, 22.05 kHz, 16-bit
- File size: 352,844 bytes
- SHA-256: `2275a413382aab61cb457ba6c8ba670662acc63bbbc85108aca25d5d5e450713`
- Version: `preview-1`
- Approval: Preview only
- Review date: 2026-07-24

### quiet-evening

- Asset ID: `quiet-evening`
- Title: Quiet Evening placeholder
- Creator/source: Glow procedurally generated test asset
- Licence type: Glow-owned development placeholder
- Proof: `public/calm/placeholders/README.md`
- Attribution: Not required
- Allowed usage: Private preview QA only
- Restrictions: Must not render in production Sounds
- Duration: 8 seconds
- Format: PCM WAV, mono, 22.05 kHz, 16-bit
- File size: 352,844 bytes
- SHA-256: `bcceb4c98af088ac9f971a275ac029d9701fbb9bf59afdf29c0146f6da5d3769`
- Version: `preview-1`
- Approval: Preview only
- Review date: 2026-07-24

## Template for a production candidate

Copy this section for every candidate:

- Asset ID:
- Title:
- Creator/source:
- Licence type:
- Proof-of-licence location:
- Attribution required:
- Attribution text:
- Allowed app usage:
- Restrictions:
- Duration:
- Loop QA result and reviewer:
- Loudness / true peak:
- Channels / sample rate / bitrate:
- Format:
- File size:
- SHA-256:
- Immutable source path:
- Version:
- Approval status: Pending
- Review date:
- Product approver:
- Legal/licensing approver:
- Device QA evidence:
