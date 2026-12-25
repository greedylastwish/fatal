/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import * as DataStore from "@api/DataStore";
import { Range } from "@components/lunar/colors";
import { hasFlag, setVar } from "@utils/lunarRoot";
import { PluginNative } from "@utils/types";
import { chooseFile } from "@utils/web";
import { showToast, useEffect, useReducer, useState } from "@webpack/common";

import { enhance, type Playing } from "./enhance";
import { BLURRY, byId, linkOf, smallOf, OWN, type Theme } from "./themes";

const Native = VencordNative.pluginHelpers.LunarThemes as PluginNative<typeof import("./native")>;

export const BACKDROPS: Record<string, string> = {
    own: "The theme's picture",
    aurora: "Soft glow",
    stars: "Starfield",
    blobs: "Lava lamp",
    waves: "Waves",
    snow: "Snowfall",
    rain: "Rain",
    petals: "Petals",
    bubbles: "Bubbles",
    embers: "Embers",
    grid: "Neon grid",
    speed: "Speed lines",
    moving: "Drawn scene, moving",
    still: "Drawn scene, still"
};

export interface WallSettings { backdrop: string; wall: string; walls: Record<string, string>; fit: string; dim: number; blur: number; enhance?: boolean; }

// ---------- Your own pictures and videos, kept in Discord's local storage on this PC ----------
/** Your own are kept whole. The ones from the backgrounds folder only say where they are, and open when a theme uses them */
interface Saved { id: string; name: string; type: string; file?: Blob; source?: string; link?: string; }

const LIMIT = 200;
const files = DataStore.createStore("LunarWalls", "files");
const urls = new Map<string, string>();
const listeners = new Set<() => void>();
let saved: Saved[] | undefined;

const IMPORTED = "LunarWallsImported";
let importing = false;
let redraw: (() => void) | undefined;

const KINDS: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", mp4: "video/mp4", webm: "video/webm" };

/** Lists the backgrounds folder. Only pictures from links are copied into Discord's storage, once each, so you can remove those for good */
async function importFolder() {
    if (importing) return;
    importing = true;
    try {
        // Themes that are gone leave the folder too, unless a theme you made uses their picture
        const old = BLURRY.filter(n => !OWN.some(t => t.picture === n));
        await Native.putAway(old).catch(() => 0);
        const all = (await Native.listBackgrounds().catch(() => null) ?? []).filter(b => !old.includes(b.name));
        const inFolder = all.filter(b => !b.source.startsWith("https:"));
        const names = new Set(inFolder.map(b => `file:${b.name}`));
        // Earlier versions kept a second copy of the whole folder in Discord
        for (const s of saved!) if (names.has(s.id) && s.file || old.some(n => s.id === `file:${n}`)) await DataStore.del(s.id, files);
        saved = [
            ...saved!.filter(s => !names.has(s.id) && !old.some(n => s.id === `file:${n}`)),
            ...inFolder.map(({ name, source }) => ({ id: `file:${name}`, name, source, type: KINDS[source.split(".").pop()!.toLowerCase()] ?? "image/jpeg" }))
        ];
        listeners.forEach(l => l());
        redraw?.();
        const done = await DataStore.get<string[]>(IMPORTED) ?? [];
        for (const { name, source } of all) {
            if (!source.startsWith("https:") || names.has(`file:${name}`) || done.includes(source)) continue;
            const got = await Native.fetchPicture(source, name).catch(() => null);
            // A link that didn't work gets another try next time
            if (!got || "error" in got) continue;
            const entry = { id: `file:${name}`, name, type: got.type, file: new Blob([got.data as BlobPart], { type: got.type }) };
            await DataStore.set(entry.id, entry, files);
            await DataStore.set(IMPORTED, [...done, source]);
            done.push(source);
            saved = [...saved!.filter(s => s.id !== entry.id), entry];
            listeners.forEach(l => l());
            redraw?.();
        }
    } finally {
        importing = false;
    }
}

let loading: Promise<void> | undefined;
async function load() {
    if (!saved) {
        saved = (await DataStore.values<Saved>(files)).map(s => ({ ...s, type: s.type ?? s.file?.type ?? "" })).sort((a, b) => a.id.localeCompare(b.id));
        loading = importFolder().catch(() => { });
    }
    // The folder is only a list of names, so this is quick
    await Promise.race([loading, new Promise(r => setTimeout(r, 1500))]);
    listeners.forEach(l => l());
    return saved;
}

/** Opens one. Only the last from the folder stays open, so a big collection costs nothing until it's used */
let opened: { id: string; file: Blob; url: string; } | undefined;
async function open(s: Saved) {
    if (s.file) {
        let url = urls.get(s.id);
        if (!url) urls.set(s.id, url = URL.createObjectURL(s.file));
        return { file: s.file, url };
    }
    if (opened?.id === s.id) return opened;
    const got = await (s.link ? Native.themePicture(s.name, s.link) : Native.readBackground(s.source!)).catch(() => null);
    if (!got) return;
    s.type = got.type;
    const file = new Blob([got.data as BlobPart], { type: s.type }), before = opened;
    opened = { id: s.id, file, url: URL.createObjectURL(file) };
    if (before) setTimeout(() => URL.revokeObjectURL(before.url), 4000);
    return opened;
}
const isVideo = ({ type }: Saved) => type.startsWith("video/");

/** The picture this theme uses: its own, or the one set for every theme */
export const pictureOf = (theme: string, store: WallSettings) => {
    // Pictures that came with a theme belong to that theme only
    const own = (id?: string) => id && !id.startsWith("file:") ? saved?.find(s => s.id === id) : undefined;
    const { picture } = byId(theme);
    return own(store.walls?.[theme]) ?? (picture ? saved?.find(s => s.id === `file:${picture}`) ?? online(picture) : undefined) ?? own(store.wall);
};
/** Backgrounds that are fetched when they're first used */
const known = new Map<string, Saved>();
function online(name: string) {
    const link = linkOf(name);
    if (!link) return;
    let s = known.get(name);
    if (!s) known.set(name, s = { id: `file:${name}`, name, type: "image/jpeg", link });
    return s;
}
/** Small copies for the previews. The ones for Fatal's own themes come ready-made in one file, and are read a screenful at a time */
const thumbs = new Map<string, string | null>();
const packed = new Set<string>();
const wanted = new Set<string>();
const MOST = 160;
let ready: Promise<void> | undefined;
let asking: ReturnType<typeof setTimeout> | undefined;
const readyThumbs = () => ready ??= Native.listThumbs().then(names => {
    for (const name of names) {
        packed.add(`file:${name}`);
        if (thumbs.get(`file:${name}`) === null) thumbs.delete(`file:${name}`);
    }
    listeners.forEach(l => l());
}).catch(() => { });
async function readWanted() {
    asking = undefined;
    const ids = [...wanted].slice(0, 24);
    const got = await Native.readThumbs(ids.map(id => id.slice(5))).catch(() => []);
    ids.forEach((id, i) => {
        wanted.delete(id);
        const data = got[i];
        if (data) thumbs.set(id, URL.createObjectURL(new Blob([data as BlobPart], { type: "image/webp" })));
        else packed.delete(id);
    });
    for (const [old, link] of thumbs) {
        if (thumbs.size <= MOST) break;
        if (!packed.has(old) && !old.startsWith("file:zc") && !old.startsWith("file:wh") || ids.includes(old)) continue;
        thumbs.delete(old);
        if (link) setTimeout(() => URL.revokeObjectURL(link), 8000);
    }
    listeners.forEach(l => l());
    if (wanted.size) asking ??= setTimeout(readWanted);
}
/** Previews that are still on the site they came from. They're kept on this PC after the first look */
const far = new Set<string>();
let fetching = 0;
async function fetchFar() {
    while (fetching < 4 && far.size) {
        // The last one asked for is the one being looked at
        const id = [...far].at(-1)!, name = id.slice(5), from = smallOf(name);
        far.delete(id);
        if (!from) continue;
        fetching++;
        void Native.smallPicture(name, from).catch(() => null).then(data => {
            fetching--;
            if (data) thumbs.set(id, URL.createObjectURL(new Blob([data as BlobPart], { type: "image/jpeg" })));
            else setTimeout(() => thumbs.get(id) === null && thumbs.delete(id), 30_000);
            listeners.forEach(l => l());
            fetchFar();
        });
    }
}
/** The address of a preview. The oldest are closed again once there are many */
function thumb(id: string) {
    const got = thumbs.get(id);
    if (got) {
        thumbs.delete(id);
        thumbs.set(id, got);
        return got;
    }
    if (!packed.has(id)) return got;
    wanted.add(id);
    asking ??= setTimeout(readWanted, 16);
    return null;
}
const waiting: Saved[] = [];
let making = false;
async function makeThumbs() {
    if (making) return;
    making = true;
    await readyThumbs();
    for (let s: Saved | undefined; s = waiting.shift();) {
        let source: ImageBitmap | HTMLVideoElement | undefined, link = "";
        if (thumbs.get(s.id) || packed.has(s.id)) continue;
        if (s.link) {
            // Scrolled past before its turn came
            if (far.size > 40) {
                const old = far.values().next().value!;
                far.delete(old);
                thumbs.delete(old);
            }
            far.add(s.id);
            fetchFar();
            continue;
        }
        try {
            const got = s.file ? { data: s.file } : await Native.readBackground(s.source!);
            if (!got) continue;
            const file = new Blob([got.data as BlobPart], { type: s.type });
            if (isVideo(s)) {
                const video = document.createElement("video");
                Object.assign(video, { muted: true, preload: "auto", src: link = URL.createObjectURL(file) });
                await new Promise((done, fail) => {
                    video.onloadeddata = done;
                    video.onerror = fail;
                });
                source = video;
            } else source = await createImageBitmap(file, { resizeWidth: 420, resizeQuality: "medium" });
            const canvas = document.createElement("canvas");
            const [w, h] = source instanceof HTMLVideoElement ? [source.videoWidth, source.videoHeight] : [source.width, source.height];
            [canvas.width, canvas.height] = [420, Math.round(420 * h / w)];
            canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
            const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, "image/webp", 0.8));
            if (blob) thumbs.set(s.id, URL.createObjectURL(blob));
        } catch { /* No preview for this one */ }
        if (source instanceof HTMLVideoElement) source.removeAttribute("src");
        else source?.close();
        if (link) URL.revokeObjectURL(link);
        if (!(waiting.length % 6)) listeners.forEach(l => l());
    }
    making = false;
}
export const pictureUrl = (theme: string, store: WallSettings) => {
    const picture = pictureOf(theme, store);
    if (!picture) return;
    const url = thumb(picture.id);
    if (url === undefined) {
        thumbs.set(picture.id, null);
        waiting.push(picture);
        makeThumbs();
    }
    return url ?? undefined;
};

function assign(id: string, theme: string, store: WallSettings) {
    store.walls = { ...store.walls, [theme]: id };
    store.backdrop = "own";
    listeners.forEach(l => l());
}

const fail = (text: string) => void showToast({ text, variant: "critical" });

async function add(file: Blob | null, name: string, theme: string, store: WallSettings) {
    if (!file) return;
    if (!/^(image|video)\//.test(file.type)) return fail("Pick a picture, a GIF or an MP4 or WebM video");
    if (file.size > LIMIT * 1e6) return fail(`That file is over ${LIMIT} MB. Try a smaller one`);

    const entry = { id: `${Date.now()}`, name, type: file.type, file };
    await load();
    await DataStore.set(entry.id, entry, files);
    saved!.push(entry);
    assign(entry.id, theme, store);
}
const pick = async (theme: string, store: WallSettings) => {
    const file = await chooseFile("image/*,video/mp4,video/webm");
    return add(file, file?.name ?? "", theme, store);
};
async function fromLink(link: string, theme: string, store: WallSettings) {
    const got = await Native.fetchPicture(link);
    if ("error" in got) return fail(got.error);
    await add(new Blob([got.data as BlobPart], { type: got.type }), got.name, theme, store);
}

async function remove(id: string, store: WallSettings) {
    await DataStore.del(id, files);
    saved = saved?.filter(s => s.id !== id);
    store.walls = Object.fromEntries(Object.entries(store.walls ?? {}).filter(([, v]) => v !== id));
    if (store.wall === id) store.wall = "";
    if (!saved?.length && store.backdrop === "own") store.backdrop = "aurora";
    listeners.forEach(l => l());
    const url = urls.get(id);
    if (url) URL.revokeObjectURL(url);
    urls.delete(id);
}

/** Loads the saved pictures and redraws when they change */
export function usePictures() {
    const [turns, refresh] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        // Previews get ready one by one, so a few are shown together
        let timer: ReturnType<typeof setTimeout> | undefined;
        const soon = () => { timer ??= setTimeout(() => { timer = undefined; refresh(); }, 200); };
        listeners.add(soon);
        readyThumbs();
        load();
        return () => {
            clearTimeout(timer);
            listeners.delete(soon);
        };
    }, []);
    return turns;
}

// ---------- Drawing ----------
let wall: HTMLElement | undefined;
let playing: Playing | undefined;
let turn = 0;

const tile = (size: number, body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${body}</svg>`)}")`;
function scatter(size: number, count: number, seed: number, draw: (x: number, y: number, r: number) => string) {
    let n = seed;
    const next = () => (n = n * 16807 % 2147483647) / 2147483647;
    // Kept away from the edges, so the pieces join without cutting anything in half
    return tile(size, Array.from({ length: count }, () => draw(Math.round(24 + next() * (size - 48)), Math.round(24 + next() * (size - 48)), next())).join(""));
}
/** A repeating sheet that slides by exactly one repeat, which only takes the graphics card */
const sheet = (image: string, size: number, x: number, y: number, seconds: number, extra = "") =>
    `<div style='inset:-${size}px;background-image:${image};--x:${x * size}px;--y:${y * size}px;animation:lunar-wall-slide ${seconds}s linear infinite;${extra}'></div>`;
const blob = (color: string, x: number, y: number, size: number, seconds: number, dx: number, dy: number, squash = 1) =>
    `<div style='left:${x}%;top:${y}%;width:${size}vmax;height:${size * squash}vmax;background:radial-gradient(closest-side, ${color}, transparent);--x:${dx}vw;--y:${dy}vh;animation:lunar-wall-slide ${seconds}s ease-in-out infinite alternate'></div>`;

const MOTION: Record<string, (a: string, b: string, c: string, light: boolean) => string> = {
    aurora: (a, b, c) => blob(`${a}99`, -20, -30, 80, 19, 40, 12, 0.5) + blob(`${b}99`, 30, -10, 90, 26, -36, 16, 0.42) + blob(`${c}77`, 10, 20, 70, 23, 34, -14, 0.36),
    blobs: (a, b, c) => blob(a, -10, 50, 46, 17, 44, -58) + blob(b, 60, -20, 50, 23, -44, 52) + blob(c, 30, 60, 34, 14, 22, -66) + blob(a, 70, 60, 30, 20, -52, -36) + blob(b, 5, 0, 28, 16, 26, 50),
    stars: (a, b, c, light) => [[600, 70, 140, 0.9], [700, 34, 80, 1.5], [800, 16, 46, 2.4]].map(([size, n, s, r], i) => sheet(scatter(size, n, 5 + i, (x, y, k) => `<circle cx="${x}" cy="${y}" r="${(r * (0.6 + k)).toFixed(1)}" fill="${light ? a : k > 0.7 ? c : "#fff"}"/>`), size, -1, 0.0, s)).join(""),
    snow: (a, _b, _c, light) => [[520, 40, 34, 1.7], [640, 26, 22, 2.8], [760, 14, 14, 4.4]].map(([size, n, s, r], i) => sheet(scatter(size, n, 9 + i, (x, y, k) => `<circle cx="${x}" cy="${y}" r="${(r * (0.6 + k * 0.7)).toFixed(1)}" fill="${light ? a : "#fff"}" opacity="${(0.45 + k * 0.5).toFixed(2)}"/>`), size, i % 2 ? -0.0 : 0, 1, s)).join(""),
    rain: (a, _b, c) => [[480, 46, 1.5, a], [620, 30, 1, c]].map(([size, n, s, color], i) => sheet(scatter(size as number, n as number, 4 + i, (x, y, k) => `<path d="M${x} ${y - 14}v${Math.round(14 + k * 16)}" stroke="${color}" stroke-width="${1 + i * 0.6}" stroke-linecap="round" opacity="${(0.25 + k * 0.4).toFixed(2)}"/>`), size as number, 0, 1, s as number, "rotate:7deg;")).join(""),
    petals: (a, b, c) => [[560, 18, 22, 1], [720, 12, 14, 1.6]].map(([size, n, s, k], i) => sheet(scatter(size, n, 6 + i, (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${(9 * k).toFixed(1)}" ry="${(5 * k).toFixed(1)}" transform="rotate(${Math.round(r * 180)} ${x} ${y})" fill="${r > 0.6 ? b : r > 0.2 ? a : c}" opacity="0.8"/>`), size, 1, 1, s)).join(""),
    bubbles: (a, b, c) => [[600, 14, 34, 1], [780, 9, 22, 1.9]].map(([size, n, s, k], i) => sheet(scatter(size, n, 8 + i, (x, y, r) => `<circle cx="${x}" cy="${y}" r="${(5 + r * 9 * k).toFixed(1)}" fill="${a}" fill-opacity="0.12" stroke="${r > 0.5 ? b : c}" stroke-width="1.6" opacity="0.8"/><circle cx="${x - 3}" cy="${y - 4}" r="${1.6 * k}" fill="#fff" opacity="0.8"/>`), size, 0, -1, s)).join(""),
    embers: (a, b, c) => blob(`${a}66`, -10, 60, 120, 9, 6, -5, 0.5) + [[520, 26, 15, 1.5], [680, 14, 9, 2.6]].map(([size, n, s, k], i) => sheet(scatter(size, n, 3 + i, (x, y, r) => `<circle cx="${x}" cy="${y}" r="${(k * (0.6 + r)).toFixed(1)}" fill="${r > 0.6 ? c : r > 0.3 ? a : b}"/>`), size, i ? 0 : 0, -1, s)).join(""),
    waves: (a, b, c) => [[c, 34, 30, 0.35, 1], [a, 22, 20, 0.4, -1], [b, 10, 13, 0.55, 1]].map(([color, y, s, o, way]) => {
        const wave = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><path d="M0 60Q225-40 450 60T900 60V600H0Z" fill="${color}"/></svg>`)}")`;
        return `<div style='left:-900px;right:-900px;bottom:-${60 - (y as number)}vh;height:600px;opacity:${o};background:${wave} 0 0 / 900px 600px repeat-x;--x:${900 * (way as number)}px;--y:0px;animation:lunar-wall-slide ${s}s linear infinite'></div>`;
    }).join(""),
    grid: (a, b, c) => `<div style='left:50%;top:14%;width:34vmin;height:34vmin;margin-left:-17vmin;border-radius:50%;background:repeating-linear-gradient(0deg, transparent 0 2%, transparent 2% 0%), linear-gradient(${a}, ${c});box-shadow:0 0 90px ${c}'></div><div style='left:-50%;right:-50%;top:52%;height:80%;overflow:hidden;perspective:260px;perspective-origin:50% 0;border-top:3px solid ${b}'><div style='position:absolute;inset:-80px 0 -100%;transform-origin:50% 0;background:linear-gradient(${b}, transparent 3px) 0 0 / 80px 80px, linear-gradient(90deg, ${b}, transparent 3px) 0 0 / 80px 80px;animation:lunar-wall-grid 1.6s linear infinite'></div></div>`,
    speed: (a, b, c) => [[620, 20, 1.6, 90], [820, 12, 0.9, 190]].map(([size, n, s, len], i) => sheet(scatter(size, n, 7 + i, (x, y, r) => `<path d="M${Math.max(2, x - len)} ${y}h${Math.round(len * (0.5 + r / 2))}" stroke="${r > 0.6 ? c : r > 0.3 ? b : a}" stroke-width="${1.5 + i * 1.5}" stroke-linecap="round" opacity="0.6"/>`), size, -1, 0, s)).join("")
};

// Without the graphics card, a moving background would keep the processor busy all by itself
const calm = () => hasFlag("soft") || matchMedia("(prefers-reduced-motion: reduce)").matches;
window.addEventListener("lunar-soft", () => redraw?.());
const pause = () => {
    wall?.classList.add("lunar-wall-paused");
    wall?.querySelector("video")?.pause();
    playing?.pause();
    document.body.classList.add("lunar-frames-paused");
};
const resume = () => {
    wall?.classList.remove("lunar-wall-paused");
    document.body.classList.remove("lunar-frames-paused");
    playing?.resume();
    if (!calm()) wall?.querySelector("video")?.play().catch(() => { });
};

/** The pages in settings show a still of the video */
function poster(video: HTMLVideoElement) {
    video.addEventListener("loadeddata", () => {
        const canvas = document.createElement("canvas");
        [canvas.width, canvas.height] = [640, Math.round(640 * video.videoHeight / video.videoWidth)];
        canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
            if (!blob || !video.isConnected && !playing) return;
            if (still) URL.revokeObjectURL(still);
            setVar("--lunar-wall-url", `url("${still = URL.createObjectURL(blob)}")`);
        }, "image/jpeg", 0.8);
    }, { once: true });
}
let still = "";

/** Dimming and blurring only touch what's there. Loading the picture again for every step made those sliders stutter */
export function tuneWall({ dim, blur }: WallSettings) {
    if (!wall) return;
    wall.style.setProperty("--dim", `${dim / 100}`);
    const art = wall.querySelector<HTMLElement>(".lunar-wall-own");
    if (!art) return;
    Object.assign(art.style, blur
        ? { filter: `blur(${blur}px)`, inset: `-${blur * 2}px`, width: `calc(100% + ${blur * 4}px)`, height: `calc(100% + ${blur * 4}px)` }
        : { filter: "", inset: "", width: "", height: "" });
}

/** A blurred preview while the real picture downloads */
async function standIn(s: Saved, id: number) {
    const [data] = await Native.readThumbs([s.name]).catch(() => []);
    if (!data || id !== turn || !wall) return;
    const art = document.createElement("img"), url = URL.createObjectURL(new Blob([data as BlobPart], { type: "image/webp" }));
    art.src = url;
    art.className = "lunar-wall-own";
    Object.assign(art.style, { objectFit: "cover", filter: "blur(14px)", transform: "scale(1.06)" });
    wall.replaceChildren(art);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** Draws the background behind everything. Call with no theme to take it away */
export async function drawWall(theme: Theme | undefined, store: WallSettings) {
    const id = ++turn;
    redraw = theme && (() => drawWall(theme, store));
    if (!theme) {
        playing?.stop();
        playing = undefined;
        wall?.remove();
        wall = undefined;
        setVar("--lunar-wall-url", null);
        window.removeEventListener("blur", pause);
        window.removeEventListener("focus", resume);
        return;
    }
    if (store.backdrop === "own") await load().catch(() => []);
    if (id !== turn || !document.body) return;
    playing?.stop();
    playing = undefined;

    if (!wall) {
        wall = document.createElement("div");
        wall.className = "lunar-wall";
        // Nothing moves while you're in another window
        window.addEventListener("blur", pause);
        window.addEventListener("focus", resume);
    }
    if (!wall.isConnected) document.body.append(wall);
    wall.style.setProperty("--dim", `${store.dim / 100}`);

    const chosen = store.backdrop === "own" ? pictureOf(theme.id, store) : undefined;
    if (chosen?.link && opened?.id !== chosen.id) await standIn(chosen, id);
    const file = chosen && await open(chosen);
    if (id !== turn || !wall) return;
    // It couldn't be fetched just now. The preview stays up, and the next time you use the theme it tries again
    if (chosen?.link && !file && wall.querySelector(".lunar-wall-own")) return;
    const own = file && chosen;
    setVar("--lunar-wall-url", own && !isVideo(own) ? `url("${file!.url}")` : null);
    const [a, b, c] = theme.accent;
    wall.replaceChildren();
    if (own) {
        const art = document.createElement(isVideo(own) ? "video" : "img") as HTMLVideoElement & HTMLImageElement;
        if (isVideo(own)) Object.assign(art, { muted: true, loop: true, autoplay: !calm(), playsInline: true });
        art.src = file!.url;
        art.className = "lunar-wall-own";
        art.style.objectFit = store.fit === "fit" ? "contain" : "cover";
        wall.append(art);
        tuneWall(store);
        if (isVideo(own)) poster(art);
        if (store.enhance !== false && !hasFlag("soft"))
            enhance(file!.file, file!.url, !calm()).then(sharp => {
                if (!sharp) return;
                if (id !== turn || !art.isConnected) return sharp.stop();
                playing = sharp;
                sharp.canvas.className = art.className;
                sharp.canvas.style.cssText = art.style.cssText;
                if (isVideo(own)) art.pause();
                art.replaceWith(sharp.canvas);
                // The first copy of the video is let go of, or it keeps its own set of frames in memory
                if (isVideo(own)) setTimeout(() => {
                    art.removeAttribute("src");
                    art.load();
                }, 1500);
                if (document.hasFocus()) sharp.resume();
            });
    } else if (store.backdrop === "moving" || store.backdrop === "still" || theme.drawn && ["own", "aurora"].includes(store.backdrop)) {
        const art = document.createElement("div");
        art.className = `lunar-wall-art${store.backdrop === "moving" ? " lunar-wall-moving" : ""}`;
        wall.append(art);
    } else {
        // A theme you haven't given a picture yet gets the soft glow
        wall.innerHTML = (MOTION[store.backdrop] ?? MOTION.aurora)(a, b, c, !!theme.light);
    }
    const shade = document.createElement("div");
    shade.className = "lunar-wall-shade";
    wall.append(shade);
    if (!document.hasFocus()) pause();

}

/** The Background section on the Themes page */
export function WallPicker({ store, theme }: { store: WallSettings; theme: Theme; }) {
    usePictures();
    const [link, setLink] = useState("");
    const [busy, setBusy] = useState(false);
    const current = store.backdrop === "own" ? pictureOf(theme.id, store) : undefined;

    const mine = current && !current.id.startsWith("file:") ? current : undefined;

    const useLink = async (text: string) => {
        if (!text.trim() || busy) return;
        setBusy(true);
        await fromLink(text, theme.id, store).catch(() => fail("Couldn't open that link"));
        setBusy(false);
        setLink("");
    };
    const slider = (key: "dim" | "blur", title: string, max: number, unit: string) => (
        <Range title={title} value={store[key]} min={0} max={max} show={v => `${v}${unit}`} set={v => { store[key] = v; }} />
    );
    const search = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(`${theme.name.replace(" — ", " ")} desktop wallpaper 4k`)}`;

    return (
        <div
            className="lunar-group"
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file) add(file, file.name, theme.id, store);
                else useLink(e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain"));
            }}
        >
            <h3>Background for {theme.name}</h3>
            <div>Paste a Pinterest link or any picture's address, or drop a picture, GIF or video here. Each theme remembers its own.</div>
            <div className="lunar-wall-link">
                <input
                    className="lunar-input"
                    aria-label="Link to a picture"
                    placeholder="https://www.pinterest.com/pin/…"
                    value={link}
                    disabled={busy}
                    onChange={e => setLink(e.currentTarget.value)}
                    onKeyDown={e => { if (e.key === "Enter") useLink(link); }}
                    onPaste={e => {
                        const file = e.clipboardData.files[0];
                        if (!file) return;
                        e.preventDefault();
                        add(file, file.name, theme.id, store);
                    }}
                />
                <button className="lunar-button lunar-button-main" disabled={!link.trim() || busy} onClick={() => useLink(link)}>{busy ? "Getting it…" : "Use it"}</button>
                <button className="lunar-button" onClick={() => VencordNative.native.openExternal(search)}>Find some on Pinterest</button>
            </div>
            <div className="lunar-chips" style={{ margin: 0 }}>
                <button className="lunar-chip" onClick={() => pick(theme.id, store)}>＋ Picture, GIF or video from my PC</button>
                {mine && <button className="lunar-chip" onClick={() => remove(mine.id, store)}>{theme.picture ? "Go back to the theme's own picture" : "Remove my picture"}</button>}
                {mine && <button className="lunar-chip" aria-pressed={store.wall === mine.id} onClick={() => { store.wall = store.wall === mine.id ? "" : mine.id; }}>Use for every theme without its own</button>}
                {current && [["Fill the window", "fill"], ["Show all of it", "fit"]].map(([name, fit]) => <button key={fit} className="lunar-chip" aria-pressed={store.fit === fit} onClick={() => { store.fit = fit; }}>{name}</button>)}
            </div>
            <h3>Or something animated</h3>
            <div className="lunar-chips" style={{ margin: 0 }}>
                {Object.entries(BACKDROPS).map(([id, name]) => (
                    <button key={id} className="lunar-chip" aria-pressed={store.backdrop === id} onClick={() => { store.backdrop = id; }}>{name}</button>
                ))}
            </div>
            {slider("dim", "Dim the background", 90, "%")}
            {current && slider("blur", "Blur my picture", 30, " px")}
        </div>
    );
}
