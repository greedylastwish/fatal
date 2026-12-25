/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { MORE } from "./more.data";

/*
 * There are thousands of these, and most of the time you only wear one. So they stay one piece of text, and only turn into
 * themes while the Themes page is open. Closing Fatal lets go of them again.
 */

let open: Map<string, string> | undefined;
const closers = new Set<() => void>();

export const isLater = (id: string) => /^(wh|zc|pn|mb|mx|mp|kc|sb|yd|gs|ac|pi)[a-z\d]+$/.test(id);
/** These are videos */
export const isMoving = (id: string) => /^m[bpx]\d+$/.test(id);
export const allRows = () => open ??= new Map(MORE.split("\n").filter(Boolean).map(row => [row.slice(0, row.indexOf("|")), row]));
export const isOpen = () => !!open;

/** One theme's row, looked up in the text itself while the list isn't open */
export function rowOf(id: string) {
    if (!isLater(id)) return;
    if (open) return open.get(id);
    const at = MORE.indexOf(`\n${id}|`);
    return at < 0 ? undefined : MORE.slice(at + 1, MORE.indexOf("\n", at + 1));
}
export const onClose = (f: () => void) => void closers.add(f);
export function closeRows() {
    open = undefined;
    closers.forEach(f => f());
}
