/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DATA_DIR } from "@main/utils/constants";
import { IpcMainInvokeEvent } from "electron";
import { writeFile } from "fs/promises";
import { join } from "path";

/** The newest Fatal on GitHub. Asked once when Home opens, and nothing about you goes with it */
export async function newest(): Promise<{ version: string; notes: string[]; } | null> {
    try {
        const r = await fetch("https://github.com/greedylastwish/fatal/releases/latest/download/update.json", { signal: AbortSignal.timeout(8000) });
        const { discord, notes } = await r.json();
        return /^\d+\.\d+\.\d+$/.test(discord) ? { version: discord, notes: Array.isArray(notes) ? notes.map(String).slice(0, 12) : [] } : null;
    } catch {
        return null;
    }
}

export async function saveReport(_: IpcMainInvokeEvent, report: string) {
    if (report.length < 2_000_000) await writeFile(join(DATA_DIR, "layout-report.json"), report);
}
