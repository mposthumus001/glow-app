"use client";

import { useState } from "react";
import { SlidersHorizontal, ChevronDown } from "lucide-react";
import type { CalmPlayerSnapshot, CalmSound, CalmSoundId } from "../types";
import { getCalmPlayerService } from "../player/CalmPlayerService";
import { MIX_KEY, validMix, type MixLayer } from "../player/SoundMixer";

const starter: readonly MixLayer[] = [
  { id: "rain-through-an-open-window", level: 0.6 },
  { id: "distant-summer-storm", level: 0.22 },
  { id: "moonlight-lullaby", level: 0.35 },
];

function readSaved(sounds: readonly CalmSound[]) {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(MIX_KEY) ?? "null");
    return validMix(stored, sounds) ? stored : null;
  } catch {
    return null;
  }
}

const action = "min-h-11 rounded-glow-button bg-white/[0.07] px-4 text-sm text-glow-text";
export function MixerPanel({ sounds, snapshot }: {
  sounds: readonly CalmSound[];
  snapshot: CalmPlayerSnapshot;
}) {
  const service = getCalmPlayerService();
  const [draft, setDraft] = useState<readonly MixLayer[] | null>(null);
  const [notice, setNotice] = useState("");
  const layers = draft ?? snapshot.mix ?? starter;
  const current = snapshot.mix?.length === layers.length &&
    layers.every((l, i) => snapshot.mix?.[i]?.id === l.id);
  const playing = current && snapshot.status === "playing";
  const loading = current && snapshot.status === "loading";
  const audible = layers.some((l) => l.level > 0);

  function change(index: number, layer: MixLayer | null) {
    setNotice("");
    const next = layers.slice();
    if (layer) next[index] = layer;
    else next.splice(index, 1);
    setDraft(next);
    if (layer && current && layers[index]?.id === layer.id) {
      service.setMixLevel(layer.id, layer.level);
    }
  }

  function load() {
    const saved = readSaved(sounds);
    if (!saved) {
      setNotice("No saved mix yet. Choose sounds and tap Save mix.");
      return;
    }
    setDraft(saved);
    if (snapshot.mix?.length === saved.length &&
        saved.every((layer, i) => snapshot.mix?.[i].id === layer.id)) {
      for (const layer of saved) service.setMixLevel(layer.id, layer.level);
      setNotice("Saved levels restored.");
    } else {
      setNotice("Saved mix loaded. Tap Play mix to listen.");
    }
  }

  function save() {
    try {
      localStorage.setItem(MIX_KEY, JSON.stringify(layers));
      setNotice("Mix saved on this device.");
    } catch {
      setNotice("This browser couldn’t save the mix.");
    }
  }

  return (
    <details className="group mb-6 rounded-glow-card border border-glow-primary/30 bg-glow-primary/[0.08]"
      onToggle={(event) => {
        if (event.currentTarget.open && !draft) setDraft(snapshot.mix ?? readSaved(sounds) ?? starter);
      }}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <SlidersHorizontal size={19} className="text-glow-primary-light" aria-hidden />
        <span className="flex-1">
          <span className="block font-semibold text-glow-text">Sound mixer</span>
          <span className="block text-xs text-glow-text-secondary">Blend up to three sounds</span>
        </span>
        <ChevronDown className="text-glow-primary-light group-open:rotate-180" size={18} aria-hidden />
      </summary>
      <div className="px-4 pb-4">
        {[0, 1, 2].map((index) => {
          const layer = layers[index];
          const title = sounds.find((s) => s.id === layer?.id)?.title;
          return (
            <div key={index} className="border-t border-white/10 py-2">
              <select aria-label={`Sound ${index + 1}`} value={layer?.id ?? ""}
                className="glow-select h-11 w-full min-w-0 truncate rounded-glow-input bg-glow-card px-2 text-sm text-glow-text"
                onChange={(event) => change(index, event.target.value ? {
                  id: event.target.value as CalmSoundId, level: layer?.level ?? 0.35,
                } : null)}>
                {index === 2 && <option value="">No third sound</option>}
                {sounds.filter((s) => !layers.some((l, i) => i !== index && l.id === s.id))
                  .map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
              {layer && <label className="flex min-h-11 items-center gap-3">
                <input aria-label={`${title} level`} className="min-w-0 flex-1 accent-glow-primary"
                  type="range" min="0" max="100" value={Math.round(100 * layer.level)}
                  onChange={(event) => change(index, { ...layer, level: Number(event.target.value) / 100 })} />
                <span className="w-10 text-right text-xs tabular-nums text-glow-text-secondary">{Math.round(layer.level * 100)}%</span>
              </label>}
            </div>
          );
        })}
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={loading || (!playing && !audible)}
            className="min-h-11 rounded-glow-button bg-glow-primary/25 px-4 text-sm font-medium text-glow-primary-light disabled:opacity-50"
            onClick={() => {
              if (playing) service.pause();
              else if (current && snapshot.mix?.every((l, i) => layers[i].level === l.level)) void service.play();
              else void service.playMix(layers);
            }}>
            {loading ? "Preparing…" : playing ? "Pause mix" : "Play mix"}
          </button>
          <button type="button" className={action} disabled={!audible} onClick={save}>Save mix</button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-glow-text-secondary" role="status">
          {notice || (!audible ? "Turn up a sound to hear your mix." : snapshot.mix && !current
            ? "Tap Play mix to switch to these sounds." : "Saving replaces your last mix on this device.")}
        </p>
        <button type="button" className="mt-1 min-h-10 text-xs text-glow-primary-light underline"
          onClick={load}>
          Load saved mix
        </button>
      </div>
    </details>
  );
}
