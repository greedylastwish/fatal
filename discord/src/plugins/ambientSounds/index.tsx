/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings, useSettings } from "@api/Settings";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin, { OptionType } from "@utils/types";
import { useReducer } from "@webpack/common";

const settings = definePluginSettings({
    volume: { type: OptionType.SLIDER, description: "Volume", markers: [5, 15, 30, 50, 80], default: 25, stickToMarkers: false, onChange: () => { if (master) master.gain.value = settings.store.volume / 100; } }
});

// [filter type, frequency, sharpness, loudness, seconds per swell (0 for steady), crackles or drops per second]
const SOUNDS: Record<string, [string, BiquadFilterType, number, number, number, number, number]> = {
    rain: ["Rain", "highpass", 1100, 0.3, 0.32, 0, 14],
    storm: ["Storm", "lowpass", 700, 0.6, 0.9, 9, 10],
    ocean: ["Ocean", "lowpass", 520, 0.4, 1, 8, 0],
    wind: ["Wind", "bandpass", 420, 1.2, 1.3, 6, 0],
    fire: ["Fireplace", "lowpass", 260, 0.5, 0.9, 3, 9],
    snow: ["Snowy night", "bandpass", 260, 0.7, 0.8, 12, 0],
    space: ["Deep space", "lowpass", 130, 3, 2, 14, 0]
};

let audio: AudioContext | undefined;
let master: GainNode | undefined;
let noise: AudioBuffer | undefined;
const playing = new Map<string, () => void>();

function play(id: string) {
    audio ??= new AudioContext();
    audio.resume();
    if (!master) {
        master = audio.createGain();
        master.connect(audio.destination);
    }
    master.gain.value = settings.store.volume / 100;
    if (!noise) {
        noise = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }

    const [, type, frequency, q, loud, swell, drops] = SOUNDS[id];
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    gain.gain.value = swell ? loud * 0.6 : loud;
    source.connect(filter).connect(gain).connect(master);
    source.start();

    let wave: OscillatorNode | undefined;
    if (swell) {
        wave = audio.createOscillator();
        const depth = audio.createGain();
        wave.frequency.value = 1 / swell;
        depth.gain.value = loud * 0.38;
        wave.connect(depth).connect(gain.gain);
        wave.start();
    }

    const crackle = drops ? setInterval(() => {
        if (!audio || !master || Math.random() > 0.7) return;
        const pop = audio.createOscillator(), quiet = audio.createGain(), now = audio.currentTime;
        pop.frequency.setValueAtTime(id === "fire" ? 90 + Math.random() * 500 : 1200 + Math.random() * 2200, now);
        quiet.gain.setValueAtTime(0.04 + Math.random() * 0.06, now);
        quiet.gain.exponentialRampToValueAtTime(0.0001, now + 0.03 + Math.random() * 0.03);
        pop.connect(quiet).connect(master);
        pop.start(now);
        pop.stop(now + 0.07);
    }, 1000 / drops) : undefined;

    playing.set(id, () => {
        clearInterval(crackle);
        source.stop();
        wave?.stop();
        gain.disconnect();
    });
}

function stop(id: string) {
    playing.get(id)?.();
    playing.delete(id);
    if (!playing.size) audio?.suspend();
}

function SoundsPanel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const store = useSettings(["plugins.AmbientSounds.volume"]).plugins.AmbientSounds;
    return (
        <div className="lunar-stack">
            <div className="lunar-chips">
                {Object.entries(SOUNDS).map(([id, [label]]) => (
                    <button key={id} className="lunar-chip" aria-pressed={playing.has(id)} onClick={() => { playing.has(id) ? stop(id) : play(id); refresh(); }}>{label}</button>
                ))}
            </div>
            <label>Volume<input type="range" min={1} max={100} value={store.volume ?? 25} style={{ width: "100%", accentColor: "var(--lunar-a)" }} onChange={e => { store.volume = Number(e.currentTarget.value); }} /></label>
            <small>Mix as many as you like. Only you can hear them.</small>
        </div>
    );
}

export default definePlugin({
    name: "AmbientSounds",
    description: "Rain, ocean, fireplace and more to relax to. Mix them however you like",
    tags: ["Fun", "Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        addPanel({ id: "sounds", icon: "headphones", name: "Sounds", Component: SoundsPanel });
    },

    stop() {
        [...playing.keys()].forEach(stop);
        audio?.close();
        audio = master = noise = undefined;
        removePanel("sounds");
    }
});
