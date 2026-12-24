/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { showToast } from "@webpack/common";

export function handleComponentFailed() {
    showToast({ text: "That page didn't load. Restarting Discord usually fixes it", variant: "critical" });
}
