/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import * as DataStore from "@api/DataStore";
import { Paragraph } from "@components/Paragraph";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import SettingsPlugin from "@plugins/_core/settings";
import { addPanel, removePanel } from "@utils/lunarDock";
import { removeFromArray } from "@utils/misc";
import { openFatal } from "@components/lunar/window";
import definePlugin, { IconComponent, PluginNative } from "@utils/types";
import { AuthenticationStore, useEffect, useState } from "@webpack/common";

interface Day { messages: number; words: number; reactions: number; voice: number; }
type Days = Record<string, Day>;

const Native = VencordNative.pluginHelpers.YourStats as PluginNative<typeof import("./native")>;
const KEY = "LunarYourStats";
const KEEP = 90;
const empty = (): Day => ({ messages: 0, words: 0, reactions: 0, voice: 0 });
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

let days: Days = {};
let saving: ReturnType<typeof setTimeout> | undefined;
let voiceSince = 0;
let loaded = false;

function save() {
    clearTimeout(saving);
    saving = undefined;
    // Never before the saved numbers are in, or today's would be replaced
    if (loaded) Native.write("stats", days);
}

function count(change: (day: Day) => void) {
    change(days[dateKey(new Date())] ??= empty());
    saving ??= setTimeout(save, 800);
}

function endVoice() {
    if (!voiceSince) return;
    const minutes = (Date.now() - voiceSince) / 60_000;
    voiceSince = 0;
    count(d => { d.voice += minutes; });
}

/** A call that's still going counts up to now, so closing Discord during one keeps the minutes */
function bank() {
    if (voiceSince) {
        const since = voiceSince;
        voiceSince = Date.now();
        count(d => { d.voice += (voiceSince - since) / 60_000; });
    }
    if (saving) save();
}
let banker: ReturnType<typeof setInterval> | undefined;

function StatsTab() {
    const [, refresh] = useState(0);
    useEffect(() => {
        const id = setInterval(() => refresh(n => n + 1), 5000);
        return () => clearInterval(id);
    }, []);

    const range = Array.from({ length: 14 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - 13 + i);
        return { date, ...(days[dateKey(date)] ?? empty()) };
    });
    const today = range[13];
    const most = Math.max(1, ...range.map(d => d.messages));
    const sum = (key: keyof Day) => Math.round(range.reduce((n, d) => n + d[key], 0));

    let streak = 0;
    for (const d = new Date(); ; d.setDate(d.getDate() - 1)) {
        if (days[dateKey(d)]?.messages) streak++;
        else if (streak || dateKey(d) !== dateKey(new Date())) break;
    }

    return (
        <SettingsTab>
            <Paragraph>Counted on this PC only. Nothing you write is saved, just the numbers.</Paragraph>
            <div className="lunar-stats-cards">
                {[
                    ["Messages today", today.messages],
                    ["Words today", today.words],
                    ["Reactions today", today.reactions],
                    ["Day streak", streak]
                ].map(([label, value]) => <div key={label}><b>{value}</b><span>{label}</span></div>)}
            </div>
            <div className="lunar-stats-chart" role="img" aria-label={`${sum("messages")} messages in the last 14 days`}>
                {range.map(d => (
                    <div key={dateKey(d.date)} title={`${d.date.toLocaleDateString()}: ${d.messages} messages, ${d.words} words`}>
                        <i style={{ height: `${Math.max(2, 100 * d.messages / most)}%` }} />
                        <span>{d.date.getDate()}</span>
                    </div>
                ))}
            </div>
            <Paragraph>
                Last 14 days: {sum("messages")} messages, {sum("words")} words, {sum("reactions")} reactions and {sum("voice")} minutes in calls.
            </Paragraph>
        </SettingsTab>
    );
}

const Icon: IconComponent = props => (
    <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" {...props}>
        <path d="M4 13a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v7H4v-7Zm6-9a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v16h-4V4Zm6 5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v11h-4V9Z" />
    </svg>
);

const entry = { key: "lunar_stats", title: "Your Stats", Component: wrapTab(StatsTab, "Stats"), Icon };

export default definePlugin({
    name: "YourStats",
    description: "Counts your own messages, words, reactions and call time, with a chart. Kept on your PC",
    tags: ["Utility", "Fun"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,

    flux: {
        MESSAGE_CREATE({ message, optimistic }: any) {
            if (optimistic || message?.author?.id !== AuthenticationStore.getId()) return;
            const words = message.content?.trim() ? message.content.trim().split(/\s+/).length : 0;
            count(d => {
                d.messages++;
                d.words += words;
            });
        },
        MESSAGE_REACTION_ADD({ userId, optimistic }: any) {
            if (!optimistic && userId === AuthenticationStore.getId()) count(d => { d.reactions++; });
        },
        VOICE_CHANNEL_SELECT({ channelId }: any) {
            endVoice();
            if (channelId) voiceSince = Date.now();
        }
    },

    async start() {
        SettingsPlugin.customEntries.push(entry);
        addPanel({ id: "stats", icon: "chart", name: "Your stats", open: () => openFatal("lunar_stats") });
        banker = setInterval(bank, 60_000);
        window.addEventListener("pagehide", bank);
        const saved = await Native.read("stats").catch(() => null) as Days | null ?? await DataStore.get<Days>(KEY) ?? await DataStore.get<Days>("EmberYourStats") ?? {};
        const oldest = new Date();
        oldest.setDate(oldest.getDate() - KEEP);
        const early = days;
        days = Object.fromEntries(Object.entries(saved).filter(([key]) => key >= dateKey(oldest)));
        // Anything counted while this was loading is added on top
        for (const [key, day] of Object.entries(early)) {
            const to = days[key] ??= empty();
            for (const k of Object.keys(day) as (keyof Day)[]) to[k] = (to[k] ?? 0) + day[k];
        }
        loaded = true;
        save();
    },

    stop() {
        removePanel("stats");
        removeFromArray(SettingsPlugin.customEntries, e => e.key === entry.key);
        clearInterval(banker);
        window.removeEventListener("pagehide", bank);
        endVoice();
        save();
        days = {};
        loaded = false;
    }
});
