/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { showNotification } from "@api/Notifications";
import { definePluginSettings } from "@api/Settings";
import { petSays } from "@plugins/lunarPet";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin, { OptionType, PluginNative } from "@utils/types";
import { useEffect, useReducer } from "@webpack/common";

const settings = definePluginSettings({
    work: { type: OptionType.SLIDER, description: "Minutes of focus", markers: [10, 15, 25, 40, 60], default: 25 },
    rest: { type: OptionType.SLIDER, description: "Minutes of break", markers: [3, 5, 10, 15, 20], default: 5 }
});

let ends = 0;
let left = 0;
let resting = false;
let rounds = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

const Native = VencordNative.pluginHelpers.YourStats as PluginNative<typeof import("../yourStats/native")>;
const keep = () => void Native.write("timer", { day: new Date().toDateString(), ends, left, resting, rounds });

/** Carries on where you were. Rounds start over each day */
async function recall() {
    const saved = await Native.read("timer").catch(() => null) as any;
    if (!saved || running() || saved.day !== new Date().toDateString()) return;
    ({ rounds, resting, left } = saved);
    if (!saved.ends) return;
    const rest = saved.ends - Date.now();
    if (rest > 0) start(rest);
    else {
        // It ran out while Discord was closed
        if (!resting) rounds++;
        resting = !resting;
        left = 0;
        keep();
    }
}

const running = () => ends > 0;
const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

function start(ms: number) {
    clearTimeout(timer);
    ends = Date.now() + ms;
    timer = setTimeout(done, ms);
    keep();
}

function pause() {
    clearTimeout(timer);
    left = Math.max(0, ends - Date.now());
    ends = 0;
    keep();
}

function reset() {
    clearTimeout(timer);
    ends = left = 0;
    resting = false;
}

function done() {
    if (!resting) rounds++;
    resting = !resting;
    const text = resting ? "Time for a break!" : "Break's over. Ready to focus?";
    petSays(text);
    showNotification({ title: "Focus timer", body: text });
    start((resting ? settings.store.rest : settings.store.work) * 60_000);
}

function TimerPanel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        const id = setInterval(refresh, 500);
        return () => clearInterval(id);
    }, []);

    const full = (resting ? settings.store.rest : settings.store.work) * 60_000;
    const now = running() ? Math.max(0, ends - Date.now()) : left || full;
    return (
        <div className="lunar-stack" style={{ textAlign: "center" }}>
            <div className="lunar-big">{clock(now)}</div>
            <div className="lunar-members-bar"><span style={{ width: `${100 - 100 * now / full}%` }} /></div>
            <div>{resting ? "Break" : "Focus"} · {rounds} {rounds === 1 ? "round" : "rounds"} done today</div>
            <div className="lunar-chips" style={{ justifyContent: "center" }}>
                <button
                    className="lunar-button lunar-button-main"
                    onClick={() => {
                        if (running()) pause();
                        else start(left || full);
                        refresh();
                    }}
                >
                    {running() ? "Pause" : left ? "Carry on" : "Start"}
                </button>
                <button className="lunar-button" onClick={() => { reset(); keep(); refresh(); }}>Reset</button>
            </div>
        </div>
    );
}

export default definePlugin({
    name: "FocusTimer",
    description: "A timer that switches between focus and breaks. Your pet tells you when it's time",
    tags: ["Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        recall();
        addPanel({ id: "timer", icon: "hourglass", name: "Focus timer", Component: TimerPanel });
    },

    stop() {
        reset();
        removePanel("timer");
    }
});
