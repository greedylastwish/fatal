/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { definePluginSettings } from "@api/Settings";
import { motifUrl } from "@utils/lunarMotifs";
import { accents, hasFlag } from "@utils/lunarRoot";
import definePlugin, { OptionType } from "@utils/types";

interface Caret { x: number; y: number; height: number; font: string; }
interface Extra { text?: string; delay?: number; longer?: number; ease?: string; style?: string; }

let layer: HTMLElement | undefined;
const EASE = "cubic-bezier(.3,.1,.5,1)";
const BOUNCE = "cubic-bezier(.3,1.7,.5,1)";
const spread = (n: number) => (Math.random() - 0.5) * n;
const pick = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];

function spawn(at: Caret, className: string, frames: Keyframe[], { text, delay = 0, longer = 1, ease = EASE, style = "" }: Extra = {}) {
    if (!layer || layer.childElementCount > 90) return;
    const el = document.createElement("i");
    el.className = className;
    el.style.cssText = `left:${at.x}px;top:${at.y}px;height:${at.height}px;${style}`;
    if (className === "lunar-type-glyph") {
        const size = at.height * 0.78;
        el.style.cssText += `;width:${size}px;height:${size}px;background:${motifUrl(text!, accents()[Math.random() > 0.6 ? 1 : 0])} center / contain no-repeat`;
    } else if (text) {
        el.textContent = text;
        el.style.font = className === "lunar-type-letter" ? at.font : `${at.height * 0.72}px sans-serif`;
        el.style.lineHeight = `${at.height}px`;
    }
    layer.append(el);
    const animation = el.animate(frames, { duration: settings.store.duration * longer, delay, easing: ease, fill: "both" });
    animation.onfinish = animation.oncancel = () => el.remove();
}

const letter = (at: Caret, text: string, frames: Keyframe[], extra: Extra = {}) => spawn(at, "lunar-type-letter", frames, { ...extra, text });

/** Throws small things out from the letter */
function burst(at: Caret, count: number, far: number, { glyphs, className = "lunar-type-dot", up = 0, spin = 0 }: { glyphs?: string[]; className?: string; up?: number; spin?: number; } = {}) {
    const y = glyphs ? 0 : at.height / 2;
    for (let i = 0; i < count; i++) {
        const angle = i / count * 6.28 + Math.random();
        const dx = Math.cos(angle) * far * (0.6 + Math.random() * 0.6), dy = Math.sin(angle) * far * (0.5 + Math.random() * 0.6) - up;
        spawn(at, glyphs ? "lunar-type-glyph" : className, [
            { opacity: 0, transform: `translate(0, ${y}px) scale(0.2)` },
            { opacity: 1, transform: `translate(${dx * 0.7}px, ${y + dy * 0.8}px) scale(1) rotate(${spin / 2}deg)`, offset: 0.45 },
            { opacity: 0, transform: `translate(${dx}px, ${y + dy + 8}px) scale(0.5) rotate(${spin}deg)` }
        ], { text: glyphs ? pick(glyphs) : undefined, longer: 1.3 });
    }
}

type Effect = [string, (at: Caret, key: string, box: Element) => void];
const EFFECTS: Record<string, Effect> = {
    fade: ["Fade: each letter settles in softly", (at, k) => letter(at, k, [{ opacity: 0.9, filter: "blur(3px)", transform: "translateY(3px)" }, { opacity: 0, filter: "blur(0)", transform: "none" }], { longer: 0.8 })],
    slide: ["Slide: letters arrive from the right", (at, k) => letter(at, k, [{ opacity: 0, transform: "translateX(16px)" }, { opacity: 0.9, transform: "translateX(2px)", offset: 0.6 }, { opacity: 0, transform: "none" }], { longer: 0.8 })],
    focus: ["Focus: out of focus, then sharp", (at, k) => letter(at, k, [{ opacity: 0.7, filter: "blur(9px)", transform: "scale(1.5)" }, { opacity: 0.8, filter: "blur(1px)", transform: "scale(1.04)", offset: 0.6 }, { opacity: 0, filter: "blur(0)", transform: "none" }], { longer: 0.9 })],
    ink: ["Ink: the letter bleeds a little, then dries", (at, k) => { letter(at, k, [{ opacity: 0.8, filter: "blur(2.5px)", transform: "scale(1.18)" }, { opacity: 0, filter: "blur(0)", transform: "none" }], { longer: 1.3 }); }],
    terminal: ["Terminal: a solid block passes under each letter", at => spawn(at, "lunar-type-block", [{ opacity: 0.85 }, { opacity: 0.85, offset: 0.35 }, { opacity: 0 }], { longer: 0.7, ease: "linear" })],
    typewriter: ["Typewriter: letters strike the page", (at, k, box) => { letter(at, k, [{ opacity: 1, transform: "translateY(-3px) scale(1.12)" }, { opacity: 0.9, transform: "none", offset: 0.25 }, { opacity: 0, transform: "none" }], { longer: 0.6 }); box.animate([{ transform: "translateY(0.7px)" }, { transform: "none" }], { duration: 70 }); }],
    underline: ["Underline: a line draws itself below", at => spawn(at, "lunar-type-under", [{ opacity: 1, transform: "scaleX(0)" }, { opacity: 1, transform: "none", offset: 0.3 }, { opacity: 0, transform: "none" }], { longer: 1.3 })],
    signal: ["Signal: flickers through symbols first", (at, k) => ["/", "#", "+"].forEach((c, i) => letter(at, c, [{ opacity: 0.85 }, { opacity: 0 }], { delay: i * 45, longer: 0.12, ease: "steps(1)" })) ?? letter(at, k, [{ opacity: 0.9 }, { opacity: 0 }], { delay: 135, longer: 0.5 })],
    bounce: ["Bounce: letters drop in and bounce", (at, k) => letter(at, k, [{ opacity: 0, transform: "translateY(-30px) scale(1.5)" }, { opacity: 1, transform: "translateY(0) scale(1.1, .8)", offset: 0.45 }, { transform: "translateY(-9px) scale(1)", offset: 0.65 }, { opacity: 1, transform: "none", offset: 0.85 }, { opacity: 0, transform: "none" }], { longer: 1.3 })],
    rise: ["Moonrise: letters float up and glow", (at, k) => {
        letter(at, k, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-34px) scale(1.5)" }], { longer: 1.4 });
        spawn(at, "lunar-type-glow", [{ opacity: 0.8, transform: "scale(.5)" }, { opacity: 0, transform: "translateY(-20px) scale(1.4)" }], { longer: 1.4 });
    }],
    pop: ["Pop: letters burst outwards", (at, k) => { letter(at, k, [{ opacity: 1, transform: "scale(.6)" }, { opacity: 0, transform: "scale(2.8)" }]); burst(at, 5, 22); }],
    spin: ["Spin: letters twirl in", (at, k) => letter(at, k, [{ opacity: 0, transform: "rotate(-400deg) scale(2.6)" }, { opacity: 1, transform: "none", offset: 0.75 }, { opacity: 0, transform: "none" }], { longer: 1.2 })],
    flip: ["Flip: letters turn over like cards", (at, k) => letter(at, k, [{ opacity: 1, transform: "perspective(200px) rotateY(-180deg) scale(1.5)" }, { opacity: 1, transform: "perspective(200px) rotateY(0)", offset: 0.7 }, { opacity: 0, transform: "perspective(200px) rotateY(0)" }], { longer: 1.3 })],
    stamp: ["Stamp: letters slam down", (at, k, box) => {
        letter(at, k, [{ opacity: 0, transform: "scale(4)" }, { opacity: 1, transform: "scale(.9)", offset: 0.35 }, { opacity: 1, transform: "none", offset: 0.6 }, { opacity: 0 }]);
        spawn(at, "lunar-type-ring", [{ opacity: 0, transform: "scale(.2)" }, { opacity: 0.8, transform: "scale(.4)", offset: 0.35 }, { opacity: 0, transform: "scale(1.9)" }]);
        box.animate([{ transform: "none" }, { transform: "translateY(1.5px)" }, { transform: "none" }], { duration: 110, delay: settings.store.duration * 0.3 });
    }],
    key: ["Keycap: a key pops up and presses", (at, k) => spawn(at, "lunar-type-key", [{ opacity: 0, transform: "translateY(4px) scale(.7)" }, { opacity: 1, transform: "translateY(-34px)", offset: 0.35 }, { opacity: 1, transform: "translateY(-30px) scale(1, .92)", offset: 0.55 }, { opacity: 0, transform: "translateY(-46px)" }], { text: k.toUpperCase(), longer: 1.6, ease: BOUNCE })],
    echo: ["Echo: copies trail behind", (at, k) => [0, 55, 110, 165].forEach((delay, i) => letter(at, k, [{ opacity: 0.8 - i * 0.17, transform: "none" }, { opacity: 0, transform: `translate(${-14 - i * 13}px, ${-i * 4}px) scale(${1 + i * 0.12})` }], { delay }))],
    glow: ["Glow: a soft light behind each letter", at => spawn(at, "lunar-type-glow", [{ opacity: 1, transform: "scale(.5)" }, { opacity: 0, transform: "scale(2)" }], { longer: 1.4 })],
    neon: ["Neon: letters flicker on", (at, k) => letter(at, k, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.1, offset: 0.2 }, { opacity: 1, offset: 0.3 }, { opacity: 0.2, offset: 0.4 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { longer: 1.4, style: "filter:drop-shadow(0 0 7px var(--lunar-a))" })],
    rainbow: ["Rainbow: every letter a new color", (at, k) => letter(at, k, [{ opacity: 1, transform: "scale(1.5)" }, { opacity: 1, transform: "none", offset: 0.5 }, { opacity: 0, transform: "translateY(-12px)" }], { longer: 1.3, style: `background:hsl(${(hue += 28) % 360} 100% 68%);background-clip:text` })],
    ripple: ["Ripple: rings spread out", at => [0, 120, 240].forEach(delay => spawn(at, "lunar-type-ring", [{ opacity: 0.9, transform: "scale(.15)" }, { opacity: 0, transform: "scale(2.1)" }], { delay, longer: 1.2 }))],
    dust: ["Stardust: sparks fly off", at => burst(at, 9, 34, { up: 6 })],
    firework: ["Fireworks: a rocket goes up and bursts", at => {
        const up = 46 + Math.random() * 24;
        spawn(at, "lunar-type-dot", [{ opacity: 1, transform: "translateY(0)" }, { opacity: 1, transform: `translateY(${-up}px)` }], { longer: 0.6 });
        setTimeout(() => burst({ ...at, y: at.y - up }, 12, 40), settings.store.duration * 0.55);
    }],
    streak: ["Shooting star: a streak along the line", at => { spawn(at, "lunar-type-streak", [{ opacity: 0, transform: "translateX(-90px) scaleX(.2)" }, { opacity: 1, transform: "none", offset: 0.55 }, { opacity: 0, transform: "translateX(34px) scaleX(.2)" }]); burst(at, 3, 16); }],
    blots: ["Ink blots: they spread and dry up", at => { for (let i = 0; i < 4; i++) { const place = `translate(${spread(28)}px, ${Math.random() * at.height * 0.6}px)`; spawn(at, "lunar-type-blot", [{ opacity: 0.75, transform: `${place} scale(.1)` }, { opacity: 0.6, transform: `${place} scale(1)`, offset: 0.4 }, { opacity: 0, transform: `${place} scale(1.5)` }], { longer: 1.6 }); } }],
    hearts: ["Hearts: a little love in every letter", at => burst(at, 3, 24, { glyphs: ["heart"], up: 18 })],
    petals: ["Petals: blossoms scatter", at => burst(at, 4, 32, { glyphs: ["petal", "petal", "blossom"], up: 8, spin: 200 })],
    snow: ["Snow: puffs of snowflakes", at => burst(at, 5, 32, { glyphs: ["flake"], up: 4, spin: 160 })],
    bubbles: ["Bubbles: they float up and pop", at => { for (let i = 0; i < 4; i++) { const dx = spread(40), size = 0.4 + Math.random() * 0.8; spawn(at, "lunar-type-bubble", [{ opacity: 0, transform: "translateY(10px) scale(.1)" }, { opacity: 0.9, transform: `translate(${dx * 0.6}px, -14px) scale(${size})`, offset: 0.4 }, { opacity: 0.9, transform: `translate(${dx}px, -40px) scale(${size})`, offset: 0.92 }, { opacity: 0, transform: `translate(${dx}px, -42px) scale(${size * 1.6})` }], { delay: i * 50, longer: 1.7 }); } }],
    paws: ["Paws: a cat walks across your message", at => spawn(at, "lunar-type-glyph", [{ opacity: 0, transform: "translate(-6px, 14px) rotate(80deg) scale(1.5)" }, { opacity: 1, transform: `translate(-6px, ${side = -side}px) rotate(80deg)`, offset: 0.25 }, { opacity: 0, transform: `translate(-6px, ${side}px) rotate(80deg)` }], { text: "paw", longer: 2.4 })],
    sweets: ["Sweets: candy pops out", at => burst(at, 3, 30, { glyphs: ["candy", "berry"], up: 14, spin: 90 })],
    spooky: ["Spooky: bats, ghosts and pumpkins", at => burst(at, 2, 34, { glyphs: ["bat", "ghost", "pumpkin"], up: 22 })],
    cozy: ["Festive: gifts, stars and bells", at => burst(at, 3, 30, { glyphs: ["tree", "star", "gift", "bell", "flake"], up: 12, spin: 40 })],
    fire: ["Fire: letters burn", (at, k) => { letter(at, k, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-18px) scale(1.15, 1.6)" }], { style: "background:linear-gradient(0deg,#fde047,#fb923c,#ef4444);background-clip:text", longer: 1.2 }); burst(at, 5, 18, { className: "lunar-type-dot lunar-type-hot", up: 24 }); }]
};
let hue = 0;
let side = 5;

/** Looks for the blinking cursor in the message box */
export const CARETS: Record<string, string> = { line: "Line", thick: "Thick line", block: "Block", under: "Underscore", beam: "I-beam", glow: "Lit line", drop: "Drop" };

const settings = definePluginSettings({
    effect: {
        type: OptionType.SELECT,
        description: "What happens when you type a letter",
        options: [
            ...Object.entries(EFFECTS).map(([value, [label]]) => ({ label, value, default: value === "fade" }))
        ]
    },
    duration: { type: OptionType.SLIDER, description: "How long each one lasts, in milliseconds", markers: [250, 400, 600, 900, 1200], default: 600, stickToMarkers: false },
    letters: { type: OptionType.BOOLEAN, description: "Animate the letters you type. Off keeps only the text cursor below", default: true },
    caret: { type: OptionType.SELECT, description: "The blinking cursor in the message box", options: [{ label: "Discord's own", value: "none", default: true }, ...Object.entries(CARETS).map(([value, label]) => ({ value, label }))], onChange: () => caret() },
    blink: { type: OptionType.SELECT, description: "How that cursor blinks", options: [{ label: "Smooth fade", value: "smooth", default: true }, { label: "Hard blink", value: "blink" }, { label: "Shrinks and grows", value: "expand" }, { label: "Doesn't blink", value: "solid" }], onChange: () => caret() },
    glide: { type: OptionType.SLIDER, description: "How fast it glides to the next letter, in milliseconds. 0 jumps", markers: [0, 50, 90, 140, 200], default: 90, stickToMarkers: false, onChange: () => caret() }
});

// ---------- The text cursor ----------
let bar: HTMLElement | undefined;
let resting: ReturnType<typeof setTimeout> | undefined;
let waiting = false;
const BOX = '[class*="channelTextArea_"] [role="textbox"]';

function moveCaret() {
    waiting = false;
    const { caret: look, blink, glide } = settings.store, selection = getSelection();
    const box = document.activeElement?.closest?.(BOX);
    // Only while you're typing in a message box and nothing is selected
    const at = box && selection?.isCollapsed ? caretOf(box) ?? startOf(box) : undefined;
    if (!bar || !at) {
        bar?.style.setProperty("opacity", "0");
        box?.removeAttribute("data-lunar-caret");
        return;
    }
    box!.setAttribute("data-lunar-caret", "");
    const hidden = bar.style.opacity !== "1";
    bar.className = `lunar-caret lunar-caret-${look} lunar-caret-still`;
    bar.style.cssText = `opacity:1;height:${at.height}px;transform:translate(${at.x}px, ${at.y}px);transition:${hidden || !glide || hasFlag("calm") ? "none" : `transform ${glide}ms cubic-bezier(0.23, 1, 0.32, 1)`}`;
    clearTimeout(resting);
    // It holds still while you type, blinks when you stop, and gives up after ten seconds so it costs nothing
    resting = setTimeout(() => {
        bar?.classList.remove("lunar-caret-still");
        if (blink !== "solid" && !hasFlag("calm")) bar?.classList.add(`lunar-blink-${blink}`);
    }, 420);
}
const soon = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(moveCaret);
};
/** An empty box has no letters to measure, so the first line is used */
function startOf(box: Element): Caret | undefined {
    const first = box.querySelector("[data-slate-node='element']") ?? box, r = first.getBoundingClientRect(), css = getComputedStyle(box), height = parseFloat(css.lineHeight) || 22;
    return r.width ? { x: r.left + 1, y: r.top + (first === box ? parseFloat(css.paddingTop) : 0), height, font: css.font } : undefined;
}
function caret() {
    const on = running && settings.store.caret !== "none";
    if (on === !!bar) return void (bar && soon());
    if (on) {
        bar = document.createElement("div");
        bar.style.opacity = "0";
        document.body.append(bar);
        document.addEventListener("selectionchange", soon);
        document.addEventListener("scroll", soon, { capture: true, passive: true });
        addEventListener("resize", soon);
        document.addEventListener("focusout", soon);
    } else {
        document.removeEventListener("selectionchange", soon);
        document.removeEventListener("scroll", soon, true);
        removeEventListener("resize", soon);
        document.removeEventListener("focusout", soon);
        clearTimeout(resting);
        bar?.remove();
        bar = undefined;
        document.querySelectorAll("[data-lunar-caret]").forEach(b => b.removeAttribute("data-lunar-caret"));
    }
}
let running = false;

/** Types a word in a preview with one effect */
export function demoType(host: HTMLElement, effect: string, word = "say it") {
    const was = layer, box = host.querySelector<HTMLElement>("span")!;
    const stage = document.createElement("div");
    stage.className = "lunar-type";
    document.body.append(stage);
    let i = 0;
    box.textContent = "";
    const step = () => {
        if (!host.isConnected || i >= word.length) return;
        const c = word[i++];
        box.append(c);
        if (c !== " ") {
            const range = document.createRange();
            range.setStart(box.lastChild!, 0);
            range.setEnd(box.lastChild!, 1);
            const { right, top, height } = range.getBoundingClientRect();
            layer = stage;
            (EFFECTS[effect] ?? EFFECTS.fade)[1]({ x: right, y: top, height, font: getComputedStyle(box).font }, c, box);
            layer = was;
        }
    };
    step();
    const timer = setInterval(step, 130);
    return () => {
        clearInterval(timer);
        box.textContent = word;
        setTimeout(() => stage.remove(), 900);
    };
}
export const TYPING = Object.entries(EFFECTS).map(([value, [label]]) => { const [name, about] = label.split(": "); return { value, name, about: about ? about[0].toUpperCase() + about.slice(1) : "" }; });

function caretOf(box: Element): Caret | undefined {
    const selection = getSelection();
    if (!selection?.rangeCount) return;
    let { right, top, height } = selection.getRangeAt(0).getBoundingClientRect();

    // An empty selection sometimes has no size, so measure the letter just before it instead
    if (!height) {
        let node = selection.focusNode;
        let offset = selection.focusOffset;
        while (node && node.nodeType !== Node.TEXT_NODE) {
            node = node.childNodes[Math.max(0, offset - 1)] ?? null;
            offset = node?.textContent?.length ?? 0;
        }
        if (!node || !offset) return;
        const range = document.createRange();
        range.setStart(node, offset - 1);
        range.setEnd(node, offset);
        ({ right, top, height } = range.getBoundingClientRect());
    }
    return height ? { x: right, y: top, height, font: getComputedStyle(box).font } : undefined;
}

// The key is only used to draw the effect, then it's gone
function onKeyDown(e: KeyboardEvent) {
    if (!settings.store.letters || hasFlag("calm")) return;
    if (e.key.length !== 1 || e.key === " " || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    const box = (e.target as Element)?.closest?.("[class*=channelTextArea_] [role=textbox]");
    if (!box) return;

    // Wait until Discord has put the letter in, so the position is right and typing isn't held up
    requestAnimationFrame(() => requestAnimationFrame(() => {
        const at = caretOf(box);
        if (at) (EFFECTS[settings.store.effect as string] ?? EFFECTS.fade)[1](at, e.key, box);
    }));
}

export default definePlugin({
    name: "TypingAnimations",
    hidden: true,
    description: `${Object.keys(EFFECTS).length} animations for the letters you type, and seven text cursors that glide from letter to letter`,
    tags: ["Fun", "Chat"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        running = true;
        caret();
        layer = document.createElement("div");
        layer.className = "lunar-type";
        document.body.append(layer);
        document.addEventListener("keydown", onKeyDown, true);
    },

    stop() {
        running = false;
        caret();
        document.removeEventListener("keydown", onKeyDown, true);
        layer?.remove();
        layer = undefined;
    }
});
