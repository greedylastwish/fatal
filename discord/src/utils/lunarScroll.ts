/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Brings something into view by moving only the part of the page you can scroll yourself.
 * The browser's own scrollIntoView also moves Discord's outer frames, which have no scrollbar to put them back with.
 */
export function showIn(el: Element | null | undefined, where: "start" | "center" | "nearest") {
    let box = el?.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    if (!el || !box || box === document.documentElement) return;
    const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    const top = a.top - b.top - box.clientTop, bottom = top + a.height - box.clientHeight;
    if (where === "start") box.scrollTop += top - 12;
    else if (where === "center") box.scrollTop += (top + bottom) / 2;
    else if (top < 0) box.scrollTop += top;
    else if (bottom > 0) box.scrollTop += bottom;
}
