import type { CalmSound, CalmSoundId } from "../types.ts";

export type MixLayer = { id: CalmSoundId; level: number };
export const MIX_KEY = "glow.calm.mix.v1";

export function validMix(value: unknown, sounds: readonly CalmSound[]): value is MixLayer[] {
  return Array.isArray(value) && value.length >= 2 && value.length <= 3 &&
    value.every((layer) => layer && sounds.some((sound) => sound.id === layer.id) &&
      Number.isFinite(layer.level) && layer.level >= 0 && layer.level <= 1) &&
    new Set(value.map((layer) => layer.id)).size === value.length;
}

// Only constructed after Play mix. Stream compressed sources instead of holding
// three decoded five-minute buffers in a phone's memory.
export class SoundMixer {
  private readonly context = new AudioContext();
  private readonly channels: { audio: HTMLAudioElement; gain: GainNode }[] = [];

  connect(
    primary: HTMLAudioElement, createAudio: () => HTMLAudioElement,
    sounds: readonly CalmSound[], onFailure: () => void,
  ) {
    sounds.forEach((sound, index) => {
      const audio = index === 0 ? primary : createAudio();
      const gain = this.context.createGain();
      gain.gain.value = 0;
      this.channels.push({ audio, gain });
      this.context.createMediaElementSource(audio).connect(gain).connect(this.context.destination);
      audio.volume = 1;
      if (index > 0) {
        audio.setAttribute("playsinline", "true");
        audio.loop = true;
        audio.onerror = onFailure;
        audio.src = sound.source.src;
      }
    });
  }

  adjust(layers: readonly MixLayer[], volume: number) {
    // Keep headroom even with three full-level tracks.
    const trim = Math.max(1, Math.sqrt(layers.reduce((sum, l) => sum + l.level ** 2, 0)));
    this.channels.forEach(({ gain }, i) => {
      gain.gain.setTargetAtTime(volume * layers[i].level / trim, this.context.currentTime, 0.025);
    });
  }

  async play() {
    await Promise.all([this.context.resume(), ...this.channels.map(({ audio }) => audio.play())]);
  }

  pauseExtras(reset = false) {
    for (const { audio } of this.channels.slice(1)) {
      audio.pause();
      if (reset) audio.currentTime = 0;
    }
  }

  dispose() {
    for (const { audio, gain } of this.channels.slice(1)) {
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      gain.disconnect();
    }
    this.channels.length = 0;
    void this.context.close().catch(() => undefined);
  }
}
