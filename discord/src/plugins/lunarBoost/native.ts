/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DATA_DIR } from "@main/utils/constants";
import { app, IpcMainInvokeEvent } from "electron";
import { writeFileSync } from "fs";
import { join } from "path";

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
