/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { motifPath } from "@utils/lunarMotifs";
import { accents, hasFlag } from "@utils/lunarRoot";
import definePlugin, { OptionType } from "@utils/types";

interface Bit { x: number; y: number; vx: number; vy: number; size: number; color: string; born: number; turn: number; glyph: string; }
type Ctx = CanvasRenderingContext2D;
type Draw = (ctx: Ctx, s: number, b: Bit, left: number) => void;

/** How bits of a trail move: how fast they rise or fall, how much they sway and spin, how far apart they are */
interface Kind { name: string; shapes?: string; draw?: Draw; line?: (ctx: Ctx, now: number) => void; fall?: number; sway?: number; spin?: number; gap?: number; size?: number; life?: number; glow?: boolean; }

const fill = (path: (ctx: Ctx, s: number) => void): Draw => (ctx, s) => { path(ctx, s); ctx.fill(); };
const circle = (k: number) => (ctx: Ctx, s: number) => ctx.arc(0, 0, s * k, 0, 6.29);
const star = (points: number, inner: number) => (ctx: Ctx, s: number) => {
    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 ? s * inner : s, a = i * Math.PI / points - Math.PI / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
};

/** Your two colors mixed, from the tail to the tip */
function blend(left: number) {
    const [a, b] = colors().map(c => parseInt(c.slice(1), 16));
    const mix = (shift: number) => Math.round((b >> shift & 255) * (1 - left) + (a >> shift & 255) * left);
    return `rgb(${mix(16)} ${mix(8)} ${mix(0)})`;
}

/** One smooth line through the whole trail, thinner towards the end */
const ribbon = (width: number, color: (left: number) => string, offset: (i: number) => number = () => 0) => (ctx: Ctx, now: number) => {
    ctx.lineCap = "butt";
    for (let i = 2; i < bits.length; i++) {
        const [a, b, c] = [bits[i - 2], bits[i - 1], bits[i]];
        if (Math.hypot(a.x - c.x, a.y - c.y) > 260) continue;
        const left = Math.max(0, 1 - (now - b.born) / life());
        const [o1, o2, o3] = [offset(i - 2), offset(i - 1), offset(i)];
        ctx.globalAlpha = left * strength();
        ctx.strokeStyle = color(left);
        ctx.lineWidth = width * left + 0.1;
        ctx.beginPath();
        ctx.moveTo((a.x + b.x) / 2, (a.y + o1 + b.y + o2) / 2);
        ctx.quadraticCurveTo(b.x, b.y + o2, (b.x + c.x) / 2, (b.y + o2 + c.y + o3) / 2);
        ctx.stroke();
    }
};

/** The plain arrow, for the trail that leaves copies of it */
const arrow = new Path2D("M7 5V74L25 58 38 87 51 81 38 53H62Z");
/** Trails that were taken out, and what they became */
const MOVED: Record<string, string> = { kitty: "paw", bunny: "paw", sweets: "berry", xmas: "snow", cloud: "smoke" };

const KINDS: Record<string, Kind> = {
    sparkle: { name: "Sparkles", draw: fill(star(4, 0.22)), fall: 0.3, spin: 1, glow: true },
    comet: { name: "Comet", line: (ctx, now) => { ribbon(15, blend)(ctx, now); ribbon(5, () => "#ffffff")(ctx, now); }, gap: 6, life: 650 },
    ribbon: { name: "Silk ribbon", line: ribbon(8, blend), gap: 6, life: 950 },
    rainbow: { name: "Rainbow", gap: 6, life: 900, line: (ctx, now) => ["#ff5f6d", "#ffb347", "#ffe66d", "#5ef38c", "#4fc3ff", "#a57bff"].forEach((c, n) => ribbon(4, () => c, () => (n - 2.5) * 3.6)(ctx, now)) },
    helix: { name: "Helix", gap: 6, life: 900, glow: true, line: (ctx, now) => [1, -1].forEach(d => ribbon(4, () => colors()[d > 0 ? 0 : 1], i => Math.sin(bits[i].turn) * 11 * d)(ctx, now)) },
    stars: { name: "Constellation", gap: 36, life: 1300, draw: fill(star(4, 0.3)), glow: true, line: (ctx, now) => {
        for (let i = 1; i < bits.length; i++) {
            const a = bits[i - 1], b = bits[i];
            if (Math.hypot(a.x - b.x, a.y - b.y) > 170) continue;
            ctx.globalAlpha = Math.max(0, 1 - (now - a.born) / life()) * 0.6 * strength();
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
    } },
    lightning: { name: "Lightning", gap: 16, life: 380, glow: true, line: (ctx, now) => {
        ctx.lineWidth = 2.2;
        for (let i = 1; i < bits.length; i++) {
            const a = bits[i - 1], b = bits[i];
            if (Math.hypot(a.x - b.x, a.y - b.y) > 170) continue;
            ctx.globalAlpha = Math.max(0, 1 - (now - a.born) / life()) * strength();
            ctx.strokeStyle = b.color;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            for (const k of [0.33, 0.66]) ctx.lineTo(a.x + (b.x - a.x) * k + (Math.random() - 0.5) * 15, a.y + (b.y - a.y) * k + (Math.random() - 0.5) * 15);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
    } },
    moon: { name: "Moon phases", gap: 28, draw(ctx, s, b) {
        const phase = b.size % 1 * 2 - 1;
        ctx.arc(0, 0, s * 1.2, -1.57, 1.57);
        ctx.ellipse(0, 0, Math.abs(phase) * s * 1.2, s * 1.2, 0, 1.57, -1.57, phase > 0);
        ctx.fill();
    } },
    ring: { name: "Ripples", gap: 34, draw(ctx, _, b, left) { ctx.arc(0, 0, b.size * 3.6 * (1 - left), 0, 6.29); ctx.stroke(); } },
    bubble: { name: "Bubbles", fall: -1, sway: 1, draw(ctx, s) {
        ctx.arc(0, 0, s * 1.2, 0, 6.29);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-s * 0.4, -s * 0.4, s * 0.25, 0, 6.29);
        ctx.fill();
    } },
    firefly: { name: "Fireflies", fall: -0.3, sway: 2, life: 1400, glow: true, draw(ctx, s, b) { ctx.globalAlpha *= 0.5 + 0.5 * Math.sin(b.turn * 6); ctx.arc(0, 0, s * 0.55, 0, 6.29); ctx.fill(); } },
    pixel: { name: "Pixels", fall: 1, draw(ctx, s) { ctx.fillRect(-s / 2, -s / 2, s, s); } },
    smoke: { name: "Smoke", fall: -0.6, gap: 14, life: 1000, draw(ctx, _, b, left) { ctx.globalAlpha *= 0.35; ctx.arc(0, 0, b.size * (2.6 - left * 1.6), 0, 6.29); ctx.fill(); } },
    confetti: { name: "Confetti", fall: 1.5, spin: 3, draw(ctx, _, b) { ctx.fillStyle = ["#ff5f6d", "#ffe66d", "#5ef38c", "#4fc3ff", "#a57bff"][Math.floor(b.size * 7) % 5]; ctx.scale(1, Math.cos(b.turn * 3)); ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2); } },
    flame: { name: "Embers", fall: -1.6, sway: 1, gap: 12, glow: true, draw(ctx, s, _, left) { ctx.fillStyle = `hsl(${left * 45} 100% 60%)`; ctx.arc(0, 0, s * 0.7, 0, 6.29); ctx.fill(); } },
    glow: { name: "Soft glow", gap: 9, life: 520, line(ctx, now) {
        for (const b of bits) {
            const left = Math.max(0, 1 - (now - b.born) / life()), r = 17 * settings.store.size * left + 1, g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
            ctx.globalAlpha = left * 0.4 * strength();
            g.addColorStop(0, b.color);
            g.addColorStop(1, "transparent");
            ctx.fillStyle = g;
            ctx.fillRect(b.x - r, b.y - r, r * 2, r * 2);
        }
    } },
    fade: { name: "Fine line", line: ribbon(2.2, blend), gap: 5, life: 520 },
    ghost: { name: "Ghost pointer", gap: 20, life: 420, draw(ctx, _, b, left) { ctx.globalAlpha *= 0.55 * left; ctx.scale(0.17, 0.17); ctx.fill(arrow); } },
    dots: { name: "Dotted line", gap: 15, life: 760, draw(ctx, s) { ctx.arc(0, 0, s * 0.36, 0, 6.29); ctx.fill(); } },
    triangles: { name: "Triangles", gap: 22, spin: 0.7, draw: (ctx, s) => { star(3, 0.5)(ctx, s * 1.15); ctx.stroke(); } },
    squares: { name: "Turning squares", gap: 24, spin: 1, draw(ctx, s) { ctx.rect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4); ctx.stroke(); } },
    heart: { name: "Hearts", shapes: "heart", fall: -1 },
    paw: { name: "Paw prints", shapes: "paw", gap: 40, life: 1400 },
    butterfly: { name: "Butterflies", shapes: "butterfly", fall: -0.7, sway: 3, life: 1300, gap: 30 },
    bow: { name: "Bows", shapes: "bow heart", fall: 0.6, sway: 1, gap: 32 },
    berry: { name: "Strawberries", shapes: "berry blossom", fall: 0.8, spin: 0.6, gap: 32 },
    petal: { name: "Petals", shapes: "petal petal blossom", fall: 0.9, sway: 2, spin: 1, life: 1200 },
    leaf: { name: "Autumn leaves", shapes: "leaf maple", fall: 1, sway: 3, spin: 1, life: 1300 },
    snow: { name: "Snowflakes", shapes: "flake", fall: 0.9, sway: 2, spin: 0.6, life: 1200 },
    spooky: { name: "Bats and pumpkins", shapes: "bat pumpkin ghost", fall: -0.4, sway: 2, gap: 36 },
    note: { name: "Music notes", shapes: "note", fall: -1.1, sway: 1 },
    feather: { name: "Feathers", shapes: "feather", fall: 0.5, sway: 3, spin: 0.5, life: 1500, gap: 38 },
    ocean: { name: "Fish and bubbles", shapes: "fish bubble shell", fall: -0.8, sway: 2, gap: 34 },
    space: { name: "Stars and moons", shapes: "moon star spark comet", sway: 1, spin: 0.4, gap: 38, life: 1200 },
    cards: { name: "Card suits", shapes: "spade heart club diamond", fall: 0.6, spin: 0.5, gap: 32 }
};

export const TRAILS = Object.entries(KINDS).map(([value, { name }]) => ({ label: name, value, default: value === "sparkle" }));

const settings = definePluginSettings({
    shape: { type: OptionType.SELECT, description: "What follows your cursor", options: TRAILS, onChange: () => { bits = []; } },
    amount: { type: OptionType.SLIDER, description: "How close together", markers: [1, 2, 3, 4, 5], default: 3 },
    size: { type: OptionType.SLIDER, description: "Size", markers: [0.6, 0.8, 1, 1.4, 1.8], default: 1, stickToMarkers: false },
    length: { type: OptionType.SLIDER, description: "How long it stays before it's gone. 1 is normal", markers: [0.4, 0.7, 1, 1.5, 2.2], default: 1, stickToMarkers: false },
    speed: { type: OptionType.SLIDER, description: "How fast pieces drift and turn. 1 is normal", markers: [0, 0.5, 1, 1.5, 2.5], default: 1, stickToMarkers: false },
    alpha: { type: OptionType.SLIDER, description: "How solid it is, in percent", markers: [20, 40, 60, 80, 100], default: 100, stickToMarkers: false },
    color: { type: OptionType.STRING, description: "One hex code or two with a comma. Empty follows your theme", default: "" }
});

let canvas: HTMLCanvasElement | undefined;
let bits: Bit[] = [];
let drawing = false;
let lastX = 0, lastY = 0;
let step = 0;

const kind = () => KINDS[preview ?? settings.store.shape] ?? KINDS[MOVED[settings.store.shape]] ?? KINDS.sparkle;
const life = () => (kind().life ?? 800) * (settings.store.length ?? 1);
const strength = () => (settings.store.alpha ?? 100) / 100;
/** Your own colors, or the theme's */
const colors = () => {
    const own = (settings.store.color ?? "").match(/#[\da-f]{6}\b/gi);
    return own ? [own[0], own[1] ?? own[0]] : accents();
};

let restTimer: ReturnType<typeof setTimeout> | undefined;
function fit() {
    if (canvas && canvas.width) [canvas.width, canvas.height] = [innerWidth, innerHeight];
}
/** A canvas as big as the window sits in the graphics card's memory even when it's empty. So it's only there while it's used */
function rest() {
    if (!canvas || drawing) return;
    canvas.style.display = "none";
    canvas.width = canvas.height = 0;
}
function wake() {
    clearTimeout(restTimer);
    if (!canvas || canvas.width) return;
    [canvas.width, canvas.height] = [innerWidth, innerHeight];
    canvas.style.display = "";
}

function drawBits(ctx: Ctx, now: number, k: Kind) {
    const { line, draw: drawBit, shapes, sway = 0, spin = 0, glow, fall = 0 } = k;
    const span = life(), pace = settings.store.speed ?? 1;
    bits = bits.filter(b => now - b.born < span);
    ctx.globalCompositeOperation = glow ? "lighter" : "source-over";
    if (bits.length) line?.(ctx, now);

    for (const b of bits) {
        const left = Math.max(0, 1 - (now - b.born) / span);
        b.turn += 0.05 * pace;
        b.x += b.vx * pace + Math.sin(b.turn) * sway * 0.35 * pace;
        b.y += b.vy * pace + fall * 0.35 * pace;
        if (!drawBit && !shapes) continue;

        ctx.save();
        ctx.translate(b.x, b.y);
        if (spin) ctx.rotate(b.turn * spin);
        // Pops in, then shrinks away
        const grow = Math.min(1, (1 - left) * 9);
        ctx.globalAlpha = Math.min(1, left * 1.8) * strength();
        ctx.fillStyle = ctx.strokeStyle = b.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (shapes) {
            const big = b.size * 0.115 * grow * (0.55 + left * 0.45);
            ctx.scale(big, big);
            ctx.fill(motifPath(b.glyph), "evenodd");
        } else {
            drawBit!(ctx, b.size * grow * left, b, left);
        }
        ctx.restore();
    }
    return bits;
}

function draw() {
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Only clear around the trail. Wiping the whole window every frame is slow on big screens
    if (dirty) ctx.clearRect(...dirty);
    dirty = undefined;

    bits = drawBits(ctx, performance.now(), kind());
    if (bits.length) {
        const xs = bits.map(b => b.x), ys = bits.map(b => b.y), x = Math.min(...xs), y = Math.min(...ys);
        dirty = [x - 60, y - 60, Math.max(...xs) - x + 120, Math.max(...ys) - y + 120];
    }

    // Stops completely when there's nothing left, so an idle cursor costs nothing
    drawing = !!dirty;
    if (drawing) requestAnimationFrame(draw);
    else restTimer = setTimeout(rest, 2500);
}
/** Runs one trail along a figure on a small canvas, with the same drawing code as the real one. Gives back a way to stop it */
export function previewTrail(target: HTMLCanvasElement, shape: string, moving: boolean) {
    const ctx = target.getContext("2d")!, { width: w, height: h } = target;
    const spot = (t: number): [number, number] => [w / 2 + Math.cos(t) * w * 0.36, h / 2 + Math.sin(t * 2) * h * 0.26];
    let mine: Bit[] = [], frame = 0, last = [NaN, 0];
    const paint = (now: number, t: number) => {
        // The kinds read the shared list, so it's lent to them for one drawing
        const kept = [bits, preview] as const;
        [bits, preview] = [mine, shape];
        const k = kind(), [x, y] = spot(t), gap = k.gap && k.gap < 10 ? k.gap : (k.gap ?? 22) * 0.8;
        if (!(Math.hypot(x - last[0], y - last[1]) < gap)) {
            last = [x, y];
            bits.push(makeBit(x, y, k, now));
        }
        mine = drawBits(ctx, now, k);
        [bits, preview] = kept;
    };
    if (moving) {
        const step = (now: number) => {
            ctx.clearRect(0, 0, w, h);
            paint(now, now / 700);
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
    } else {
        // A still: the last second of movement, drawn once
        const end = performance.now();
        for (let i = 90; i >= 0; i--) {
            ctx.clearRect(0, 0, w, h);
            paint(end - i * 12, 4.9 - i * 0.022);
        }
    }
    return () => cancelAnimationFrame(frame);
}
let preview: string | undefined;
let dirty: [number, number, number, number] | undefined;

function makeBit(x: number, y: number, k: Kind, now: number): Bit {
    const glyphs = k.shapes?.split(" ");
    const drifts = !k.line && (k.fall !== undefined);
    return {
        x, y,
        vx: drifts ? (Math.random() - 0.5) * 0.9 : 0,
        vy: drifts ? (k.fall ?? 0) * Math.random() * 0.6 : 0,
        size: (5 + Math.random() * 5) * settings.store.size,
        color: colors()[bits.length % 2],
        born: now,
        turn: k.line ? step++ * 0.5 : glyphs ? Math.random() - 0.5 : Math.random() * 6,
        glyph: glyphs ? glyphs[Math.floor(Math.random() * glyphs.length)] : ""
    };
}

function onMove(e: PointerEvent) {
    if (hasFlag("no-cursor") || hasFlag("calm")) return;
    const { amount } = settings.store;
    const k = kind();
    const gap = k.gap && k.gap < 10 ? k.gap : (k.gap ?? 22) * (1.6 - amount * 0.2);
    if (Math.hypot(e.clientX - lastX, e.clientY - lastY) < gap) return;
    [lastX, lastY] = [e.clientX, e.clientY];
    bits.push(makeBit(e.clientX, e.clientY, k, performance.now()));
    if (bits.length > 180) bits.shift();
    if (!drawing) {
        drawing = true;
        wake();
        requestAnimationFrame(draw);
    }
}

export default definePlugin({
    name: "CursorTrails",
    hidden: true,
    description: `${TRAILS.length} trails for your cursor, from one fine line to petals and lightning. You choose the length, size, speed and color`,
    tags: ["Fun", "Appearance"],
    authors: [{ name: "Fatal", id: 0n }],
    settings,

    start() {
        canvas = document.createElement("canvas");
        canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9998";
        document.body.append(canvas);
        rest();
        window.addEventListener("resize", fit);
        document.addEventListener("pointermove", onMove, { passive: true });
    },

    stop() {
        clearTimeout(restTimer);
        window.removeEventListener("resize", fit);
        document.removeEventListener("pointermove", onMove);
        canvas?.remove();
        canvas = undefined;
        bits = [];
        dirty = undefined;
        drawing = false;
    }
});
