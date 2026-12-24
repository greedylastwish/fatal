/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/** Something that follows the pointer. One element, moved by the graphics card, and nothing runs while the mouse is still */
export const FOLLOW: Record<string, [string, string]> = { none: ["Nothing", "Only the pointer"], ring: ["Ring", "Trails behind, and grows over anything you can click"], dot: ["Dot", "A small dot that catches up"], glow: ["Light", "A soft pool of your color"], brackets: ["Brackets", "Four corners that close in on what you can click"], halo: ["Halo", "A thin dashed circle that turns over links"] };
const CLICKABLE = 'a, button, summary, input, [role="button"], [role="tab"], [role="treeitem"], [role="menuitem"], [role="switch"], [role="option"], [class*="interactive_"], [class*="clickable_"]';

let el: HTMLElement | undefined;
let x = 0, y = 0, tx = 0, ty = 0, frame = 0, seen = false;

function step() {
    x += (tx - x) * 0.24;
    y += (ty - y) * 0.24;
    const done = Math.abs(tx - x) + Math.abs(ty - y) < 0.3;
    if (el) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    frame = done ? 0 : requestAnimationFrame(step);
}
function move(e: PointerEvent) {
    [tx, ty] = [e.clientX, e.clientY];
    if (!seen) [x, y, seen] = [tx, ty, true];
    if (el) {
        el.style.opacity = "1";
        const over = !!(e.target as Element)?.closest?.(CLICKABLE);
        if (over !== el.hasAttribute("data-over")) el.toggleAttribute("data-over", over);
    }
    frame ||= requestAnimationFrame(step);
}
const press = (e: PointerEvent) => el?.toggleAttribute("data-down", e.type === "pointerdown");
const leave = () => { if (el) el.style.opacity = "0"; };

export function follow(kind: string) {
    if (el && el.dataset.kind === kind) return;
    cancelAnimationFrame(frame);
    frame = 0;
    el?.remove();
    el = undefined;
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerdown", press);
    document.removeEventListener("pointerup", press);
    document.documentElement.removeEventListener("mouseleave", leave);
    if (kind === "none" || !FOLLOW[kind] || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    seen = false;
    el = document.createElement("div");
    el.className = "lunar-follow";
    el.dataset.kind = kind;
    el.style.opacity = "0";
    el.append(document.createElement("i"));
    document.body.append(el);
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", press, { passive: true });
    document.addEventListener("pointerup", press, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
}
