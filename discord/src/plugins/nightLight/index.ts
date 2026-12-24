/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin, { OptionType } from "@utils/types";

const hours = Array.from({ length: 24 }, (_, h) => ({ label: `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`, value: h }));
const settings = definePluginSettings({
    warmth: { type: OptionType.SLIDER, description: "How warm", markers: [10, 20, 30, 45, 60], default: 25, stickToMarkers: false, onChange: () => apply() },
    dim: { type: OptionType.SLIDER, description: "How dim", markers: [0, 10, 20, 35, 50], default: 10, stickToMarkers: false, onChange: () => apply() },
    from: { type: OptionType.SELECT, description: "Comes on at", options: hours.map(h => ({ ...h, default: h.value === 21 })), onChange: () => apply() },
    to: { type: OptionType.SELECT, description: "Goes off at", options: hours.map(h => ({ ...h, default: h.value === 7 })), onChange: () => apply() }
});

let shade: HTMLElement | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
/** Set from the dock. Lasts until the next scheduled change */
let forced: boolean | undefined;
let lastScheduled: boolean | undefined;

function scheduled() {
    const { from, to } = settings.store;
    const hour = new Date().getHours();
    return from <= to ? hour >= from && hour < to : hour >= from || hour < to;
}

function apply() {
    if (!shade) return;
    const plan = scheduled();
    if (plan !== lastScheduled) forced = undefined;
    lastScheduled = plan;
    const { warmth, dim } = settings.store;
    shade.style.background = `linear-gradient(rgb(255 140 40 / ${warmth / 2}%), rgb(255 140 40 / ${warmth / 2}%)), rgb(0 0 0 / ${dim}%)`;
    shade.style.opacity = forced ?? plan ? "1" : "0";
}

export default definePlugin({
    name: "NightLight",
    description: "Makes Discord warmer and dimmer at night, so it's easier on your eyes. Off until you turn it on",
    tags: ["Utility", "Appearance"],
    authors: [{ name: "Fatal", id: 0n }],
    settings,

    start() {
        shade = document.createElement("div");
        shade.style.cssText = "position:fixed;inset:0;z-index:9997;pointer-events:none;transition:opacity 1.5s;opacity:0";
        document.body.append(shade);
        forced = lastScheduled = undefined;
        apply();
        timer = setInterval(apply, 60_000);
        addPanel({ id: "nightlight", icon: "lamp", name: "Night light", open: () => { forced = !(forced ?? scheduled()); apply(); } });
    },

    stop() {
        clearInterval(timer);
        shade?.remove();
        shade = undefined;
        removePanel("nightlight");
    }
});
