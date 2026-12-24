/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DATA_DIR } from "@main/utils/constants";
import { IpcMainInvokeEvent } from "electron";
import { writeFile } from "fs/promises";
import { join } from "path";

export async function saveReport(_: IpcMainInvokeEvent, report: string) {
    if (report.length < 2_000_000) await writeFile(join(DATA_DIR, "layout-report.json"), report);
}
