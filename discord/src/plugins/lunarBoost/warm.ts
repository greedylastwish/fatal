/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import * as DataStore from "@api/DataStore";
import { moduleListeners, wreq } from "@webpack";
import { getBuildNumber } from "@webpack/patcher";

/*
 * Discord only loads a window, menu or page when you first open it, and running all of that at once freezes it for a
 * moment. This remembers what the things you open take, and next time gets them ready bit by bit while you aren't doing
 * anything.
 */

const KEY = "FatalWarm", MOST = 4000;
interface Known { build: number; chunks: PropertyKey[]; modules: PropertyKey[]; }

let until = 0;
let stopped = false, hooked = false, warming = false;
let known: Known = { build: -1, chunks: [], modules: [] };
const chunks = new Set<PropertyKey>(), modules = new Set<PropertyKey>();
let timer: ReturnType<typeof setTimeout> | undefined;

function save() {
    timer ??= setTimeout(() => {
        timer = undefined;
        known = { build: getBuildNumber(), chunks: [...chunks], modules: [...modules] };
        DataStore.set(KEY, known).catch(() => { });
    }, 6000);
}

const listen = (_: any, id: PropertyKey) => {
    if (!id || warming || performance.now() > until || modules.size > MOST) return;
    modules.add(id);
    save();
};
async function hook() {
    if (hooked || !wreq?.e) return;
    hooked = true;
    const had = await DataStore.get<Known>(KEY).catch(() => undefined);
    if (had?.build === getBuildNumber()) {
        known = had;
        had.chunks.forEach(c => chunks.add(c));
        had.modules.forEach(m => modules.add(m));
    }
    moduleListeners.add(listen);
    const load = wreq.e;
    wreq.e = Object.assign(function (this: any, id: PropertyKey) {
        if (!warming && performance.now() < until) {
            chunks.add(id);
            save();
        }
        return load.apply(this, arguments as any);
    }, load) as any;
}

/** You pressed something. What loads in the next moments belongs to it */
export function pressedSomething() {
    until = performance.now() + 3000;
    void hook();
}

const idle = () => new Promise<IdleDeadline>(r => requestIdleCallback(r, { timeout: 5000 }));
export const stopWarming = () => {
    stopped = true;
    moduleListeners.delete(listen);
};
/** Gets them ready. `quiet` says whether you're leaving Discord alone right now */
export async function warmUp(quiet: () => boolean) {
    stopped = false;
    await hook();
    const rest = async () => {
        await idle();
        while (!quiet() && !stopped) {
            await new Promise(r => setTimeout(r, 700));
            await idle();
        }
    };
    let ran = 0;
    for (const id of known.chunks) {
        await rest();
        if (stopped) return ran;
        await wreq.e(id as any).catch(() => { });
    }
    for (const id of known.modules) {
        if (wreq.c[id as any] || !wreq.m[id as any]) continue;
        await rest();
        if (stopped) return ran;
        warming = true;
        try {
            wreq(id as any);
            ran++;
        } catch { /* It gets another chance when you open it yourself */ }
        warming = false;
    }
    return ran;
}
