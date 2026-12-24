/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { LOGO } from "@utils/fatalArt";
import { PluginNative } from "@utils/types";

import type { Theme } from "./themes";

const Native = VencordNative.pluginHelpers.LunarThemes as PluginNative<typeof import("./native")>;
/** If the film can't start by then, the logo comes up on its own */
const PATIENCE = 4500;
const LONGEST = 14_000;
const ready = () => !!document.querySelector('nav[class*="guilds"], [class*="sidebarList"], [class*="authBox"]');

/**
 * The opening is a short film, made once from the artwork instead of being drawn here. The graphics card plays it, so it
 * stays smooth while Discord is busy loading behind it. It ends on the default background, which is what's waiting
 * underneath, so the last step is only a fade. Click or press Escape to skip
 */
export function playOpening(_: Theme) {
    document.querySelector(".fatal-opening")?.remove();
    const el = document.createElement("div");
    el.className = "fatal-opening";
    el.setAttribute("aria-label", "Fatal");
    const film = document.createElement("video");
    Object.assign(film, { muted: true, playsInline: true, preload: "auto", disablePictureInPicture: true });
    el.append(film);
    document.body.append(el);

    const began = performance.now();
    let leaving = false, url = "", done = false;
    const leave = () => {
        if (leaving) return;
        leaving = true;
        clearInterval(timer);
        document.removeEventListener("keydown", key, true);
        el.classList.add("fatal-opening-out");
        setTimeout(() => {
            el.remove();
            film.removeAttribute("src");
            film.load();
            if (url) URL.revokeObjectURL(url);
        }, 620);
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    const plain = () => {
        if (film.currentTime > 0 || leaving || el.querySelector("img")) return;
        const logo = new Image();
        logo.src = LOGO;
        el.replaceChildren(logo);
        setTimeout(() => { done = true; }, 1400);
    };
    film.onended = () => { done = true; };
    film.onerror = plain;
    // It holds on the last picture while Discord is still loading, though never for long
    const timer = setInterval(() => { if (done && ready() || performance.now() - began > LONGEST) leave(); }, 80);
    setTimeout(plain, PATIENCE);
    el.addEventListener("click", leave);
    document.addEventListener("keydown", key, true);
    Native.readOpening().then(data => {
        if (!data || leaving) return plain();
        film.src = url = URL.createObjectURL(new Blob([data as BlobPart], { type: "video/mp4" }));
        film.play().catch(plain);
    }).catch(plain);
}
