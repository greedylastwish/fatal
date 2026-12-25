/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DATA_DIR } from "@main/utils/constants";
import { app, contentTracing, IpcMainInvokeEvent } from "electron";
import { writeFileSync } from "fs";
import { readFile, unlink } from "fs/promises";
import { join } from "path";

import { readMemory, readWork } from "./look";

/** Whether the graphics card does the drawing. Without it every animation lands on the processor */
export function graphics() {
    const { gpu_compositing, rasterization, video_decode } = app.getGPUFeatureStatus() as any;
    return { on: String(gpu_compositing).startsWith("enabled"), compositing: gpu_compositing, rasterization, video: video_decode };
}

/** How smooth it's running, with nothing about chats or people in it */
export function writeReport(_: IpcMainInvokeEvent, report: Record<string, unknown>) {
    writeFileSync(join(DATA_DIR, "speed-report.json"), JSON.stringify({ ...report, graphics: graphics() }, null, 2));
}

export function setThrottling(e: IpcMainInvokeEvent, allowed: boolean) {
    e.sender.setBackgroundThrottling(allowed === true);
}

const NAMES: Record<string, string> = { Browser: "Main process", Tab: "Discord's interface", GPU: "Graphics", Utility: "Helpers" };

export function getUsage() {
    const parts: Record<string, number> = {};
    let cpu = 0;
    for (const m of app.getAppMetrics()) {
        const name = NAMES[m.type] ?? "Other";
        parts[name] = (parts[name] ?? 0) + (m.memory.privateBytes ?? m.memory.workingSetSize) / 1024;
        cpu += m.cpu.percentCPUUsage;
    }
    return {
        mb: Math.round(Object.values(parts).reduce((a, b) => a + b, 0)),
        cpu: Math.round(cpu * 10) / 10,
        parts: Object.entries(parts).map(([name, mb]) => ({ name, mb: Math.round(mb) })).sort((a, b) => b.mb - a.mb)
    };
}

/**
 * What's drawn as a picture of its own on the graphics card, and roughly how big each one is. Only the names of styles are
 * kept, never any text, picture or address
 */
export async function layers({ sender }: IpcMainInvokeEvent) {
    const { debugger: dbg } = sender;
    if (dbg.isAttached()) return null;
    let list: any[] = [];
    const heard = (_: unknown, method: string, params: any) => { if (method === "LayerTree.layerTreeDidChange" && params?.layers) list = params.layers; };
    try {
        dbg.attach("1.3");
        dbg.on("message", heard);
        await dbg.sendCommand("DOM.enable");
        await dbg.sendCommand("LayerTree.enable");
        await new Promise(r => setTimeout(r, 1200));
        const out: Record<string, { count: number; mb: number; size: string; why: string; }> = {};
        for (const l of list.filter(l => l.drawsContent).slice(0, 260)) {
            let name = "page", why = "";
            try {
                const { node } = await dbg.sendCommand("DOM.describeNode", { backendNodeId: l.backendNodeId });
                const at = (node.attributes ?? []).indexOf("class");
                name = `${node.nodeName.toLowerCase()}.${(at < 0 ? "" : node.attributes[at + 1]).split(/\s+/).filter((c: string) => /^[a-z][\w-]*$/i.test(c)).map((c: string) => c.replace(/_[\w-]{4,}$/, "")).slice(0, 2).join(".")}`;
                why = (await dbg.sendCommand("LayerTree.compositingReasons", { layerId: l.layerId })).compositingReasonIds?.slice(0, 2).join("+") ?? "";
            } catch { /* It's gone already */ }
            const key = `${name} ${why}`, mb = l.width * l.height * 4 / 1e6, had = out[key] ??= { count: 0, mb: 0, size: `${Math.round(l.width)}x${Math.round(l.height)}`, why };
            had.count++;
            had.mb = Math.round((had.mb + mb) * 10) / 10;
        }
        return { total: Math.round(Object.values(out).reduce((a, b) => a + b.mb, 0)), layers: list.length, biggest: Object.fromEntries(Object.entries(out).sort((a, b) => b[1].mb - a[1].mb).slice(0, 30).map(([k, v]) => [k, `${v.count}x ${v.size} ${v.mb} MB`])) };
    } catch {
        return null;
    } finally {
        dbg.off("message", heard);
        await dbg.sendCommand("LayerTree.disable").catch(() => { });
        await dbg.sendCommand("DOM.disable").catch(() => { });
        if (dbg.isAttached()) dbg.detach();
    }
}

async function record(config: any, ms: number) {
    await contentTracing.startRecording(config);
    await new Promise(r => setTimeout(r, ms));
    const path = await contentTracing.stopRecording();
    try {
        return JSON.parse(await readFile(path, "utf-8")).traceEvents as any[];
    } finally {
        await unlink(path).catch(() => { });
    }
}
let recording = false;
/** Watches a few seconds of drawing, or takes stock of memory. Only the totals from look.ts leave this function */
export async function deepLook({ sender }: IpcMainInvokeEvent, what: "work" | "memory") {
    if (recording) return null;
    recording = true;
    try {
        if (what === "work") return readWork(await record({ recording_mode: "record-until-full", included_categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.invalidationTracking", "blink", "blink.user_timing", "loading"], excluded_categories: ["*"] }, 5000));
        const memory = readMemory(await record({ recording_mode: "record-until-full", included_categories: ["disabled-by-default-memory-infra"], excluded_categories: ["*"], memory_dump_config: { allowed_dump_modes: ["background", "light", "detailed"], triggers: [{ mode: "detailed", type: "periodic_interval", periodic_interval_ms: 1200, min_time_between_dumps_ms: 1200 }] } }, 3200));
        let page: any = null;
        if (!sender.debugger.isAttached()) try {
            sender.debugger.attach("1.3");
            page = await sender.debugger.sendCommand("Memory.getDOMCounters");
            const heap = await sender.debugger.sendCommand("Runtime.getHeapUsage");
            page.heap = Math.round(heap.usedSize / 1e6);
            page.heapHeld = Math.round(heap.totalSize / 1e6);
        } finally {
            if (sender.debugger.isAttached()) sender.debugger.detach();
        }
        return { page, memory };
    } catch (e) {
        return { failed: String(e).slice(0, 200) };
    } finally {
        recording = false;
    }
}

/** Collects unused memory now, instead of whenever Chromium gets around to it */
export async function freeMemory({ sender }: IpcMainInvokeEvent) {
    const { debugger: dbg } = sender;
    const alreadyAttached = dbg.isAttached();
    try {
        if (!alreadyAttached) dbg.attach("1.3");
        await dbg.sendCommand("HeapProfiler.collectGarbage");
        await dbg.sendCommand("Memory.simulatePressureNotification", { level: "critical" }).catch(() => { });
    } finally {
        if (!alreadyAttached && dbg.isAttached()) dbg.detach();
    }
}
