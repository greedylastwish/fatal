/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { onStage } from "@utils/lunarStage";
import { SWORD } from "@utils/fatalArt";

/*
 * The sword on the home button. Point at it and it's raised, cuts across, whirls all the way round and drops back into
 * place. It's drawn on a small canvas that only exists while it plays, so it costs nothing the rest of the time.
 */

const HOME = '[data-list-item-id="guildsnav___home"]';
/** Where the hand holds it and how long it is from there, in the picture's own 150 px, and which way the blade points at rest */
const GRIP = [119, 20], REACH = 167, ART = 150, REST = 130.6;
const SIZE = 210, LENGTH = 1240;

/** Time, hand x and y from the middle, turn, size, and how it gets there */
type Key = [t: number, x: number, y: number, turn: number, size: number, ease: (k: number) => number];
const out = (k: number) => 1 - (1 - k) ** 3, both = (k: number) => k < 0.5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2, soft = (k: number) => k * k * (3 - 2 * k);
const back = (k: number) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
const KEYS: Key[] = [
    [0, 13.5, -16.9, 0, 1, soft],
    [180, 9, 9, 140, 1.1, out],        // raised over the shoulder
    [250, 11, 12, 158, 1.14, soft],    // held
    [345, -7, -3, -96, 1.34, both],    // the cut
    [400, -8, -3, -104, 1.34, out],    // it bites
    [640, 0, 0, -372, 1.24, both],     // all the way round
    [840, 13.5, -16.9, -360, 1, back]  // home
];
function pose(t: number) {
    const i = KEYS.findIndex(k => k[0] >= t);
    if (i < 0) return KEYS[KEYS.length - 1].slice(1, 5) as number[];
    if (!i) return KEYS[0].slice(1, 5) as number[];
    const a = KEYS[i - 1], b = KEYS[i], k = b[5]((t - a[0]) / (b[0] - a[0]));
    return [1, 2, 3, 4].map(n => (a[n] as number) + ((b[n] as number) - (a[n] as number)) * k);
}

interface Bit { born: number; life: number; x: number; y: number; vx: number; vy: number; drag: number; fall: number; size: number; hot: number; }
let art: HTMLImageElement | undefined, glow: HTMLCanvasElement | undefined, busy = false, wanted = () => true;

/** The sword's own shape in soft red, made once */
function ready() {
    if (art) return;
    art = new Image();
    art.onload = () => {
        glow = Object.assign(document.createElement("canvas"), { width: 210, height: 210 });
        const c = glow.getContext("2d")!;
        c.shadowColor = "#ff2540";
        for (const blur of [26, 12]) { c.shadowBlur = blur; c.drawImage(art!, 30, 30); }
    };
    art.src = SWORD;
}

export function paint(c: CanvasRenderingContext2D, t: number, unit: number, bits: Bit[]) {
    const { PI } = Math, mid = SIZE / 2;
    c.save();
    c.clearRect(0, 0, SIZE, SIZE);
    c.translate(mid, mid);
    // The two hits shake it for a moment
    for (const hit of [340, 625]) if (t > hit && t < hit + 130) { const k = (1 - (t - hit) / 130) * 3.2; c.translate(Math.sin(t * 0.21) * k, Math.cos(t * 0.17) * k); }

    // Heat gathering behind it, then a flash on each hit
    const heat = t < 250 ? soft(t / 250) * 0.5 : Math.max(0, 0.5 - (t - 250) / 900), flash = Math.max(0, 1 - Math.abs(t - 345) / 80) * 0.95 + Math.max(0, t > 600 ? 1 - Math.abs(t - 632) / 150 : 0);
    c.globalCompositeOperation = "lighter";
    const halo = c.createRadialGradient(0, 0, 2, 0, 0, 52 + flash * 26);
    halo.addColorStop(0, `rgba(255,70,80,${Math.min(0.75, heat * 0.5 + flash * 0.6)})`);
    halo.addColorStop(0.45, `rgba(230,20,50,${Math.min(0.4, heat * 0.28 + flash * 0.26)})`);
    halo.addColorStop(1, "rgba(200,0,40,0)");
    c.fillStyle = halo;
    c.fillRect(-mid, -mid, SIZE, SIZE);

    // The light the edge leaves behind: thin at the hand, bright at the tip, fading with age
    const lag = t > 400 ? 175 : 105, step = 1.1;
    const edge = (at: number) => { const [x, y, turn, size] = pose(at), a = (REST + turn) * PI / 180, r = REACH * unit * size; return [x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, x + Math.cos(a) * r * 1.03, y + Math.sin(a) * r * 1.03]; };
    if (t > 250 && t < 640 + lag) for (let age = 0; age < lag; age += step) {
        const at = t - age;
        if (at < 252 || at > 652) continue;
        const a = edge(at), b = edge(at - step), fast = Math.hypot(a[2] - b[2], a[3] - b[3]) / step;
        if (fast < 0.12) continue;
        const k = (1 - age / lag) ** 1.7 * Math.min(1, fast * 1.4);
        // It starts as a hair and widens into the swing, which is what makes it a crescent
        const turned = pose(at)[2], swung = at < 372 ? (158 - turned) / 262 : (-104 - turned) / 268;
        const inner = 0.95 * (1 - age / lag) ** 0.8 * (0.22 + 0.78 * Math.max(0, swung) ** 1.05);
        const ax = a[2] + (a[0] - a[2]) * inner, ay = a[3] + (a[1] - a[3]) * inner, bx = b[2] + (b[0] - b[2]) * inner, by = b[3] + (b[1] - b[3]) * inner;
        const fill = c.createLinearGradient(ax, ay, a[2], a[3]);
        fill.addColorStop(0, "rgba(150,0,30,0)");
        fill.addColorStop(0.55, `rgba(240,25,55,${k * 0.45})`);
        fill.addColorStop(0.88, `rgba(255,120,120,${k * 0.85})`);
        fill.addColorStop(1, `rgba(255,245,240,${k})`);
        c.fillStyle = fill;
        c.beginPath(); c.moveTo(ax, ay); c.lineTo(a[2], a[3]); c.lineTo(b[2], b[3]); c.lineTo(bx, by); c.fill();
    }

    // The cut itself hangs in the air: a white line that opens and closes
    if (t > 318 && t < 560) {
        const k = (t - 318) / 242, long = 98 * out(Math.min(1, k * 3)), thick = 3.6 * (1 - k) ** 1.4 * Math.min(1, k * 9);
        c.save();
        c.rotate(-0.72);
        for (const [w, color] of [[3.2, "rgba(255,30,60,.4)"], [1, "#fff"]] as const) {
            c.fillStyle = color;
            c.beginPath(); c.moveTo(-long, 0); c.quadraticCurveTo(0, -thick * w, long, 0); c.quadraticCurveTo(0, thick * w, -long, 0); c.fill();
        }
        c.restore();
    }

    // A ring on the way out of the spin
    if (t > 600 && t < 900) {
        const k = out((t - 600) / 300);
        c.strokeStyle = `rgba(255,70,85,${(1 - k) * 0.85})`;
        c.lineWidth = 3.4 * (1 - k) + 0.3;
        c.beginPath(); c.arc(0, 0, 26 + k * 52, 0, PI * 2); c.stroke();
    }

    // The sword, with a few fainter ones behind it when it's moving fast
    const draw = (at: number, alpha: number) => {
        const [x, y, turn, size] = pose(at);
        c.save();
        c.translate(x, y); c.rotate(turn * PI / 180); c.scale(unit * size, unit * size);
        const bright = Math.min(1, 0.35 + heat + flash * 0.5) * alpha * (t > 840 ? Math.max(0.35, 1 - (t - 840) / 500) : 1);
        if (glow) { c.globalCompositeOperation = "lighter"; c.globalAlpha = bright * 0.8; c.drawImage(glow, -GRIP[0] - 30, -GRIP[1] - 30); }
        c.globalCompositeOperation = "source-over"; c.globalAlpha = alpha;
        if (art) c.drawImage(art, -GRIP[0], -GRIP[1]);
        c.restore();
    };
    const speed = Math.abs(pose(t)[2] - pose(t - 8)[2]);
    if (speed > 9) for (let i = 4; i; i--) draw(t - i * 3, 0.1 + (4 - i) * 0.07);
    draw(t, 1);

    // Light runs down the blade once it's home
    if (t > 800 && t < 1080) {
        const k = (t - 800) / 280, a = REST * PI / 180, from = 24, r = (from + (REACH - from) * k) * unit, x = 13.5 + Math.cos(a) * r, y = -16.9 + Math.sin(a) * r, s = 13 * Math.sin(k * PI);
        c.globalCompositeOperation = "lighter";
        c.fillStyle = "#fff";
        c.beginPath();
        for (let i = 0; i < 8; i++) { const w = i * PI / 4 + 0.3, d = i % 2 ? s * 0.13 : i % 4 ? s * 0.5 : s; c[i ? "lineTo" : "moveTo"](x + Math.cos(w) * d, y + Math.sin(w) * d); }
        c.fill();
    }

    // Sparks and embers
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    for (const b of bits) {
        const age = t - b.born;
        if (age < 0 || age > b.life) continue;
        const k = age / b.life, slow = (1 - Math.exp(-b.drag * age)) / b.drag, x = b.x + b.vx * slow, y = b.y + b.vy * slow + b.fall * age * age, v = Math.exp(-b.drag * age), tail = b.fall < 0 ? 2 : 26 * v + 2;
        c.strokeStyle = `hsla(${352 + b.hot * 34 * (1 - k)},100%,${58 + b.hot * 30 * (1 - k)}%,${(1 - k) ** 0.8})`;
        c.lineWidth = b.size * (1 - k * 0.6);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - b.vx * tail, y - (b.vy * v + 2 * b.fall * age) * tail); c.stroke();
    }
    c.restore();
}

export function sparks(random = Math.random) {
    const bits: Bit[] = [], add = (born: number, angle: number, speed: number, from: number, life: number, fall = 0.00016, size = 1.6) => bits.push({ born, life, x: Math.cos(angle) * from, y: Math.sin(angle) * from, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, drag: 0.0062, fall, size, hot: random() });
    const { PI } = Math;
    // Off the edge as it cuts, mostly the way it's going
    for (let i = 0; i < 18; i++) add(325 + random() * 30, 0.75 + (random() - 0.5) * 1.5, 0.12 + random() * 0.4, 10 + random() * 16, 300 + random() * 260);
    // Flung outward by the spin
    for (let i = 0; i < 22; i++) add(500 + i * 6, -PI / 2 - i / 22 * PI * 2, 0.1 + random() * 0.3, 40, 280 + random() * 320);
    // And a few embers that take their time
    for (let i = 0; i < 9; i++) add(620 + random() * 200, -PI / 2 + (random() - 0.5) * 2.4, 0.03 + random() * 0.05, 8 + random() * 22, 420 + random() * 180, -0.00003, 1.9);
    return bits;
}

function play(home: HTMLElement) {
    const icon = home.querySelector<HTMLElement>('[class*="childWrapper_"]') ?? home, box = icon.getBoundingClientRect();
    if (!box.width || !art?.complete) return;
    busy = true;
    const sharp = Math.min(2, devicePixelRatio || 1), canvas = Object.assign(document.createElement("canvas"), { width: SIZE * sharp, height: SIZE * sharp, className: "lunar-slash" });
    canvas.style.cssText = `left:${box.left + box.width / 2 - SIZE / 2}px;top:${box.top + box.height / 2 - SIZE / 2}px;width:${SIZE}px;height:${SIZE}px`;
    onStage(canvas);
    home.dataset.lunarSlash = "";
    const c = canvas.getContext("2d")!, bits = sparks(), start = performance.now(), unit = (box.width - 2) / ART;
    const frame = (now: number) => {
        const t = now - start;
        if (t >= LENGTH || !home.isConnected) {
            canvas.remove();
            delete home.dataset.lunarSlash;
            return void (busy = false);
        }
        c.setTransform(sharp, 0, 0, sharp, 0, 0);
        paint(c, t, unit, bits);
        requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
}

function over(e: PointerEvent) {
    if (busy) return;
    const home = (e.target as Element).closest?.<HTMLElement>(HOME);
    // Moving about inside it doesn't start it again
    if (!home || home.contains(e.relatedTarget as Node) || !wanted()) return;
    play(home);
}

export function startSlash(when: () => boolean) {
    wanted = when;
    ready();
    document.addEventListener("pointerover", over, { passive: true });
}
export function stopSlash() { document.removeEventListener("pointerover", over); }
