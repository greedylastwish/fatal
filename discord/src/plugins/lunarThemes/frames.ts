/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/** Every outline animation: its name and how many moving layers it needs. The motion itself is in frames.css */
export const FRAMES: Record<string, [string, number]> = {
    still: ["Still outline", 1],
    orbit: ["Orbit", 1], chase: ["Chase", 1], trio: ["Three lights", 1], flow: ["Flow", 1], counter: ["Crossing lights", 2], rainbow: ["Rainbow", 1],
    dashes: ["Stitches", 1], pixels: ["Pixel march", 1], pendulum: ["Pendulum", 1], eclipse: ["Eclipse", 1], breathe: ["Breathe", 1], heartbeat: ["Heartbeat", 1],
    flicker: ["Neon flicker", 1], sunrise: ["Sunrise", 1], sweep: ["Sweep", 1], scanner: ["Scanner", 1], waterfall: ["Waterfall", 1], lift: ["Rising bands", 1],
    barber: ["Barber pole", 1], candy: ["Candy cane", 1], shine: ["Shine", 1], corners: ["Corner swap", 2], twinkle: ["Twinkle", 3], ripple: ["Ripple", 2],
    fireflies: ["Fireflies", 3], tide: ["Tide", 2], glitch: ["Glitch", 2], morse: ["Morse code", 1], aurora: ["Aurora", 2], confetti: ["Confetti", 2]
};

const TARGETS = '[class*="sidebarList_"], [class*="page_"][data-collapsed], section[class*="panels_"], [class*="channelTextArea_"]';
let style = "none";
let timer: ReturnType<typeof setInterval> | undefined;

export function frameElement(name: string) {
    const frame = document.createElement("div");
    frame.className = "lunar-frame";
    frame.dataset.frame = name;
    frame.setAttribute("aria-hidden", "true");
    for (let i = 0; i < (FRAMES[name]?.[1] ?? 0); i++) frame.append(document.createElement("i"));
    return frame;
}

/** Puts a frame inside each panel. Discord swaps panels when you move around, so it looks again every second */
function place() {
    for (const el of document.querySelectorAll(TARGETS)) {
        const own = [...el.children].find(c => c.className === "lunar-frame") as HTMLElement | undefined;
        if (own?.dataset.frame === style) continue;
        own?.remove();
        if (style !== "none") el.append(frameElement(style));
    }
}

export function drawFrames(name: string) {
    const next = FRAMES[name] ? name : "none";
    if (next === style && (timer || next === "none")) return;
    style = next;
    clearInterval(timer);
    timer = undefined;
    if (!document.body) return;
    place();
    if (style !== "none") timer = setInterval(() => { if (!document.hidden) place(); }, 1500);
}
