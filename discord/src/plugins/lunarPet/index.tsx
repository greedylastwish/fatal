/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { definePluginSettings, useSettings } from "@api/Settings";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin, { OptionType } from "@utils/types";
import { SelectedChannelStore, useEffect, useState } from "@webpack/common";

import { drawPet, HATS, PETS } from "./pets";

const redraw = () => draw();
const settings = definePluginSettings({
    name: { type: OptionType.STRING, description: "Your pet's name", default: "Luna" },
    kind: {
        type: OptionType.SELECT,
        description: "What it is",
        options: Object.entries(PETS).map(([value, { icon, name }]) => ({ label: `${icon} ${name}`, value, default: value === "bunny" })),
        onChange: redraw
    },
    hat: {
        type: OptionType.SELECT,
        description: "What it's wearing",
        options: Object.entries(HATS).map(([value, [label]]) => ({ label, value, default: value === "none" })),
        onChange: redraw
    },
    size: { type: OptionType.SLIDER, description: "Size", markers: [32, 44, 56, 72, 96], default: 56, stickToMarkers: false, onChange: redraw },
    talks: { type: OptionType.BOOLEAN, description: "Says little things now and then", default: true },
    love: { type: OptionType.NUMBER, description: "How much love it's had. Petting, feeding and playing add more", default: 0 }
});

type Mood = "idle" | "nap" | "held" | "falling" | "busy";
const NAP_AFTER = 150_000;
const pick = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
export const petLevel = (love: number) => Math.floor(Math.sqrt(love / 6)) + 1;

let pet: HTMLElement | undefined;
let menu: HTMLElement | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let mood: Mood = "idle";
let x = 0, y = 0;
let spot = 0.8;
let active = 0;
let lastLook = 0;
let run = 0;

const face = () => pet?.querySelector<SVGElement>(".lunar-body");

function draw() {
    if (!pet) return;
    const { kind, hat, size } = settings.store;
    pet.querySelector(".lunar-pet-art")!.innerHTML = drawPet(kind, hat, "live");
    pet.style.setProperty("--pet", `${size}px`);
    settle();
}

/** The top of the message box, where the pet stands */
function ground() {
    const box = document.querySelector("[class*=channelTextArea_]")?.getBoundingClientRect();
    if (!box?.width) return null;
    const { size } = settings.store;
    return { left: box.left + 8, right: box.right - size - 8, y: box.top - size * 0.95 };
}

function move(toX: number, toY: number) {
    [x, y] = [toX, toY];
    if (pet) pet.style.transform = `translate(${x}px, ${y}px)`;
}

/** Walks to a spot. Resolves when it gets there */
async function walk(toX: number, speed = 70) {
    const floor = ground();
    if (!pet || !floor) return;
    toX = Math.max(floor.left, Math.min(floor.right, toX));
    const time = Math.abs(toX - x) / speed * 1000;
    pet.classList.toggle("lunar-pet-left", toX < x);
    if (time < 60) return move(toX, floor.y);

    pet.classList.add("lunar-pet-walk");
    const animation = pet.animate([{ transform: `translate(${x}px, ${floor.y}px)` }, { transform: `translate(${toX}px, ${floor.y}px)` }], { duration: time });
    move(toX, floor.y);
    await animation.finished.catch(() => { });
    pet?.classList.remove("lunar-pet-walk");
}

function settle() {
    const floor = ground();
    if (!pet) return;
    pet.hidden = !floor;
    if (floor && mood !== "held" && mood !== "falling") move(floor.left + spot * Math.max(0, floor.right - floor.left), floor.y);
}

function say(text: string) {
    if (!pet) return;
    pet.querySelector(".lunar-pet-say")?.remove();
    const bubble = document.createElement("div");
    bubble.className = "lunar-pet-say";
    bubble.textContent = text;
    pet.append(bubble);
    setTimeout(() => bubble.remove(), 2600);
}

function puff(...glyphs: string[]) {
    glyphs.forEach((glyph, i) => {
        const bit = document.createElement("span");
        bit.className = "lunar-pet-puff";
        bit.textContent = glyph;
        pet?.append(bit);
        const side = (i - (glyphs.length - 1) / 2) * 22;
        const animation = bit.animate([{ transform: "scale(0.4)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: `translate(${side}px, -46px) scale(1.1)`, opacity: 0 }], { duration: 1100, delay: i * 90, easing: "ease-out", fill: "both" });
        animation.onfinish = () => bit.remove();
    });
}

function hop(height = 16) {
    face()?.animate([{ transform: "none" }, { transform: "scale(1.12, 0.84)", offset: 0.18 }, { transform: `translateY(${-height}px) scale(0.93, 1.09)`, offset: 0.5 }, { transform: "scale(1.09, 0.88)", offset: 0.82 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
}

function smile(ms = 1400) {
    pet?.classList.add("lunar-pet-smile");
    setTimeout(() => pet?.classList.remove("lunar-pet-smile"), ms);
}

function wake() {
    active = Date.now();
    if (mood === "nap") mood = "idle";
    pet?.classList.remove("lunar-pet-nap");
}

function love(amount: number) {
    const before = petLevel(settings.store.love);
    settings.store.love += amount;
    const after = petLevel(settings.store.love);
    if (after > before) {
        puff("🎉", "⭐", "🎉");
        say(`${settings.store.name} reached level ${after}!`);
    }
}

function stroke() {
    wake();
    hop();
    smile();
    puff("💗", "💗");
    if (Math.random() < 0.6) say(pick([`${settings.store.name} loves that`, "again!", "hehe", ...PETS[settings.store.kind]?.says ?? []]));
    love(1);
}

/** Runs something that takes a while, without the pet wandering off halfway */
async function during(job: () => Promise<void>) {
    if (mood !== "idle" && mood !== "nap") return;
    wake();
    mood = "busy";
    try {
        await job();
    } finally {
        if (mood === "busy") mood = "idle";
        active = Date.now();
    }
}

export const ACTIONS: Record<string, [string, string, () => void]> = {
    feed: ["🍽️", "Feed", () => during(async () => {
        const floor = ground();
        if (!floor || !pet) return;
        const treat = document.createElement("span");
        treat.className = "lunar-pet-thing";
        treat.textContent = PETS[settings.store.kind]?.snack ?? "🍪";
        const { size } = settings.store;
        const at = Math.max(floor.left, Math.min(floor.right, x + (x > (floor.left + floor.right) / 2 ? -130 : 130)));
        document.body.append(treat);
        treat.animate([{ transform: `translate(${at}px, ${floor.y - 160}px)` }, { transform: `translate(${at}px, ${floor.y + size * 0.6}px)` }], { duration: 480, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" });
        await wait(500);
        await walk(at - size * 0.25, 120);
        for (let i = 0; i < 3; i++) {
            hop(5);
            await wait(330);
        }
        treat.remove();
        smile(2200);
        puff("💗", "✨", "💗");
        say("yum!");
        love(3);
    })],
    play: ["🎾", "Play fetch", () => during(async () => {
        const floor = ground();
        if (!floor || !pet) return;
        const { size } = settings.store;
        const home = x;
        const at = x > (floor.left + floor.right) / 2 ? floor.left : floor.right;
        const low = floor.y + size * 0.62;
        const ball = document.createElement("span");
        ball.className = "lunar-pet-thing";
        ball.textContent = "🎾";
        document.body.append(ball);
        const from = (k: number, up: number) => `translate(${home + (at - home) * k}px, ${low - up}px) rotate(${k * 700}deg)`;
        ball.animate([{ transform: from(0, 0) }, { transform: from(0.35, 130) }, { transform: from(0.65, 0) }, { transform: from(0.82, 45) }, { transform: from(1, 0) }], { duration: 1100, easing: "linear", fill: "forwards" });
        say("ball!!");
        await walk(at, 330);
        hop();
        await wait(250);
        ball.getAnimations().forEach(a => a.cancel());
        const carry = home - x;
        ball.animate([{ transform: `translate(${x + size * 0.4}px, ${low - 8}px)` }, { transform: `translate(${home + size * 0.4}px, ${low - 8}px)` }], { duration: Math.abs(carry) / 230 * 1000, fill: "forwards" });
        await walk(home, 230);
        ball.remove();
        smile(2000);
        puff("⭐", "💗", "⭐");
        love(4);
    })],
    dance: ["💃", "Dance", () => during(async () => {
        smile(3400);
        puff("🎵", "🎶");
        face()?.animate([{ transform: "rotate(-9deg)" }, { transform: "translateY(-9px) rotate(0)" }, { transform: "rotate(9deg)" }, { transform: "translateY(-9px) rotate(0)" }, { transform: "rotate(-9deg)" }], { duration: 640, iterations: 5 });
        await wait(3200);
        puff("🎶", "✨");
        love(1);
    })],
    spin: ["🌀", "Trick", () => during(async () => {
        face()?.animate([{ transform: "none" }, { transform: "translateY(-54px) rotate(180deg)" }, { transform: "translateY(0) rotate(360deg)" }], { duration: 760, easing: "ease-in-out" });
        await wait(760);
        puff("✨", "✨");
        say(pick(["ta-da!", "nailed it", "did you see?"]));
        love(1);
    })],
    nap: ["💤", "Nap", () => {
        if (mood !== "idle") return;
        mood = "nap";
        active = 0;
        pet?.classList.add("lunar-pet-nap");
    }]
};

function closeMenu() {
    menu?.remove();
    menu = undefined;
}

function openMenu() {
    closeMenu();
    menu = document.createElement("div");
    menu.className = "lunar-popup lunar-pet-menu";
    const { name, love: hearts } = settings.store;
    const title = document.createElement("strong");
    title.textContent = `${name} · level ${petLevel(hearts)}`;
    menu.append(title);
    for (const [icon, label, run] of Object.values(ACTIONS)) {
        const button = document.createElement("button");
        button.className = "lunar-row";
        button.textContent = `${icon} ${label}`;
        button.onclick = () => {
            closeMenu();
            run();
        };
        menu.append(button);
    }
    document.body.append(menu);
    const { width, height } = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, x + settings.store.size / 2 - width / 2))}px`;
    menu.style.top = `${Math.max(8, y - height - 10)}px`;
}

/** Pick it up, carry it around and throw it */
function grab(e: PointerEvent) {
    if (e.button !== 0 || !pet) return;
    e.preventDefault();
    closeMenu();
    const start = [e.clientX, e.clientY];
    const offset = [e.clientX - x, e.clientY - y];
    let moved = false;
    let last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    let vx = 0, vy = 0;

    const onMove = (m: PointerEvent) => {
        if (!moved && Math.hypot(m.clientX - start[0], m.clientY - start[1]) < 6) return;
        if (!moved) {
            moved = true;
            mood = "held";
            pet?.getAnimations().forEach(a => a.cancel());
            pet?.classList.add("lunar-pet-held");
            pet?.classList.remove("lunar-pet-walk", "lunar-pet-nap");
        }
        const dt = Math.max(1, m.timeStamp - last.t);
        vx = vx * 0.6 + (m.clientX - last.x) / dt * 0.4;
        vy = vy * 0.6 + (m.clientY - last.y) / dt * 0.4;
        last = { x: m.clientX, y: m.clientY, t: m.timeStamp };
        move(m.clientX - offset[0], m.clientY - offset[1]);
    };
    const onUp = () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        pet?.classList.remove("lunar-pet-held");
        if (moved) fall(vx * 16, vy * 16);
        else stroke();
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
}

function fall(vx: number, vy: number) {
    mood = "falling";
    const id = ++run;
    let bounces = 0;
    const step = () => {
        const floor = ground();
        if (!pet || id !== run || mood !== "falling") return;
        const low = floor?.y ?? innerHeight - settings.store.size - 40;
        vy += 0.9;
        let nx = x + vx, ny = y + vy;
        if (nx < 0 || nx > innerWidth - settings.store.size) {
            vx *= -0.7;
            nx = Math.max(0, Math.min(innerWidth - settings.store.size, nx));
        }
        if (ny >= low) {
            ny = low;
            hop(0);
            vy *= -0.45;
            vx *= 0.7;
            if (++bounces > 3 || Math.abs(vy) < 3) {
                move(nx, low);
                mood = "idle";
                wake();
                say(pick(["wheee!", "again?", "oof", "i can fly!", "10/10 landing"]));
                love(1);
                walk(nx);
                return;
            }
        }
        move(nx, ny);
        requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

function look(e: PointerEvent) {
    if (!pet || pet.hidden || e.timeStamp - lastLook < 180) return;
    lastLook = e.timeStamp;
    const half = settings.store.size / 2;
    const angle = Math.atan2(e.clientY - y - half, e.clientX - x - half);
    const flip = pet.classList.contains("lunar-pet-left") ? -1 : 1;
    pet.style.setProperty("--look", `${Math.cos(angle) * 3 * flip}px ${Math.sin(angle) * 2.4}px`);
}

function tick() {
    if (pet && document.hasFocus()) {
        if (mood === "idle" && Date.now() - active > NAP_AFTER) ACTIONS.nap[2]();
        if (mood === "idle") {
            const floor = ground();
            pet.hidden = !floor;
            if (floor) {
                if (Math.abs(y - floor.y) > 3 || x < floor.left - 3 || x > floor.right + 3) settle();
                const luck = Math.random();
                if (luck < 0.45) {
                    spot = Math.random();
                    walk(floor.left + spot * (floor.right - floor.left));
                } else if (luck < 0.55) hop(8);
                else if (luck < 0.63 && settings.store.talks) say(pick(PETS[settings.store.kind]?.says ?? ["hi!"]));
                pet.querySelector(".lunar-eyes")?.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0.08)" }, { transform: "scaleY(1)" }], 170);
            }
        }
    }
    timer = setTimeout(tick, 3500 + Math.random() * 4500);
}

const onOutside = (e: Event) => { if (menu && !menu.contains(e.target as Node)) closeMenu(); };

function PetPanel() {
    const store = useSettings(["plugins.LunarPet.*"]).plugins.LunarPet;
    const level = petLevel(store.love ?? 0);
    const next = 6 * level ** 2;
    const start = 6 * (level - 1) ** 2;
    const [query, setQuery] = useState("");
    const [, refresh] = useState(0);
    useEffect(() => refresh(n => n + 1), []);

    return (
        <div className="lunar-stack">
            <div className="lunar-pet-show" dangerouslySetInnerHTML={{ __html: drawPet(store.kind, store.hat, "show") }} />
            <input className="lunar-input" aria-label="Pet's name" value={store.name} maxLength={24} onChange={e => { store.name = e.currentTarget.value; }} />
            <div>Level {level}<div className="lunar-members-bar"><span style={{ width: `${100 * (store.love - start) / (next - start)}%` }} /></div></div>
            <div className="lunar-chips">
                {Object.values(ACTIONS).map(([icon, label, act]) => <button key={label} className="lunar-chip" onClick={act}>{icon} {label}</button>)}
            </div>
            <input className="lunar-input" placeholder="Find a pet" value={query} onChange={e => setQuery(e.currentTarget.value)} />
            <div className="lunar-pet-grid">
                {Object.entries(PETS).filter(([, p]) => p.name.toLowerCase().includes(query.toLowerCase())).map(([kind, p]) => (
                    <button key={kind} title={p.name} aria-label={p.name} aria-pressed={kind === store.kind} onClick={() => { store.kind = kind; }} dangerouslySetInnerHTML={{ __html: drawPet(kind, "none", `g-${kind}`) }} />
                ))}
            </div>
            <div className="lunar-chips">
                {Object.entries(HATS).map(([hat, [label]]) => <button key={hat} className="lunar-chip" aria-pressed={hat === store.hat} onClick={() => { store.hat = hat; }}>{label}</button>)}
            </div>
        </div>
    );
}

/** Other plugins can speak through the pet. Returns false if there's no pet to do it */
export function petSays(text: string) {
    if (!pet || pet.hidden) return false;
    wake();
    hop();
    say(text);
    return true;
}

export default definePlugin({
    name: "LunarPet",
    description: "Thirty pets that live on your message box. Pet, feed, throw and play fetch with them, dress them up and raise their level",
    tags: ["Fun", "Appearance"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    flux: {
        MESSAGE_CREATE({ message, optimistic }: any) {
            if (optimistic || message?.channel_id !== SelectedChannelStore.getChannelId() || !document.hasFocus() || mood === "held" || mood === "falling") return;
            wake();
            hop();
        },
        CHANNEL_SELECT() {
            setTimeout(settle, 400);
        }
    },

    start() {
        pet = document.createElement("div");
        pet.className = "lunar-pet";
        pet.innerHTML = '<div class="lunar-pet-art"></div><span class="lunar-pet-zzz">z z z</span>';
        const art = pet.firstElementChild as HTMLElement;
        art.addEventListener("pointerdown", grab);
        art.addEventListener("contextmenu", e => {
            e.preventDefault();
            openMenu();
        });
        document.body.append(pet);
        mood = "idle";
        active = Date.now();
        draw();
        tick();
        window.addEventListener("resize", settle);
        document.addEventListener("pointermove", look, { passive: true });
        document.addEventListener("pointerdown", onOutside, true);
        addPanel({ id: "pet", icon: "paw", name: "Pet", Component: PetPanel });
    },

    stop() {
        clearTimeout(timer);
        run++;
        closeMenu();
        window.removeEventListener("resize", settle);
        document.removeEventListener("pointermove", look);
        document.removeEventListener("pointerdown", onOutside, true);
        pet?.remove();
        pet = undefined;
        removePanel("pet");
    }
});
