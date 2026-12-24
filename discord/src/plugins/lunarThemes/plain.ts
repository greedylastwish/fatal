/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { isPluginEnabled, plugins } from "@api/PluginManager";
import { setPlain } from "@utils/lunarRoot";

/** Purely for looks, so they stop too. Themes, colors, fonts and shapes listen to whenPlain themselves */
const LOOKS = ["CursorTrails", "TypingAnimations", "SeasonalDecor", "LoudPings", "NightLight"];
const paused = new Set<string>();

/** Discord the way it comes, or back to yours. Nothing about your look is changed or forgotten */
export function wearPlain(on: boolean) {
    setPlain(on);
    for (const name of LOOKS) {
        const p = plugins[name] as any;
        if (!p) continue;
        if (on && p.started && isPluginEnabled(name)) { p.stop?.(); paused.add(name); }
        else if (!on && paused.delete(name) && isPluginEnabled(name)) p.start?.();
    }
}
