/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { onStage } from "@utils/lunarStage";
import { PlainSettings, Settings } from "@api/Settings";

/** Everything a theme, a quick look or a shared look can change */
const PARTS = ["LunarThemes", "LunarLook", "LunarPersonal", "CursorTrails", "TypingAnimations"];
const MOST = 20;
const past: { label: string; before: Record<string, any>; }[] = [];
let bar: HTMLElement | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

const copy = () => Object.fromEntries(PARTS.map(p => [p, JSON.parse(JSON.stringify(PlainSettings.plugins[p] ?? {}))]));

/** Makes a change to the look that can be taken back */
export function withUndo(label: string, change: () => void) {
    const before = copy();
    change();
    if (JSON.stringify(before) === JSON.stringify(copy())) return;
    past.push({ label, before });
    if (past.length > MOST) past.shift();
    show(label);
}

export const canUndo = () => past.length > 0;

export function undo() {
    const last = past.pop();
    if (!last) return;
    for (const [plugin, before] of Object.entries(last.before)) {
        const store = Settings.plugins[plugin] as any;
        const now = PlainSettings.plugins[plugin] as any ?? {};
        for (const key of new Set([...Object.keys(before), ...Object.keys(now)])) {
            if (["enabled", "own", "looks", "stars", "recent", "redrawn"].includes(key) || JSON.stringify(before[key]) === JSON.stringify(now[key])) continue;
            if (key in before) store[key] = before[key];
            else delete store[key];
        }
    }
    if (past.length) show(past[past.length - 1].label, true);
    else hide();
}

function hide() {
    clearTimeout(timer);
    bar?.remove();
    bar = undefined;
}
export { hide as hideUndo };

function show(label: string, again = false) {
    hide();
    bar = document.createElement("div");
    bar.className = "lunar-undo";
    bar.setAttribute("role", "status");
    const text = document.createElement("span");
    text.textContent = again ? `Undone. Before that: ${label}` : label;
    const back = document.createElement("button");
    back.textContent = again ? "Undo that too" : "↩ Undo";
    back.onclick = undo;
    const keep = document.createElement("button");
    keep.textContent = "Keep it";
    keep.className = "lunar-undo-keep";
    keep.onclick = hide;
    bar.append(text, back, keep);
    onStage(bar);
    timer = setTimeout(hide, 12_000);
}
