/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { ComponentType } from "react";

export interface DockPanel {
    id: string;
    icon: string;
    name: string;
    /** Shown inside the dock. Leave it out to run `open` instead */
    Component?: ComponentType;
    open?(): void;
}

const panels = new Map<string, DockPanel>();
export const listeners = new Set<() => void>();
const changed = () => listeners.forEach(l => l());

export function addPanel(panel: DockPanel) {
    panels.set(panel.id, panel);
    changed();
}

export function removePanel(id: string) {
    panels.delete(id);
    changed();
}

const ORDER = ["themes", "unread", "bookmarks", "quickjump", "quicksettings", "search", "pet", "notes", "timer", "reminders", "sounds", "countdowns", "fortune", "clock", "archive", "stats"];
const rank = (id: string) => (ORDER.indexOf(id) + 1) || 99;
export const listPanels = () => [...panels.values()].sort((a, b) => rank(a.id) - rank(b.id));

/** Whether Fatal's button has shown up in the server list. Without it, its pages go into Discord's settings instead */
let shown = false;
export const hasButton = () => shown;
export const buttonShown = () => void (shown = true);
