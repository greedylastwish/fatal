/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

let stage: HTMLElement | undefined;
/**
 * Where things that only show for a moment go. Adding or removing something straight on the page makes Discord work out
 * the look of everything in the window again, around 85 ms each time. In here it's only the few parts next to it
 */
export function onStage(el: HTMLElement) {
    if (!stage) {
        stage = document.createElement("div");
        stage.id = "lunar-stage";
        stage.style.display = "contents";
    }
    if (!stage.isConnected) document.body.append(stage);
    stage.append(el);
}
