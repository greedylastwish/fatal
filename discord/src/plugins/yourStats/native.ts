/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DATA_DIR } from "@main/utils/constants";
import { IpcMainInvokeEvent } from "electron";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "fs";
import { join } from "path";

const NAMES = new Set(["stats", "timer"]);
const pathOf = (name: string) => join(DATA_DIR, "saved", `${name}.json`);

/** Small things that should still be there after Discord closes, kept as plain files */
export function read(_: IpcMainInvokeEvent, name: string): unknown {
    if (!NAMES.has(name)) return null;
    try {
        return JSON.parse(readFileSync(pathOf(name), "utf-8"));
    } catch {
        return null;
    }
}

export function write(_: IpcMainInvokeEvent, name: string, value: unknown) {
    if (!NAMES.has(name)) return;
    mkdirSync(join(DATA_DIR, "saved"), { recursive: true });
    // Written next to the old one first, so a crash can't leave half a file
    writeFileSync(pathOf(name) + ".tmp", JSON.stringify(value));
    renameSync(pathOf(name) + ".tmp", pathOf(name));
}
