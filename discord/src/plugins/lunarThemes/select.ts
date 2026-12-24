/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { PlainSettings } from "@api/Settings";
import { setFlag } from "@utils/lunarRoot";

import type { Theme } from "./themes";

/** How whatever is open gets marked. Each theme picks one, and Details in Personalize can choose another */
export const SELECTS: Record<Theme["select"], [string, string]> = {
    pill: ["Pill", "A soft filled capsule"], ring: ["Ring", "A clean line all the way around"], bracket: ["Brackets", "Only the four corners"],
    underline: ["Underline", "One line below"], double: ["Double rule", "Two fine lines above and below"], notch: ["Notch", "Filled, with cut corners"],
    invert: ["Inverted", "Your main color with dark or light text on it"], fade: ["Fade", "Color that runs out to the right"], plate: ["Plate", "Raised, with a lit top edge"]
};
let theme: Theme | undefined;
export function markSelection(next: Theme | undefined | null = null) {
    if (next !== null) theme = next;
    const mine = (PlainSettings.plugins.LunarPersonal as any)?.parts?.select;
    const now = theme && (mine && SELECTS[mine as "pill"] ? mine : theme.select);
    for (const name in SELECTS) setFlag(`sel-${name}`, name === now);
    setFlag("sel", !!now);
}
