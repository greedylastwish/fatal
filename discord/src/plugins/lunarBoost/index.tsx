/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { isPluginEnabled } from "@api/PluginManager";
import { definePluginSettings, Settings } from "@api/Settings";
import { Button } from "@components/Button";
import { Paragraph } from "@components/Paragraph";
import { dropCss, setCss } from "@utils/lunarCss";
import { hasFlag, setFlag } from "@utils/lunarRoot";
import { Logger } from "@utils/Logger";
import definePlugin, { OptionType, PluginNative } from "@utils/types";
import { findLazy } from "@webpack";
import { SelectedChannelStore, SettingsRouter, showToast, useEffect, useState } from "@webpack/common";

import { pressedSomething, stopWarming, warmUp } from "./warm";

const Native = VencordNative.pluginHelpers.LunarBoost as PluginNative<typeof import("./native")>;
const logger = new Logger("LunarBoost", "#818cf8");

// The class behind MessageStore, which keeps the messages of every channel you've opened
const ChannelMessages = findLazy(m => m?.getOrCreate && m.commit && m.forEach && m.clear);

/** Clears caches and collects garbage. Returns how many MB that saved */
export async function freeNow() {
    const before = (await Native.getUsage()).mb;
    if (settings.store.trimMessages) trimMessages();
    VencordNative.memory.clearCache();
    await Native.freeMemory();
    await new Promise(r => setTimeout(r, 1500));
    return Math.max(0, before - (await Native.getUsage()).mb);
}

interface Hint {
    title: string;
    text: string;
    active(): boolean;
    fix(): void;
}

const turnOff = (plugin: string) => ({
    active: () => isPluginEnabled(plugin),
    fix: () => { Settings.plugins[plugin].enabled = false; }
});

const HINTS: Hint[] = [
    { title: "Hardware acceleration is off", text: "Your processor draws everything, which makes any animation choppy. Turn it on in Discord's Advanced settings.", active: () => !graphicsOn, fix: () => { SettingsRouter.openUserSettings("advanced_panel"); } },
    { title: "Window transparency is on", text: "Stops Windows pausing Discord when another window covers it.", active: () => Settings.transparent, fix: () => { Settings.transparent = false; } },
    { title: "FixImagesQuality is on", text: "Loads bigger copies of images in chat.", ...turnOff("FixImagesQuality") }
];

function Usage() {
    const [usage, setUsage] = useState<Awaited<ReturnType<typeof Native.getUsage>>>();
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState("");
    const [fixed, setFixed] = useState<string[]>([]);

    useEffect(() => {
        const refresh = () => Native.getUsage().then(setUsage);
        refresh();
        const id = setInterval(refresh, 2000);
        return () => clearInterval(id);
    }, []);

    const hints = HINTS.filter(h => !fixed.includes(h.title) && h.active());

    return (
        <div className="lunar-boost">
            <div className="lunar-boost-top">
                <div className="lunar-boost-number">{usage?.mb ?? "–"}<small>MB</small></div>
                <div className="lunar-boost-number">{usage?.cpu ?? "–"}<small>% CPU</small></div>
                <Button
                    size="small"
                    disabled={busy}
                    onClick={async () => {
                        setBusy(true);
                        try {
                            const saved = await freeNow();
                            setNote(saved ? `Freed ${saved} MB` : "Nothing left to free right now");
                        } catch (e) {
                            logger.error("Could not free memory", e);
                            setNote("That didn't work");
                        }
                        setBusy(false);
                    }}
                >
                    {busy ? "Freeing…" : "Free memory now"}
                </Button>
            </div>
            {note && <Paragraph>{note}</Paragraph>}
            {usage?.parts.map(p => (
                <div key={p.name} className="lunar-boost-part">
                    <span>{p.name}</span>
                    <div><i style={{ width: `${100 * p.mb / usage.mb}%` }} /></div>
                    <span>{p.mb} MB</span>
                </div>
            ))}
            {hints.map(h => (
                <div key={h.title} className="lunar-boost-hint">
                    <div><strong>{h.title}</strong><p>{h.text}</p></div>
                    <Button
                        size="small"
                        variant="secondary"
                        onClick={() => {
                            h.fix();
                            setFixed(f => [...f, h.title]);
                            setNote("Restart Discord to finish turning that off");
                        }}
                    >
                        Turn off
                    </Button>
                </div>
            ))}
        </div>
    );
}

/** Counts slow moments, and now and then how many frames a second are drawn. Saved as speed-report.json for tracking down lag */
let slow = { times: 0, total: 0, worst: 0 };
let watcher: PerformanceObserver | undefined;
/** What the slowest moments were spent on: whose code it was, or working out styles. Element names lose their ids */
const causes = new Map<string, { times: number; total: number; worst: number; }>();
let causeWatcher: PerformanceObserver | undefined;
function blame(what: string, ms: number) {
    if (ms < 20) return;
    const c = causes.get(what) ?? { times: 0, total: 0, worst: 0 };
    causes.set(what, { times: c.times + 1, total: c.total + Math.round(ms), worst: Math.max(c.worst, Math.round(ms)) });
}
function onSlowFrames(list: PerformanceObserverEntryList) {
    for (const f of list.getEntries() as any[]) {
        if (pressed && f.startTime - pressed < 3000 && f.startTime + f.duration > pressed && opening.length < 16) opening.push({
            at: Math.round(f.startTime - pressed), ms: Math.round(f.duration), styles: Math.round(f.startTime + f.duration - (f.styleAndLayoutStart || f.startTime + f.duration)),
            code: (f.scripts ?? []).map((s: any) => `${Math.round(s.duration)}(${Math.round(s.forcedStyleAndLayoutDuration)}) ${String(s.invoker).replace(/#[^.\s]*/g, "").split("/").pop()!.slice(0, 30)}`).join(", ")
        });
        const where = hasFlag("settings-open") ? "settings" : "chat";
        if (f.styleAndLayoutStart) blame(`${where}: styles and layout`, f.startTime + f.duration - f.styleAndLayoutStart);
        if (f.renderStart && f.styleAndLayoutStart) blame(`${where}: before drawing`, f.styleAndLayoutStart - f.renderStart);
        for (const s of f.scripts ?? []) {
            const file = String(s.sourceURL).split("/").pop()!.split("?")[0].slice(0, 40), name = `${s.sourceFunctionName || "?"} ${file}:${s.sourceCharPosition}`;
            blame(`${where}: ${String(s.invoker).replace(/#[^.\s]*/g, "").split("/").pop()!.slice(0, 40)} > ${name}`, s.duration);
            blame(`${where}: forced styles in ${name}`, s.forcedStyleAndLayoutDuration);
        }
    }
}
/** What happened in the three seconds after the press that opened settings */
let pressed = 0;
let opening: { at: number; ms: number; styles: number; code: string; }[] = [];
const openings: (typeof opening)[] = [];
let looked: Record<string, unknown> = {}, looking = false;
async function lookAt(what: string) {
    if (looking || looked[what]) return;
    looking = true;
    const found = await Native.layers().catch(() => null);
    if (found) looked = { ...looked, [what]: found };
    looking = false;
}
/** A closer look, twice in a run: early on and after an hour, to see what has piled up in between */
const deep: Record<string, unknown> = {};
function lookDeeper(what: "work" | "memory") {
    const minutes = (performance.now() - startedAt) / 60_000, when = minutes > 60 ? "later" : minutes > 2 ? "early" : "";
    const key = `${what} ${when}`;
    if (!when || key in deep || SelectedChannelStore.getVoiceChannelId()) return;
    deep[key] = "looking";
    Native.deepLook(what).then(found => {
        // Something else was being looked at just then: try again at the next press
        if (!found) return void delete deep[key];
        deep[key] = { minutes: Math.round(minutes), at: new Date().toLocaleTimeString(), ...found };
    }).catch(() => { delete deep[key]; });
}
const onPress = () => {
    lookDeeper("work");
    keepOpening();
    pressed = performance.now();
    opening = [];
    pressedSomething();
};
/** The slowest things you opened, so the report shows what each one spent its time on */
function keepOpening() {
    const total = opening.reduce((a, b) => a + b.ms, 0);
    if (total < 60) return;
    openings.push(opening);
    openings.sort((a, b) => b.reduce((x, y) => x + y.ms, 0) - a.reduce((x, y) => x + y.ms, 0));
    openings.length = Math.min(openings.length, 12);
    opening = [];
}

let speedTimer: ReturnType<typeof setInterval> | undefined;
let graphicsOn = true;
const samples: { time: string; fps: number; worstFrame: number; slow: typeof slow; animations: number; elements: number; }[] = [];
function measure() {
    if (document.hidden || !document.hasFocus()) return;
    const gaps: number[] = [];
    let last = performance.now();
    const began = last;
    const step = () => {
        const now = performance.now();
        gaps.push(now - last);
        last = now;
        if (now - began < 2000) return void requestAnimationFrame(step);
        samples.push({
            time: new Date().toLocaleTimeString(),
            fps: Math.round(1000 * gaps.length / (now - began)), worstFrame: Math.round(Math.max(...gaps)),
            slow, animations: document.getAnimations().length, elements: document.querySelectorAll("*").length
        });
        slow = { times: 0, total: 0, worst: 0 };
        if (samples.length > 40) samples.shift();
        Native.writeReport({ theme: Settings.plugins.LunarThemes?.theme, size: `${innerWidth}x${innerHeight}@${devicePixelRatio}`, transparent: Settings.transparent, memory, deep, openings, graphicsUse: looked, samples, causes: Object.fromEntries([...causes].sort((a, b) => b[1].total - a[1].total).slice(0, 25)) });
    };
    requestAnimationFrame(step);
}

const settings = definePluginSettings({
    usage: {
        type: OptionType.COMPONENT,
        component: Usage
    },
    sleepInBackground: {
        type: OptionType.BOOLEAN,
        description: "Slow Discord down while it's minimized or covered. Never happens during a call",
        default: true,
        restartNeeded: true
    },
    lowMemory: {
        type: OptionType.BOOLEAN,
        description: "Low memory mode: loads smaller copies of images in chat",
        default: true,
        restartNeeded: true
    },
    smallHeap: {
        type: OptionType.BOOLEAN,
        description: "Also tune Discord's engine for memory over speed. Saves a little more, but makes Discord feel slower",
        default: false,
        restartNeeded: true
    },
    freeMemory: {
        type: OptionType.BOOLEAN,
        description: "Clean up memory in quiet moments: after starting, whenever Discord goes over 1 GB, and while it's hidden. Never during a call",
        default: true
    },
    pauseAnimations: {
        type: OptionType.BOOLEAN,
        description: "Pause interface animations while you're using another window",
        default: true,
        onChange: () => updateClasses()
    },
    reduceEffects: {
        type: OptionType.BOOLEAN,
        description: "Turn off blur and shadows, which helps weaker graphics cards",
        default: false,
        onChange: () => updateClasses()
    },
    trimMessages: {
        type: OptionType.BOOLEAN,
        description: "Experimental: also forget loaded messages in other channels when hidden. Channels with deleted or edited messages are kept",
        default: false
    }
});

let hiddenTimer: ReturnType<typeof setTimeout> | undefined;
let repeatTimer: ReturnType<typeof setInterval> | undefined;
let style: HTMLStyleElement | undefined;

let paused: Animation[] = [];
let awayTimer: ReturnType<typeof setInterval> | undefined;

/** Stops whatever is moving right now. Typing dots, new messages and so on keep starting while you're in a game */
function freeze() {
    for (const a of document.getAnimations()) {
        // Short ones finish by themselves, and something may be waiting for them to
        if (a.playState !== "running" || a.effect?.getComputedTiming().iterations !== Infinity) continue;
        a.pause();
        paused.push(a);
    }
}

function updateClasses() {
    // Pausing the animations directly avoids restyling the whole page every time you switch windows
    const pause = settings.store.pauseAnimations && !document.hasFocus();
    if (pause && !awayTimer) {
        freeze();
        awayTimer = setInterval(freeze, 4000);
    } else if (!pause) {
        clearInterval(awayTimer);
        awayTimer = undefined;
        paused.forEach(a => a.playState === "paused" && a.play());
        paused = [];
    }
    setFlag("flat", settings.store.reduceEffects || !graphicsOn);
    setFlag("soft", !graphicsOn);
}

function trimMessages() {
    const current = new Set([SelectedChannelStore.getChannelId(), SelectedChannelStore.getVoiceChannelId()]);
    const removable: string[] = [];

    ChannelMessages.forEach((messages: any) => {
        const id = messages?.channelId;
        if (!id || current.has(id)) return;
        const keep = messages._array?.some((m: any) => m.deleted || m.editHistory?.length || m.state !== "SENT");
        if (keep === false) removable.push(id);
    });

    for (const id of removable) ChannelMessages.clear(id);
}

function free() {
    if (!document.hidden || SelectedChannelStore.getVoiceChannelId()) return;

    try {
        if (settings.store.trimMessages) trimMessages();
        if (settings.store.freeMemory) {
            VencordNative.memory.clearCache();
            Native.freeMemory().catch(e => logger.warn("Could not collect memory", e));
        }
    } catch (e) {
        logger.error("Could not free memory", e);
    }
}

/**
 * Starting up leaves a pile of memory behind that Discord only clears much later, and so does a long evening.
 * This clears it while you're using Discord too, but only in a moment when you aren't touching anything
 */
const BUSY = 1000;
let touched = 0, tidied = 0, tidyTimer: ReturnType<typeof setInterval> | undefined, startedAt = 0;
const onKey = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.key === "Escape") onPress(); };
let warmTimer: ReturnType<typeof setTimeout> | undefined;
const onTouch = () => { touched = performance.now(); };
const TOUCHES = ["pointermove", "pointerdown", "keydown", "wheel"] as const;
let memory: { time: string; before: number; after: number; parts: Record<string, number>; }[] = [];
async function tidy() {
    const now = performance.now();
    if (now - startedAt > 90_000 && now - touched > 4000 && !document.hidden) void lookAt(hasFlag("fatal-open") ? "fatal" : hasFlag("settings-open") ? "settings" : "chat");
    if (now - touched > 6000) lookDeeper("memory");
    if (!settings.store.freeMemory || document.hidden || now - touched < 8000 || SelectedChannelStore.getVoiceChannelId()) return;
    const fresh = now - startedAt < 180_000;
    if (tidied && now - tidied < (fresh ? 60_000 : 300_000)) return;
    const before = await Native.getUsage();
    if (!fresh && before.mb < BUSY) return;
    tidied = performance.now();
    VencordNative.memory.clearCache();
    await Native.freeMemory().catch(() => { });
    await new Promise(r => setTimeout(r, 4000));
    const after = await Native.getUsage();
    memory = [...memory, { time: new Date().toLocaleTimeString(), before: before.mb, after: after.mb, parts: Object.fromEntries(after.parts.map(p => [p.name, p.mb])) }].slice(-12);
}

function onVisibility() {
    clearTimeout(hiddenTimer);
    clearInterval(repeatTimer);
    if (!document.hidden) return;

    hiddenTimer = setTimeout(() => {
        free();
        repeatTimer = setInterval(free, 10 * 60_000);
    }, 60_000);
}

function setInCall(channelId: string | null | undefined) {
    if (settings.store.sleepInBackground)
        Native.setThrottling(!channelId);
}

export default definePlugin({
    name: "LunarBoost",
    hidden: true,
    required: true,
    description: "Makes Discord use less memory and CPU, mostly while it's in the background",
    tags: ["Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    flux: {
        VOICE_CHANNEL_SELECT({ channelId }: { channelId: string | null; }) {
            setInCall(channelId);
        },
        CONNECTION_OPEN() {
            setInCall(SelectedChannelStore.getVoiceChannelId());
        }
    },

    start() {
        style = document.createElement("style");
        // Left out completely while that setting is off, as it goes for every element there is
        setCss(style, '[data-lunar~="flat"] * { backdrop-filter: none !important; box-shadow: none !important; text-shadow: none !important; }');
        document.head.append(style);

        document.addEventListener("visibilitychange", onVisibility);
        window.addEventListener("focus", updateClasses);
        window.addEventListener("blur", updateClasses);
        updateClasses();
        onVisibility();

        try {
            watcher = new PerformanceObserver(list => {
                for (const { duration } of list.getEntries()) {
                    slow.times++;
                    slow.total += Math.round(duration);
                    slow.worst = Math.max(slow.worst, Math.round(duration));
                }
            });
            watcher.observe({ entryTypes: ["longtask"] });
            causeWatcher = new PerformanceObserver(onSlowFrames);
            causeWatcher.observe({ type: "long-animation-frame" } as any);
        } catch { /* Not every version has it */ }
        speedTimer = setInterval(measure, 60_000);
        startedAt = performance.now();
        window.addEventListener("pointerdown", onPress, { capture: true, passive: true });
        window.addEventListener("keydown", onKey, { capture: true, passive: true });
        warmTimer = setTimeout(() => void warmUp(() => performance.now() - touched > 1500).catch(() => { }), 20_000);
        for (const t of TOUCHES) window.addEventListener(t, onTouch, { capture: true, passive: true });
        tidyTimer = setInterval(() => void tidy().catch(() => { }), 10_000);
        Native.graphics().then(g => {
            graphicsOn = g.on;
            updateClasses();
            if (!g.on) window.dispatchEvent(new Event("lunar-soft"));
            if (!g.on) setTimeout(() => showToast({ text: "Hardware acceleration is off, so Discord slows down your games. Turn it on in Discord's settings under Advanced", variant: "critical" }), 9000);
        }).catch(() => { });
    },

    stop() {
        watcher?.disconnect();
        causeWatcher?.disconnect();
        clearInterval(speedTimer);
        clearInterval(tidyTimer);
        clearTimeout(warmTimer);
        stopWarming();
        window.removeEventListener("pointerdown", onPress, true);
        window.removeEventListener("keydown", onKey, true);
        for (const t of TOUCHES) window.removeEventListener(t, onTouch, true);
        clearInterval(awayTimer);
        awayTimer = undefined;
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("focus", updateClasses);
        window.removeEventListener("blur", updateClasses);
        clearTimeout(hiddenTimer);
        clearInterval(repeatTimer);
        paused.forEach(a => a.play());
        paused = [];
        setFlag("flat", false);
        setFlag("soft", false);
        if (style) dropCss(style);
        style?.remove();
        Native.setThrottling(false);
    }
});
