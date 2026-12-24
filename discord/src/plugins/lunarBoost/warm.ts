/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import * as DataStore from "@api/DataStore";
import { moduleListeners, wreq } from "@webpack";
import { getBuildNumber } from "@webpack/patcher";

/*
 * Discord only loads its settings when you first open them, and running all of that at once freezes it for a moment.
 * This remembers which parts that takes, and next time gets them ready bit by bit while you aren't doing anything.
 */

const KEY = "FatalWarm";
interface Known { build: number; chunks: PropertyKey[]; modules: PropertyKey[]; }

let until = 0;
let chunks: PropertyKey[] = [], modules: PropertyKey[] = [];
let done = false, hooked = false;

const listen = (_: any, id: PropertyKey) => { if (performance.now() < until) modules.push(id); };
function hook() {
    if (hooked || !wreq?.e) return;
    hooked = true;
    moduleListeners.add(listen);
    const load = wreq.e;
    wreq.e = Object.assign(function (this: any, id: PropertyKey) {
        if (performance.now() < until) chunks.push(id);
        return load.apply(this, arguments as any);
    }, load) as any;
}

/** Settings are about to open: note what loads from now on */
export function settingsAsked() {
    hook();
    if (done || performance.now() < until) return;
    chunks = [];
    modules = [];
    until = performance.now() + 4000;
}
/** They're open. If something was loaded for it, that's kept for next time */
export function settingsShown() {
    if (done || !until) return;
    done = true;
    setTimeout(() => {
        until = 0;
        if (modules.length < 10) return;
        DataStore.set(KEY, { build: getBuildNumber(), chunks: [...new Set(chunks)], modules: [...new Set(modules)] } satisfies Known).catch(() => { });
    }, 2500);
}

const idle = () => new Promise<IdleDeadline>(r => requestIdleCallback(r, { timeout: 5000 }));
/** Gets them ready. `quiet` says whether you're leaving Discord alone right now */
export async function warmUp(quiet: () => boolean) {
    if (done) return 0;
    const known = await DataStore.get<Known>(KEY);
    if (!known || known.build !== getBuildNumber() || done) return 0;
    let ran = 0;
    for (const id of known.chunks) {
        await idle();
        await wreq.e(id as any).catch(() => { });
    }
    for (const id of known.modules) {
        if (done) break;
        if (wreq.c[id as any]) continue;
        let left = await idle();
        while (!quiet() && !done) {
            await new Promise(r => setTimeout(r, 1000));
            left = await idle();
        }
        try {
            if (left && wreq.m[id as any]) wreq(id as any);
            ran++;
        } catch { /* It gets another chance when you open settings yourself */ }
    }
    return ran;
}
