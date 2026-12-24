/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { definePluginSettings } from "@api/Settings";
import { currentTheme, onTheme } from "@plugins/lunarThemes";
import { solid } from "@plugins/lunarThemes/css";
import { setFlag, setVar, textOn, whenPlain } from "@utils/lunarRoot";
import definePlugin, { OptionType } from "@utils/types";

/** Older choices. New ones are hex codes, and these still work for anyone who had one */
const GRADIENTS: Record<string, [string, string, string]> = {
    // name: [label, from, to]
    lunar: ["Moonlight", "#c7d2fe", "#818cf8"], eclipse: ["Eclipse", "#ffffff", "#8b8b99"], ocean: ["Ocean", "#38bdf8", "#6366f1"],
    aurora: ["Aurora", "#34d399", "#a78bfa"], candy: ["Candy", "#f472b6", "#c084fc"], gold: ["Gold", "#fbbf24", "#f97316"],
    sunset: ["Sunset", "#fb7185", "#fbbf24"], mint: ["Mint", "#5eead4", "#86efac"], grape: ["Grape", "#a855f7", "#ec4899"],
    cherry: ["Cherry", "#ef4444", "#fb7185"], midnight: ["Midnight", "#6366f1", "#3b82f6"], solar: ["Solar", "#ff7a45", "#ff4d8d"], mono: ["Mono", "#a3a3a3", "#e5e5e5"],
    candycane: ["Candy cane", "#ef4444", "#fecaca"], snowfall: ["Snowfall", "#e0f2fe", "#7dd3fc"], mistletoe: ["Mistletoe", "#22c55e", "#ef4444"],
    gingerbread: ["Gingerbread", "#b45309", "#fde68a"], icicle: ["Icicle", "#a5f3fc", "#60a5fa"], cocoa: ["Hot cocoa", "#92400e", "#fbcfe8"],
    northernlights: ["Northern lights", "#22d3ee", "#4ade80"], frostberry: ["Frostberry", "#93c5fd", "#c084fc"], fireplace: ["Fireplace", "#f97316", "#facc15"],
    pumpkin: ["Pumpkin", "#fb923c", "#a855f7"], witch: ["Witch's brew", "#a3e635", "#7c3aed"], bloodmoon: ["Blood moon", "#dc2626", "#fb923c"],
    cottoncandy: ["Cotton candy", "#f9a8d4", "#93c5fd"], bubblegum: ["Bubblegum", "#f472b6", "#22d3ee"], strawberry: ["Strawberry milk", "#fb7185", "#ffe4e6"],
    peach: ["Peach", "#fdba74", "#fda4af"], sakura: ["Sakura", "#fbcfe8", "#f472b6"], lavender: ["Lavender", "#ddd6fe", "#a78bfa"],
    unicorn: ["Unicorn", "#f0abfc", "#67e8f9"], marshmallow: ["Marshmallow", "#fff1f2", "#fbcfe8"], kitty: ["Kitty", "#fda4af", "#fcd34d"],
    honey: ["Honey", "#fde68a", "#f59e0b"], matcha: ["Matcha", "#d9f99d", "#84a98c"], mermaid: ["Mermaid", "#2dd4bf", "#c084fc"],
    forest: ["Forest", "#86efac", "#15803d"], sky: ["Clear sky", "#bae6fd", "#38bdf8"], autumn: ["Autumn", "#f59e0b", "#b91c1c"],
    synthwave: ["Synthwave", "#f0abfc", "#22d3ee"], neon: ["Neon", "#facc15", "#ec4899"], toxic: ["Toxic", "#a3e635", "#22c55e"], galaxy: ["Galaxy", "#a78bfa", "#f472b6"]
};

const EDGES = [["Run: one light goes round", "run"], ["Twins: two lights chase each other", "twin"], ["Flow: the whole edge turns", "flow"], ["Wave: colors slide across", "wave"], ["Rainbow", "rainbow"], ["Breathe: fades in and out", "breathe"], ["Dashes: moving stitches", "dash"], ["Candy cane: moving stripes", "candy"], ["Draw: traces the outline", "draw"], ["Corners: light in each corner", "corners"], ["Flicker: a neon sign", "flicker"]];
const edgeOptions = (first: string) => [{ label: first, value: "theme", default: true }, ...EDGES.map(([label, value]) => ({ label, value }))];

const HEX = /^#[0-9a-f]{6}$/i;
const toggle = (description: string, value = true) => ({ type: OptionType.BOOLEAN as const, description, default: value, onChange: () => apply() });

const settings = definePluginSettings({
    colors: {
        type: OptionType.SELECT,
        description: "Gradient",
        options: [
            { label: "Match my theme", value: "theme", default: true },
            { label: "My own hex codes (set below)", value: "custom" }
        ],
        onChange: () => apply()
    },
    customColors: {
        type: OptionType.STRING,
        description: "Your two hex codes, such as #c7d2fe, #818cf8",
        default: "#c7d2fe, #818cf8",
        onChange: () => apply()
    },
    edge: {
        type: OptionType.SELECT,
        description: "Light around boxes you point at",
        options: edgeOptions("Whatever suits the theme"),
        onChange: () => apply()
    },
    messageEdge: {
        type: OptionType.SELECT,
        description: "Light around messages you point at",
        options: [...edgeOptions("Same as other boxes"), { label: "None", value: "none" }],
        onChange: () => apply()
    },
    edgeSpeed: {
        type: OptionType.SLIDER,
        description: "Seconds for one lap",
        markers: [1, 2, 3, 5, 8],
        default: 3,
        stickToMarkers: false,
        onChange: () => apply()
    },
    icons: toggle("Gradient icons for calls, the message box and the toolbar"),
    entrance: toggle("New messages slide in"),
    chatBox: toggle("Glow around the message box while you type"),
    servers: toggle("Server icons lift when you point at them"),
    folders: toggle("Folders as tinted glass tiles"),
    mentions: toggle("Gradient behind messages that mention you"),
    selection: toggle("Your colors for selected text")
});

const OPTIONS = ["icons", "entrance", "chatBox", "servers", "folders", "mentions", "selection"] as const;
let running = false;
let forget: (() => void) | undefined;
let defs: HTMLElement | undefined;

export function pair(): string[] {
    const { colors, customColors } = settings.store;
    if (colors === "custom") {
        const custom = customColors.split(",").map(c => c.trim());
        if (custom.length >= 2 && custom.length <= 6 && custom.every(c => HEX.test(c))) return custom;
    }
    return GRADIENTS[colors as string]?.slice(1) ?? currentTheme()?.accent.slice(0, 2) ?? GRADIENTS.lunar.slice(1);
}

function apply() {
    const all = pair(), [a, b, c] = all;
    const { edge, messageEdge, edgeSpeed } = settings.store;
    const style = (name: string) => name === "none" ? "none" : `lunar-edge-${name}`;
    const set = (name: `--lunar-${string}`, value: string | null) => setVar(name, running ? value : null);

    set("--lunar-a", a);
    set("--lunar-b", b);
    setVar("--lunar-c", running && c || (currentTheme()?.accent[2] ?? null));
    set("--lunar-stops", all.length > 2 ? all.join(", ") : null);
    set("--lunar-on", textOn(a, b));
    setVar("--lu-on" as any, running ? textOn(a) : null);
    set("--lunar-solid-a", solid(a));
    set("--lunar-solid-b", solid(b));
    set("--lunar-edge-style", style(edge === "theme" ? currentTheme()?.edge ?? "run" : edge as string));
    set("--lunar-message-edge", messageEdge === "theme" ? null : style(messageEdge as string));
    set("--lunar-edge-speed", `${edgeSpeed}s`);
    for (const option of OPTIONS) setFlag(`look-${option}`, running && settings.store[option]);

    // Icons are drawn with a fill, which can only use a gradient that exists in the page as SVG
    if (running && settings.store.icons && !defs) {
        defs = document.createElement("div");
        defs.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
        defs.innerHTML = '<svg width="0" height="0" aria-hidden="true"><linearGradient id="lunar-icon" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24"><stop offset="0" stop-color="var(--lunar-a)"/><stop offset="1" stop-color="var(--lunar-b)"/></linearGradient></svg>';
        document.body.append(defs);
    } else if (!running || !settings.store.icons) {
        defs?.remove();
        defs = undefined;
    }
    // Pointers and picture frames are images, so they're drawn again in the new colors
    dispatchEvent(new Event("lunar-colors"));
}

let forgetPlain: (() => void) | undefined;
export default definePlugin({
    name: "LunarLook",
    hidden: true,
    required: true,
    description: "Your own gradient and eleven moving edges, plus small touches you can switch off one by one",
    tags: ["Appearance", "Customisation"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        running = true;
        forgetPlain = whenPlain(on => { running = !on; apply(); });
        forget = onTheme(apply);
    },

    stop() {
        forgetPlain?.();
        running = false;
        forget?.();
        apply();
    }
});
