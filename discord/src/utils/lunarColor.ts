/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/** Hue 0-360, the rest 0-1 */
export type Hsv = [number, number, number];

const two = (n: number) => Math.round(n).toString(16).padStart(2, "0");
export const toHex = (r: number, g: number, b: number) => `#${two(r)}${two(g)}${two(b)}`;
export const toRgb = (hex: string): [number, number, number] => {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, n >> 8 & 255, n & 255];
};

export function hsvToHex([h, s, v]: Hsv) {
    const f = (n: number) => {
        const k = (n + h / 60) % 6;
        return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)));
    };
    return toHex(f(5), f(3), f(1));
}

/** Greys have no hue of their own, so they keep the one from before */
export function hexToHsv(hex: string, before?: Hsv): Hsv {
    const [r, g, b] = toRgb(hex).map(v => v / 255);
    const most = Math.max(r, g, b), gap = most - Math.min(r, g, b);
    const h = !gap ? before?.[0] ?? 0 : 60 * (most === r ? ((g - b) / gap + 6) % 6 : most === g ? (b - r) / gap + 2 : (r - g) / gap + 4);
    return [h, most ? gap / most : before?.[1] ?? 0, most];
}

export function hexToHsl(hex: string): [number, number, number] {
    const [h, s, v] = hexToHsv(hex);
    const l = v * (1 - s / 2);
    return [Math.round(h) % 360, Math.round(100 * (l && l < 1 ? (v - l) / Math.min(l, 1 - l) : 0)), Math.round(l * 100)];
}
export function hslToHex(h: number, s: number, l: number) {
    s /= 100;
    l /= 100;
    const v = l + s * Math.min(l, 1 - l);
    return hsvToHex([(h % 360 + 360) % 360, v ? 2 * (1 - l / v) : 0, v]);
}

/** Accepts #rrggbb, #rgb, both without the #, rgb(1, 2, 3) and hsl(1, 2%, 3%) */
export function readColor(text: string): string | undefined {
    const t = text.trim().toLowerCase();
    const h = t.replace(/^#/, "");
    if (/^[\da-f]{6}$/.test(h)) return `#${h}`;
    if (/^[\da-f]{3}$/.test(h)) return `#${[...h].map(c => c + c).join("")}`;
    const [, kind, inside] = /^(rgb|hsl)a?\(([^)]+)\)$/.exec(t) ?? [];
    const n = inside?.match(/[\d.]+/g)?.slice(0, 3).map(Number);
    if (n?.length !== 3) return;
    return kind === "hsl" ? hslToHex(n[0], Math.min(100, n[1]), Math.min(100, n[2])) : toHex(...n.map(v => Math.min(255, v)) as [number, number, number]);
}

/** How well a color can be told apart from what's behind it. 4.5 and up is easy to read */
export function contrast(a: string, b: string) {
    const light = (h: string) => toRgb(h).map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [x, y] = [light(a), light(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
}

/** Pairs that go with a color */
export function ideas(hex: string): [string, string, string][] {
    const [h, s, v] = hexToHsv(hex);
    const turn = (by: number, sat = 1, bright = 1) => hsvToHex([(h + by + 360) % 360, Math.min(1, s * sat), Math.min(1, v * bright)]);
    return [
        ["Neighbors", hex, turn(38)], ["Other neighbors", hex, turn(-38)], ["Opposites", hex, turn(180)], ["Triangle", hex, turn(120)],
        ["Other triangle", hex, turn(-120)], ["Fade to dark", hex, turn(0, 1.1, 0.5)], ["Fade to pale", hex, turn(12, 0.3, 1.4)]
    ];
}
