/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { definePluginSettings } from "@api/Settings";
import { motifUrl } from "@utils/lunarMotifs";
import { setVar } from "@utils/lunarRoot";
import definePlugin, { OptionType } from "@utils/types";

import { packArt, PACKS } from "./packs";

/** What hangs from the top of the window: a name, the shapes on the string and their colors. No colors means your theme's */
export const GARLANDS: Record<string, [string, string[], string[]?]> = {
    lights: ["Fairy lights", []], lanterns: ["Paper lanterns", ["lantern"], ["#e9694a", "#f0a63f", "#dd4f58"]], flowers: ["Blossoms", ["blossom", "petal", "blossom"]], stars: ["Moons and stars", ["moon", "star", "spark"]], hearts: ["Hearts", ["heart"], ["#e5667f", "#f0a0ae"]],
    leaves: ["Autumn leaves", ["maple", "leaf"], ["#d9822b", "#b8452d", "#e0b04a"]], bows: ["Bows", ["bow"]], bats: ["Bats and pumpkins", ["bat", "pumpkin", "bat", "ghost"], ["#8d6bb8", "#e88a35", "#6f5a93", "#d8d4ea"]], flakes: ["Snowflakes", ["flake"]], gems: ["Crystals", ["gem", "diamond"]], bells: ["Bells and stars", ["bell", "star"], ["#e0b04a", "#d9544f"]]
};
const MOVED: Record<string, string> = { spooky: "bats", moons: "stars" };

const settings = definePluginSettings({
    corner: {
        type: OptionType.SELECT, description: "Ornaments in the corners of the chat, behind the text",
        options: [{ label: "None", value: "none", default: true }, ...Object.entries(PACKS).map(([value, [label]]) => ({ label, value }))], onChange: () => draw()
    },
    cornerSize: { type: OptionType.SLIDER, description: "How big the corners are, in pixels", markers: [60, 100, 140, 200, 260], default: 140, stickToMarkers: false, onChange: () => tune() },
    cornerAlpha: { type: OptionType.SLIDER, description: "How visible the corners are, in percent", markers: [10, 25, 45, 70, 100], default: 45, stickToMarkers: false, onChange: () => tune() },
    corners: { type: OptionType.SELECT, description: "Which corners", options: [{ label: "All four", value: "all", default: true }, { label: "Top two", value: "top" }, { label: "Two across from each other", value: "cross" }], onChange: () => draw() },
    kind: {
        type: OptionType.SELECT, description: "What hangs from the top of the window",
        options: [{ label: "Nothing", value: "none" }, { label: "Whatever suits the time of year", value: "auto", default: true }, ...Object.entries(GARLANDS).map(([value, [label]]) => ({ label, value }))], onChange: () => draw()
    }
});

const BULBS = ["#e86a5e", "#eebf57", "#62bb7d", "#5aa7de", "#b088d6"];
let running = false;
let string: HTMLElement | undefined;
let timer: ReturnType<typeof setInterval> | undefined;

export function season(month = new Date().getMonth() + 1) {
    return month === 12 || month === 1 ? "lights" : month === 2 ? "hearts" : month === 10 ? "bats" : month >= 3 && month <= 5 ? "flowers" : month === 9 || month === 11 ? "leaves" : "stars";
}

export function garland(kind: string, count: number) {
    const [, shapes, colors] = GARLANDS[kind] ?? GARLANDS[MOVED[kind]] ?? GARLANDS.lights, el = document.createElement("div");
    el.className = `lunar-decor lunar-decor-${shapes.length ? "shapes" : "lights"}`;
    for (let i = 0; i < count; i++) {
        const bit = document.createElement("i");
        bit.style.cssText = `--drop:${[4, 11, 14, 11][i % 4]}px;--bulb:${BULBS[i % BULBS.length]};animation-delay:${i % 4 * -0.6}s`;
        if (shapes.length) {
            const art = motifUrl(shapes[i % shapes.length]);
            bit.style.cssText += `;background:${colors?.[i % colors.length] ?? `var(--lunar-${i % 2 ? "b" : "a"})`};mask:${art} center / contain no-repeat`;
        }
        el.append(bit);
    }
    return el;
}

/** Discord swaps the chat panel when you move around, so this looks again now and then */
function place() {
    const kind = running ? settings.store.corner ?? "none" : "none", which = settings.store.corners;
    for (const page of document.querySelectorAll('[class*="page_"][data-collapsed]')) {
        const own = [...page.children].find(c => c.className === "lunar-corners") as HTMLElement | undefined;
        if (own?.dataset.kind === kind + which) continue;
        own?.remove();
        if (!PACKS[kind]) continue;
        const el = document.createElement("div");
        el.className = "lunar-corners";
        el.dataset.kind = kind + which;
        el.setAttribute("aria-hidden", "true");
        for (const spot of which === "top" ? ["tl", "tr"] : which === "cross" ? ["tl", "br"] : ["tl", "tr", "bl", "br"]) {
            const corner = document.createElement("i");
            corner.dataset.at = spot;
            el.append(corner);
        }
        page.prepend(el);
    }
}
function tune() {
    setVar("--lunar-corner-size", running ? `${settings.store.cornerSize}px` : null);
    setVar("--lunar-corner-alpha", running ? `${settings.store.cornerAlpha / 100}` : null);
}
function draw() {
    string?.remove();
    string = undefined;
    clearInterval(timer);
    timer = undefined;
    const { kind = "auto", corner = "none" } = settings.store;
    setVar("--lunar-corner-art", running && PACKS[corner] ? packArt(corner)! : null);
    tune();
    place();
    if (!running) return;
    if (PACKS[corner]) timer = setInterval(() => { if (!document.hidden) place(); }, 1500);
    if (kind !== "none") document.body.append(string = garland(kind === "auto" ? season() : kind, 26));
}

export default definePlugin({
    name: "SeasonalDecor",
    hidden: true,
    description: `Decorations: ${Object.keys(PACKS).length} sets of corner ornaments that sit behind the chat, and garlands along the top of the window`,
    tags: ["Fun", "Appearance"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        running = true;
        draw();
    },

    stop() {
        running = false;
        draw();
    }
});
