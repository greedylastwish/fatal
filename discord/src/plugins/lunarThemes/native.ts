/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DATA_DIR } from "@main/utils/constants";
import { IpcMainInvokeEvent, net, shell } from "electron";
import { mkdirSync } from "fs";
import { mkdir, readdir, readFile, rename, stat, writeFile } from "fs/promises";
import { basename, extname, join } from "path";

const LIMIT = 200e6;
const PINTEREST = /(^|\.)pinterest\.[a-z.]{2,6}$|^pin\.it$/;

function check(link: string) {
    const url = new URL(link);
    // Only ordinary websites, never something on this PC or the home network
    if (url.protocol !== "https:" || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) || /\.(local|internal|lan|home)$/i.test(url.hostname))
        throw new Error("That isn't a link to a website");
    return url;
}
const get = (url: string) => net.fetch(url, { credentials: "omit", headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" } });

async function media(url: string) {
    const res = await get(check(url).href);
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!res.ok || !/^(image\/(png|jpeg|gif|webp|avif)|video\/(mp4|webm))$/.test(type)) return null;
    if (Number(res.headers.get("content-length") ?? 0) > LIMIT) throw new Error("That file is over 200 MB");
    const data = new Uint8Array(await res.arrayBuffer());
    if (data.length > LIMIT) throw new Error("That file is over 200 MB");
    return { type, data, name: new URL(url).pathname.split("/").pop() || "picture" };
}

/** Finds the picture or video a pin is about */
async function fromPin(link: string) {
    const page = await get(link);
    check(page.url || link);
    const html: string = (await page.text() as string).replace(/\\u002F/gi, "/").replace(/\\\//g, "/");
    const found = [...new Set<string>(html.match(/https:\/\/v\d*\.pinimg\.com\/videos\/[^"'\s\\]+?\.mp4/g) ?? [])].filter(v => !/h265|av1/i.test(v));
    // Pinterest often keeps a bigger copy than the one on the page
    const path = html.match(/pinimg\.com\/videos\/[^"'\s\\]*?((?:[0-9a-f]{2}\/){3}[0-9a-f]{32})/)?.[1];
    const videos = path ? [`https://v1.pinimg.com/videos/mc/720p/${path}.mp4`, `https://v1.pinimg.com/videos/iht/720p/${path}.mp4`, ...found] : found;
    let picture = html.match(/<meta[^>]+og:image"[^>]+content="(https:\/\/i\.pinimg\.com\/[^"]+)"/)?.[1]
        ?? html.match(/<meta[^>]+content="(https:\/\/i\.pinimg\.com\/[^"]+)"[^>]+og:image"/)?.[1];
    if (!picture) {
        const info = await get(`https://www.pinterest.com/oembed.json?url=${encodeURIComponent(page.url || link)}`).then(r => r.json()).catch(() => null);
        if (/^https:\/\/i\.pinimg\.com\//.test(info?.thumbnail_url ?? "")) picture = info.thumbnail_url;
    }
    // The same picture is kept in several sizes. Start with the largest
    const sizes = picture ? [
        // Moving pins are listed as a still .jpg, with the real .gif next to it
        ...["gif", "png", "jpg"].map(e => picture.replace(/pinimg\.com\/[^/]+\//, "pinimg.com/originals/").replace(/\.\w+$/, `.${e}`)),
        ...["1200x", "736x"].map(s => picture.replace(/pinimg\.com\/[^/]+\//, `pinimg.com/${s}/`))
    ] : [];
    for (const url of [...videos, ...sizes, picture]) {
        const file = url && await media(url).catch(() => null);
        if (file) return file;
    }
    return null;
}

/** Gets a picture or video from a link you pasted. With a name, it also keeps a copy the launcher can show */
export async function fetchPicture(_: IpcMainInvokeEvent, link: string, name?: string) {
    try {
        const url = check(link.trim());
        const file = PINTEREST.test(url.hostname) ? await fromPin(url.href) : await media(url.href);
        if (file && name && /^[\w-]{1,60}$/.test(name)) {
            const ext = Object.keys(TYPES).find(e => TYPES[e] === file.type);
            const folder = join(FOLDER, "downloads");
            if (ext) await mkdir(folder, { recursive: true }).then(() => writeFile(join(folder, name + ext), file.data)).catch(() => { });
        }
        return file ?? { error: "There's no picture or video at that link. Try right-clicking the picture and choosing Copy image address" };
    } catch (e: any) {
        return { error: e?.message?.startsWith("That") ? e.message : "Couldn't open that link" };
    }
}

const FOLDER = join(DATA_DIR, "backgrounds");
const TYPES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm" };

/** Pictures in the backgrounds folder, and links from its links.txt with one "name link" on each line */
export async function listBackgrounds(_: IpcMainInvokeEvent): Promise<{ name: string; source: string; }[]> {
    const names = await readdir(FOLDER).catch(() => [] as string[]);
    const links = await readFile(join(FOLDER, "links.txt"), "utf-8").catch(() => "");
    return [
        // With two files of the same name, the sharpened jpg or mp4 wins over the older png or gif
        ...new Map<string, string>(names.filter(n => TYPES[extname(n).toLowerCase()])
            .sort((a, b) => Number(/\.(png|gif)$/i.test(b)) - Number(/\.(png|gif)$/i.test(a)))
            .map((n): [string, string] => [n.slice(0, -extname(n).length), n]))
    ].map(([name, source]) => ({ name, source })).concat([
        ...links.split(/\r?\n/).map(l => l.match(/^(\S+)\s+(https:\/\/\S+)/)).filter(m => m !== null).map(m => ({ name: m[1], source: m[2] }))
    ]);
}

export async function readBackground(_: IpcMainInvokeEvent, name: string) {
    const type = TYPES[extname(name).toLowerCase()];
    // Only files sitting directly in that folder
    if (!type || basename(name) !== name) return null;
    const path = join(FOLDER, name);
    if ((await stat(path)).size > LIMIT) return null;
    return { type, name, data: new Uint8Array(await readFile(path)) };
}

declare const __dirname: string;
/** The opening, which comes with Fatal and sits next to its code */
export async function readOpening() {
    return readFile(join(__dirname, "opening.mp4")).catch(() => null);
}

/** Small previews of every theme's background, all in one file next to Fatal's code */
export async function readThumbs() {
    return readFile(join(__dirname, "thumbs.bin")).catch(() => null);
}

/** Puts backgrounds nobody uses any more in a folder called removed. Nothing is deleted, so you can always take one back */
export async function putAway(_: IpcMainInvokeEvent, names: string[]) {
    const wanted = new Set(names.filter(n => /^[a-z]{3,30}$/.test(n)));
    let moved = 0;
    for (const sub of ["", "downloads"]) {
        const away = join(FOLDER, "removed", sub);
        for (const file of await readdir(join(FOLDER, sub)).catch(() => [] as string[])) {
            const ext = extname(file);
            if (!TYPES[ext.toLowerCase()] || !wanted.has(file.slice(0, -ext.length))) continue;
            await mkdir(away, { recursive: true });
            await rename(join(FOLDER, sub, file), join(away, file)).then(() => moved++).catch(() => { });
        }
    }
    return moved;
}

export function openBackgrounds(_: IpcMainInvokeEvent) {
    mkdirSync(FOLDER, { recursive: true });
    shell.openPath(FOLDER);
}
