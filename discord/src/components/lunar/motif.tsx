/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { motifName, MOTIFS } from "@utils/lunarMotifs";

/** One of Fatal's drawn shapes, in the color of the text around it */
export const Motif = ({ name, size = 20 }: { name: string; size?: number | string; }) => (
    <svg className="lunar-motif" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={MOTIFS[motifName(name) ?? "dot"]} /></svg>
);
