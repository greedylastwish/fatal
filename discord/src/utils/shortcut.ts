/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/** Whether a key press matches text such as "Ctrl+Alt+R" */
export function matchesShortcut(e: KeyboardEvent, shortcut: string) {
    const keys = shortcut.toLowerCase().split("+").map(k => k.trim());
    const key = keys.pop();
    if (!key || !keys.length) return false;

    return (e.key.toLowerCase() === key || e.code.toLowerCase() === "key" + key) &&
        e.ctrlKey === keys.includes("ctrl") &&
        e.altKey === keys.includes("alt") &&
        e.shiftKey === keys.includes("shift");
}
