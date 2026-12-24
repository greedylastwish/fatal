/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// XXH64, written from the public specification so the build needs no packages.

const MASK = (1n << 64n) - 1n;
const P1 = 0x9E3779B185EBCA87n;
const P2 = 0xC2B2AE3D27D4EB4Fn;
const P3 = 0x165667B19E3779F9n;
const P4 = 0x85EBCA77C2B2AE63n;
const P5 = 0x27D4EB2F165667C5n;

const rotl = (x: bigint, r: bigint) => ((x << r) | (x >> (64n - r))) & MASK;
const round = (acc: bigint, input: bigint) => rotl((acc + input * P2) & MASK, 31n) * P1 & MASK;

export function hash(input: string | Uint8Array, seed: number | bigint = 0n): bigint {
    const data = typeof input === "string" ? new TextEncoder().encode(input) : input;
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const s = BigInt(seed);
    const len = data.length;
    let i = 0;
    let h: bigint;

    if (len >= 32) {
        const v = [(s + P1 + P2) & MASK, (s + P2) & MASK, s, (s - P1) & MASK];
        for (; i + 32 <= len; i += 32)
            for (let j = 0; j < 4; j++) v[j] = round(v[j], view.getBigUint64(i + j * 8, true));
        h = (rotl(v[0], 1n) + rotl(v[1], 7n) + rotl(v[2], 12n) + rotl(v[3], 18n)) & MASK;
        for (const x of v) h = ((h ^ round(0n, x)) * P1 + P4) & MASK;
    } else {
        h = (s + P5) & MASK;
    }

    h = (h + BigInt(len)) & MASK;
    for (; i + 8 <= len; i += 8) h = (rotl(h ^ round(0n, view.getBigUint64(i, true)), 27n) * P1 + P4) & MASK;
    if (i + 4 <= len) {
        h = (rotl(h ^ (BigInt(view.getUint32(i, true)) * P1 & MASK), 23n) * P2 + P3) & MASK;
        i += 4;
    }
    for (; i < len; i++) h = rotl(h ^ (BigInt(data[i]) * P5 & MASK), 11n) * P1 & MASK;

    h = (h ^ (h >> 33n)) * P2 & MASK;
    h = (h ^ (h >> 29n)) * P3 & MASK;
    return h ^ (h >> 32n);
}
