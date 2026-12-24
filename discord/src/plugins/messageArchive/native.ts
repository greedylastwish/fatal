/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DATA_DIR } from "@main/utils/constants";
import { IpcMainInvokeEvent, net, shell } from "electron";
import { appendFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from "fs/promises";
import { basename, extname, join } from "path";

export interface ArchiveEntry {
    id: string;
    kind: "deleted" | "edited";
    time: number;
    channelId: string;
    guildId?: string;
    where: string;
    author: string;
    authorId: string;
    avatar?: string;
    text: string;
    before?: string;
    files?: string[];
    /** What Discord needs to draw the message again: its type, attachments, embeds and what it replied to */
    raw?: Record<string, any>;
    /** You cleared it from the chat. It stays in the archive */
    hidden?: boolean;
}

const DIR = join(DATA_DIR, "archive");
const IMAGES = join(DIR, "images");
const FILE = join(DIR, "messages.jsonl");
const HOSTS = new Set(["cdn.discordapp.com", "media.discordapp.net"]);
const EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp"]);

let entries: ArchiveEntry[] | undefined;
let loading: Promise<ArchiveEntry[]> | undefined;
let queue: Promise<unknown> = Promise.resolve();

/** Runs file changes one after another */
function serial<T>(job: () => Promise<T>): Promise<T> {
    const result = queue.then(job, job);
    queue = result.catch(() => { });
    return result;
}

function load() {
    return loading ??= (async () => {
        await mkdir(IMAGES, { recursive: true });
        const text = await readFile(FILE, "utf-8").catch(() => "");
        return entries = text.split("\n").flatMap(line => {
            try {
                return line ? [JSON.parse(line)] : [];
            } catch {
                return [];
            }
        });
    })();
}

async function rewrite() {
    await writeFile(FILE + ".tmp", entries!.map(e => JSON.stringify(e) + "\n").join(""));
    await rename(FILE + ".tmp", FILE);
}

const imagesOf = (files: string[], id: string) => files.filter(f => f.startsWith(id + "-"));

/** Everything is kept for good. Only you can remove things, from the archive page */
export async function add(_: IpcMainInvokeEvent, entry: ArchiveEntry) {
    await load();
    return serial(async () => {
        entries!.push(entry);
        await appendFile(FILE, JSON.stringify(entry) + "\n");
    });
}

export async function search(_: IpcMainInvokeEvent, query: string, kind: string, limit: number) {
    await load();
    const q = query.trim().toLowerCase();
    const files = await readdir(IMAGES).catch(() => [] as string[]);
    const found = entries!.filter(e =>
        (!kind || e.kind === kind) &&
        (!q || [e.text, e.before, e.author, e.where].some(s => s?.toLowerCase().includes(q)))
    );
    return {
        total: found.length,
        entries: found.slice(-limit).reverse().map(e => ({ ...e, images: e.kind === "deleted" ? imagesOf(files, e.id) : [] }))
    };
}

/** Every deleted message that should show in its chat, with the pictures saved for it */
export async function deleted() {
    await load();
    const images = new Map<string, string[]>();
    for (const f of await readdir(IMAGES).catch(() => [] as string[])) {
        const id = f.split("-")[0];
        images.set(id, [...images.get(id) ?? [], f]);
    }
    return entries!.filter(e => e.kind === "deleted" && !e.hidden).map(e => ({ ...e, images: images.get(e.id) ?? [] }));
}

export async function hide(_: IpcMainInvokeEvent, id: string) {
    await load();
    return serial(async () => {
        const found = entries!.filter(e => e.id === id && !e.hidden);
        if (!found.length) return;
        for (const e of found) e.hidden = true;
        await rewrite();
    });
}

export async function stats() {
    await load();
    const today = new Date().setHours(0, 0, 0, 0);
    return {
        deleted: entries!.filter(e => e.kind === "deleted").length,
        edited: entries!.filter(e => e.kind === "edited").length,
        today: entries!.filter(e => e.time >= today).length,
        images: (await readdir(IMAGES)).length
    };
}

export async function remove(_: IpcMainInvokeEvent, id: string | null, time?: number) {
    await load();
    return serial(async () => {
        if (id === null) {
            entries = [];
            await rm(IMAGES, { recursive: true, force: true });
            await mkdir(IMAGES, { recursive: true });
        } else {
            entries = entries!.filter(e => e.id !== id || e.time !== time);
            if (!entries.some(e => e.id === id))
                for (const f of imagesOf(await readdir(IMAGES), id)) await rm(join(IMAGES, f), { force: true });
        }
        await rewrite();
    });
}

export async function saveImage(_: IpcMainInvokeEvent, url: string, id: string, index: number, maxMb: number) {
    const { protocol, hostname, pathname } = new URL(url);
    const ext = extname(pathname).toLowerCase();
    if (protocol !== "https:" || !HOSTS.has(hostname) || !EXTENSIONS.has(ext) || !/^\d+$/.test(id)) return;

    await load();
    const path = join(IMAGES, `${id}-${Number(index)}${ext}`);
    if (await stat(path).catch(() => null)) return basename(path);

    // "force-cache" returns the copy Discord already loaded, if there is one
    const res = await net.fetch(url, { cache: "force-cache" });
    const max = maxMb * 1024 * 1024;
    if (!res.ok || Number(res.headers.get("content-length") ?? 0) > max) return void res.body?.cancel().catch(() => { });

    const data = Buffer.from(await res.arrayBuffer());
    if (data.length > max) return;
    await writeFile(path, data);
    return basename(path);
}

export async function readImage(_: IpcMainInvokeEvent, name: string) {
    const file = basename(name);
    if (!EXTENSIONS.has(extname(file).toLowerCase())) return null;
    return readFile(join(IMAGES, file)).catch(() => null);
}

/** Tidies up pictures that were saved early but never deleted by anyone. Pictures from deleted messages are never touched */
export async function prune(_: IpcMainInvokeEvent, totalMb: number) {
    await load();
    const archived = new Set(entries!.filter(e => e.kind === "deleted").map(e => e.id));
    const files = await Promise.all((await readdir(IMAGES)).map(async name => {
        const { size, mtimeMs } = await stat(join(IMAGES, name));
        return { name, size, mtimeMs, keep: archived.has(name.split("-")[0]) };
    }));
    let total = files.reduce((sum, f) => sum + (f.keep ? 0 : f.size), 0);
    files.sort((a, b) => Number(a.keep) - Number(b.keep) || a.mtimeMs - b.mtimeMs);
    for (const f of files) {
        if (f.keep || total <= totalMb * 1024 * 1024) break;
        await rm(join(IMAGES, f.name), { force: true });
        total -= f.size;
    }
}

export async function openFolder() {
    await load();
    await shell.openPath(DIR);
}
