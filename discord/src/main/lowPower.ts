/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { app } from "electron";

import { RendererSettings } from "./settings";

// Discord switches off Chromium's own power saving. Without these switches a
// hidden window is allowed to slow down again.
const KEEPS_AWAKE = new Set([
    "disable-renderer-backgrounding",
    "disable-background-timer-throttling",
    "disable-backgrounding-occluded-windows"
]);

export function setUpLowPower() {
    const boost = RendererSettings.store.plugins?.LunarBoost;
    const enabled = boost?.enabled !== false;
    const sleep = enabled && boost?.sleepInBackground !== false;

    // Chromium only wakes a page once a minute after five minutes in the
    // background. That is too slow for Discord's 41 second heartbeat, so that
    // one stage stays off and the milder once-a-second limit applies.
    const off = sleep ? ["IntensiveWakeUpThrottling"] : [];
    if (enabled) off.push("SpareRendererForSitePerProcess");

    const { commandLine } = app;
    const original = commandLine.appendSwitch;
    commandLine.appendSwitch = function (name: string, value?: string) {
        if (sleep && KEEPS_AWAKE.has(name)) return;
        if (name === "disable-features")
            value = [...new Set([...(value ?? "").split(","), ...off])].filter(Boolean).join(",");
        return value === undefined
            ? original.call(this, name)
            : original.call(this, name, value);
    };

    if (off.length) commandLine.appendSwitch("disable-features", commandLine.getSwitchValue("disable-features"));

    // How much the page may keep on the graphics card. Chromium allows half a gigabyte or more, and fills it with parts of
    // the page you scrolled past. This is still about twenty times the window
    if (enabled && boost?.lowMemory !== false && !commandLine.hasSwitch("force-gpu-mem-available-mb")) commandLine.appendSwitch("force-gpu-mem-available-mb", "192");

    if (enabled && boost?.smallHeap === true) {
        // Makes the JavaScript engine favour a small heap over raw speed
        const flags = commandLine.getSwitchValue("js-flags");
        commandLine.appendSwitch("js-flags", `${flags} --optimize-for-size --max-semi-space-size=4`.trim());
    }

    return { sleep };
}
