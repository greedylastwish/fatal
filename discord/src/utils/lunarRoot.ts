/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./lunar.css";

import { managedStyleRootNode } from "@api/Styles";

import { setCssFlags } from "./lunarCss";

// Discord rewrites the class and style of <html>, so flags live in an
// attribute of our own and variables in a stylesheet.
const flags = new Set<string>();
const vars = new Map<string, string>();
let style: HTMLStyleElement | undefined;
let observer: MutationObserver | undefined;
let waiting = false;

/**
 * Things that come and go while you use Discord. They're kept apart from the choices: most of Fatal's rules depend on
 * data-lunar, so changing it makes the browser work out the whole page again, and these would do that all the time
 */
const MOMENTS = new Set(["settings-open", "fatal-open", "peeking"]);
const now = new Set<string>();

function writeFlags() {
    const root = document.documentElement;
    for (const [name, set] of [["data-lunar", flags], ["data-lunar-now", now]] as const) {
        const value = [...set].join(" ");
        if ((root.getAttribute(name) ?? "") !== value) root.setAttribute(name, value);
    }
}

const watchers = new Set<(name: string, on: boolean) => void>();
/** Runs whenever one of these goes on or off */
export function onFlag(f: (name: string, on: boolean) => void) {
    watchers.add(f);
    return () => void watchers.delete(f);
}

/** Turns CSS under [data-lunar~="name"] on or off, or [data-lunar-now~="name"] for a passing moment */
export function setFlag(name: string, on: boolean) {
    const moment = MOMENTS.has(name), set = moment ? now : flags;
    if (set.has(name) === on && observer) return;
    on ? set.add(name) : set.delete(name);
    writeFlags();
    if (!moment) setCssFlags(flags);
    watchers.forEach(f => f(name, on));
    if (!observer) {
        observer = new MutationObserver(writeFlags);
        observer.observe(document.documentElement, { attributeFilter: ["data-lunar", "data-lunar-now"] });
    }
}

export const hasFlag = (name: string) => flags.has(name) || now.has(name);

let plain = false;
const plainers = new Set<(on: boolean) => void>();
/** Whether Discord is shown the way it comes, without any of Fatal's styling */
export const isPlain = () => plain;
export function setPlain(on: boolean) {
    if (plain === on) return;
    plain = on;
    plainers.forEach(f => f(on));
}
/** Runs when that's switched, and right away if it's on */
export function whenPlain(f: (on: boolean) => void) {
    plainers.add(f);
    if (plain) f(true);
    return () => void plainers.delete(f);
}

/** Sets a CSS variable everywhere. Pass null to remove it */
export function setVar(name: `--lunar-${string}`, value: string | null) {
    if ((vars.get(name) ?? null) === value) return;
    value === null ? vars.delete(name) : vars.set(name, value);
    if (waiting) return;
    waiting = true;
    // Changing one of these makes the browser look at the whole page again, so a group of changes goes in together
    queueMicrotask(() => {
        waiting = false;
        if (!style?.isConnected) managedStyleRootNode.append(style ??= document.createElement("style"));
        style.textContent = `:root{${[...vars].map(([k, v]) => `${k}:${v}`).join(";")}}`;
    });
}

/** The current accent colors, for things drawn on a canvas */
export const accents = () => [vars.get("--lunar-a") || "#c7d2fe", vars.get("--lunar-b") || "#818cf8"];

/** Near black or white, whichever reads better on these colors */
export function textOn(...colors: string[]) {
    const light = colors.map(c => {
        const n = parseInt(c.slice(1), 16);
        return (n >> 16) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114;
    });
    return light.reduce((a, b) => a + b) / light.length > 140 ? "#101114" : "#ffffff";
}
