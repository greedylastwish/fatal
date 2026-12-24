/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

const waiting = new Set<() => void>();
/** Runs while Discord is putting its settings together, just before they're on screen */
export const onSettingsComing = (f: () => void) => void waiting.add(f);
export const settingsComing = () => waiting.forEach(f => f());
