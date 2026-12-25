/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { PlainSettings, Settings } from "@api/Settings";
import { readColor } from "@utils/lunarColor";
import { motifName } from "@utils/lunarMotifs";

import { SELECTS } from "./select";
import { BOOK, byId, CLASSIC, ENGRAVED, HUMANIST, MONO, MOVED, NARROW, OWN, ROUND, SERIF, standIn, Theme } from "./themes";

export const SHAPES: Record<Theme["layout"], [string, string]> = {
    islands: ["Islands", "Floating panels with round corners"], glass: ["Glass", "See-through panels with a bright edge"], bubbles: ["Bubbles", "Messages in bubbles, very round corners"],
    outline: ["Outline", "Thin lines and small corners"], paper: ["Paper", "Flat and quiet"], neon: ["Neon", "Glowing edges and tight corners"], pixel: ["Pixel", "Hard corners with a stepped shadow"],
    velvet: ["Velvet", "Soft, deep shading"], gilded: ["Gilded", "A double frame"], crystal: ["Crystal", "Cut corners"], brutal: ["Poster", "Solid panels, thick borders, hard shadows"],
    terminal: ["Terminal", "Solid black, square, dashed lines and fixed-width text"], chrome: ["Chrome", "Polished metal borders and buttons"]
};
export const TRIMS: Record<Theme["trim"], string> = { none: "None", scallop: "Scallops", drip: "Drips", icicle: "Icicles", stripe: "Stripes", stitch: "Stitches", zigzag: "Zigzag", lace: "Lace", blooms: "Blossoms", thorns: "Thorns", beads: "Beads", arches: "Arches" };
export const PATTERNS: Record<Theme["pattern"], string> = { plain: "None", stars: "Stars", dots: "Dots", hearts: "Hearts", waves: "Waves", clouds: "Clouds", snow: "Snow" };
export const MOVES: Record<Theme["drift"][1], string> = { fall: "Fall down", rise: "Rise up", float: "Float around", twinkle: "Twinkle in place" };
export const TYPEFACES: Record<string, string> = { "": "Discord's own", [ROUND]: "Round, friendly letters", [SERIF]: "Georgia, a classic serif", [BOOK]: "Constantia, a soft book serif", [ENGRAVED]: "Palatino, an engraved serif", [NARROW]: "Bahnschrift, a road-sign sans", [HUMANIST]: "Candara, a warm sans", [CLASSIC]: "Tahoma, from old Windows", [MONO]: "Fixed width" };

const store = () => Settings.plugins.LunarThemes as any;
export function loadOwn() {
    const list = (PlainSettings.plugins.LunarThemes as any)?.own;
    OWN.splice(0, OWN.length, ...(Array.isArray(list) ? list : []).map(t => check(t, t?.id)).filter(t => t !== undefined));
}
const save = (list: Theme[]) => {
    store().own = JSON.parse(JSON.stringify(list));
    loadOwn();
};
const freshId = () => `own${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** Makes sure a theme from a file or a friend has everything, and nothing that could break out of the CSS it ends up in */
export function check(t: any, id = freshId()): Theme | undefined {
    if (!t || typeof t !== "object") return;
    const base = byId("fatal");
    const word = (v: any, usual: string, most: number) => (typeof v === "string" ? v : usual).replace(/[<>{}"\\;]/g, "").slice(0, most).trim() || usual;
    const three = (v: any, usual: string[]) => usual.map((u, i) => readColor(String(v?.[i] ?? "")) ?? u) as Theme["accent"];
    const one = <T extends string>(v: any, from: Record<T, any>, usual: T) => Object.hasOwn(from, v) ? v as T : usual;
    const [glyphs, move] = Array.isArray(t.drift) ? t.drift : base.drift;
    if (!Array.isArray(t.accent) || !Array.isArray(t.surface)) return;
    return {
        ...base, id: /^own[a-z\d]{1,30}$/.test(id) ? id : freshId(), group: "Made by me",
        name: word(t.name, "My theme", 40), mark: motifName(String(t.mark ?? t.emoji ?? "")) ?? "katana", blurb: word(t.blurb, "Made by you", 240),
        accent: three(t.accent, base.accent), surface: three(t.surface, base.surface),
        text: readColor(String(t.text)) ?? base.text, muted: readColor(String(t.muted)) ?? base.muted, light: t.light === true || undefined,
        layout: one(t.layout, SHAPES, "islands"), select: one(t.select, SELECTS, "pill"), trim: one(t.trim, TRIMS, "none"), pattern: one(t.pattern, PATTERNS, "plain"),
        scene: /^[a-z]{2,14}$/.test(t.scene) ? t.scene : base.scene, edge: /^[a-z]{2,12}$/.test(t.edge) ? t.edge : base.edge,
        drift: [(Array.isArray(glyphs) ? glyphs : []).slice(0, 4).map(g => motifName(String(g)) ?? "dot").concat("dot").slice(0, 4), one(move, MOVES, "float")],
        intro: ["eclipse", "bloom", "curtain", "fall", "glitch", "rise"].includes(t.intro) ? t.intro : "bloom",
        font: TYPEFACES[t.font] ? t.font : undefined, picture: /^[a-z\d]{1,30}$/.test(t.picture ?? "") ? t.picture : undefined
    };
}

export const copyOf = (t: Theme, name = `${t.name} (copy)`): Theme => check({ ...t, name, blurb: t.id.startsWith("own") ? t.blurb : `Made from ${t.name.split(" — ")[0]}` })!;
export function put(theme: Theme) {
    const at = OWN.findIndex(t => t.id === theme.id);
    save(at < 0 ? [theme, ...OWN] : OWN.map(t => t.id === theme.id ? theme : t));
    // It's the one in use, so it's drawn again
    if (store().theme === theme.id) store().redrawn = Date.now();
}
export function remove(id: string) {
    save(OWN.filter(t => t.id !== id));
    if (store().theme === id) store().theme = "fatal";
}

const pack = (v: any) => btoa(unescape(encodeURIComponent(JSON.stringify(v))));
const unpack = (s: string) => JSON.parse(decodeURIComponent(escape(atob(s))));
export const codeFor = ({ id, group, ...t }: Theme) => `FATALTHEME:${pack(t)}`;
export function readTheme(text: string) {
    try {
        const t = text.trim();
        return check(/^(?:FATAL|LUNAR)THEME:/.test(t) ? unpack(t.slice(11)) : JSON.parse(t));
    } catch { /* Not a theme */ }
}

// ---------- Whole looks: the theme plus fonts, pointer, outlines and trails ----------
export const SHARED: Record<string, string[]> = { LunarThemes: ["theme", "drift", "backdrop", "layout", "trim", "fonts", "statuses", "dim", "clear", "frame", "frameSpeed", "frameWidth", "lineColors", "lineAlpha", "boxColors", "textColor", "quietColor", "linkColor"], LunarLook: ["colors", "customColors", "edge", "messageEdge", "edgeSpeed"], LunarPersonal: ["font", "fontFrom", "headFont", "pace", "fontWeight", "textSize", "lineGap", "corners", "round", "chatWidth", "avatar", "cursor", "click", "codeFont", "letterGap", "iconPack", "avatarFrame", "cursorFill", "cursorEdge", "cursorSize", "follow"], CursorTrails: ["shape", "amount", "size", "length", "speed", "alpha", "color"], TypingAnimations: ["effect", "duration", "caret", "blink", "glide"], SeasonalDecor: ["corner", "cornerSize", "cornerAlpha", "corners", "kind"] };
export type Values = Record<string, Record<string, string | number | boolean>>;
export interface Look { id: string; name: string; star?: boolean; at: number; values: Values; }

export const lookNow = (): Values => Object.fromEntries(Object.entries(SHARED).map(([plugin, keys]) => [plugin, Object.fromEntries(keys.map(k => [k, (Settings.plugins[plugin] as any)?.[k]]).filter(([, v]) => v !== undefined))]));
export function wear(look: any) {
    for (const [plugin, keys] of Object.entries(SHARED)) {
        const s = Settings.plugins[plugin] as any;
        for (const key of keys) {
            const value = look[plugin]?.[key];
            // Only plain values of the kind already there
            if (key === "theme" && typeof value === "string" && (MOVED[value] ?? standIn(value))) { s[key] = MOVED[value] ?? standIn(value); continue; }
            if (["string", "number", "boolean"].includes(typeof value) && (s[key] === undefined || typeof s[key] === typeof value) && s[key] !== value) s[key] = value;
        }
    }
}
export const lookCode = (v: Values) => {
    const theme = OWN.find(t => t.id === v.LunarThemes?.theme);
    return `FATAL:${pack(theme ? { ...v, own: theme } : v)}`;
};
export function readLook(code: string): Values | undefined {
    try {
        const { own, ...look } = unpack(code.trim().replace(/^(?:FATAL|LUNAR):/, ""));
        if (!look.LunarThemes) return;
        // A look that uses someone's own theme brings that theme along
        const theme = own && check(own, own.id);
        if (theme) {
            if (!OWN.some(t => t.id === theme.id)) put(theme);
            look.LunarThemes.theme = theme.id;
        }
        return look;
    } catch { /* Not a look */ }
}
export const looks = (): Look[] => (PlainSettings.plugins.LunarThemes as any)?.looks ?? [];
export const saveLooks = (list: Look[]) => { store().looks = JSON.parse(JSON.stringify(list)); };

const LABELS: Record<string, string> = {
    theme: "Theme", drift: "Floating things", backdrop: "Background", layout: "Shape", trim: "Trim", fonts: "Theme fonts", statuses: "Status colors", dim: "Dimming", clear: "See-through panels", frame: "Outline", frameSpeed: "Outline speed", frameWidth: "Outline thickness", lineColors: "Outline colors", lineAlpha: "Outline strength", boxColors: "Message box colors", textColor: "Text color", quietColor: "Quiet text color", linkColor: "Link color",
    colors: "Gradient", customColors: "Gradient colors", edge: "Light on hover", messageEdge: "Light on messages", edgeSpeed: "Light speed", font: "Font", fontFrom: "Font source", fontWeight: "Text weight", textSize: "Text size", lineGap: "Line spacing", corners: "Corners", round: "Roundness", chatWidth: "Chat width", avatar: "Picture shape", avatarFrame: "Picture frame", cursorFill: "Pointer color", cursorEdge: "Pointer outline", cursorSize: "Pointer size", follow: "Pointer follower", length: "Trail length", speed: "Trail speed", alpha: "Trail strength", color: "Trail color", caret: "Text cursor", blink: "Blinking", glide: "Text cursor glide", corner: "Corner ornament", cornerSize: "Ornament size", cornerAlpha: "Ornament strength", kind: "Garland", cursor: "Pointer", click: "Click effect", codeFont: "Code font", letterGap: "Letter spacing", iconPack: "Icon pack", shape: "Trail", amount: "Trail amount", size: "Trail size", effect: "Typing effect", duration: "Typing effect length"
};
/** What would be different after putting on `next` */
export function differences(next: Values, now = lookNow()) {
    const show = (key: string, v: any) => key === "theme" ? byId(v).name : v === "" || v === undefined ? "theme's own" : v === true ? "on" : v === false ? "off" : `${v}`;
    return Object.entries(next).flatMap(([plugin, values]) => Object.entries(values).filter(([k, v]) => LABELS[k] && now[plugin]?.[k] !== v).map(([k, v]) => [LABELS[k], show(k, now[plugin]?.[k]), show(k, v)] as const));
}
