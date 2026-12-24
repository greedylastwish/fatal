/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import * as DataStore from "@api/DataStore";
import { showNotification } from "@api/Notifications";
import { petSays } from "@plugins/lunarPet";
import { addPanel, listeners, removePanel } from "@utils/lunarDock";
import definePlugin from "@utils/types";
import { ChannelStore, Menu, NavigationRouter, showToast, useReducer, useState } from "@webpack/common";

interface Reminder { id: number; at: number; text: string; link?: string; }

const KEY = "LunarReminders";
let list: Reminder[] = [];
let timer: ReturnType<typeof setInterval> | undefined;

function save() {
    list.sort((a, b) => a.at - b.at);
    DataStore.set(KEY, list);
    listeners.forEach(l => l());
}

function add(text: string, at: number, link?: string) {
    list.push({ id: Date.now() + Math.random(), at, text: text.slice(0, 200), link });
    save();
    showToast({ text: `I'll remind you ${new Date(at).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}`, variant: "success" });
}

function check() {
    const due = list.filter(r => r.at <= Date.now());
    if (!due.length) return;
    list = list.filter(r => r.at > Date.now());
    save();
    for (const { text, link } of due) {
        petSays("psst, a reminder!");
        showNotification({ title: "Reminder", body: text, permanent: true, onClick: () => { if (link) NavigationRouter.transitionTo(link); } });
    }
}

const tomorrow = () => new Date(new Date().setHours(33, 0, 0, 0)).getTime();
const TIMES: [string, () => number][] = [
    ["In 10 minutes", () => Date.now() + 10 * 60_000],
    ["In 1 hour", () => Date.now() + 60 * 60_000],
    ["In 3 hours", () => Date.now() + 180 * 60_000],
    ["Tomorrow at 9", tomorrow],
    ["In a week", () => Date.now() + 7 * 86_400_000]
];

const messageMenu: NavContextMenuPatchCallback = (children, { message }) => {
    if (!message) return;
    const guild = ChannelStore.getChannel(message.channel_id)?.guild_id ?? "@me";
    children.push(
        <Menu.MenuItem id="lunar-remind" key="lunar-remind" label="Remind me">
            {TIMES.map(([label, at]) => (
                <Menu.MenuItem
                    id={`lunar-remind-${label}`}
                    key={label}
                    label={label}
                    action={() => add(message.content || "A message you saved", at(), `/channels/${guild}/${message.channel_id}/${message.id}`)}
                />
            ))}
        </Menu.MenuItem>
    );
};

function RemindersPanel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const [text, setText] = useState("");
    return (
        <div className="lunar-stack">
            <input className="lunar-input" placeholder="Remind me to…" value={text} onChange={e => setText(e.currentTarget.value)} />
            <div className="lunar-chips">
                {TIMES.map(([label, at]) => (
                    <button
                        key={label}
                        className="lunar-chip"
                        disabled={!text.trim()}
                        onClick={() => {
                            add(text.trim(), at());
                            setText("");
                        }}
                    >
                        {label}
                    </button>
                ))}
            </div>
            {!list.length && <p className="lunar-empty">Nothing planned. You can also right-click a message and choose Remind me.</p>}
            {list.map(r => (
                <div key={r.id} className="lunar-line">
                    <div>{r.text}<br /><small>{new Date(r.at).toLocaleString()}</small></div>
                    <button className="lunar-x" aria-label="Remove" onClick={() => { list = list.filter(x => x !== r); save(); refresh(); }}>✕</button>
                </div>
            ))}
        </div>
    );
}

export default definePlugin({
    name: "Reminders",
    description: "Right-click a message and choose Remind me, or write your own in the dock. Missed ones show when Discord next opens",
    tags: ["Utility", "Chat"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,

    contextMenus: { message: messageMenu },

    async start() {
        list = await DataStore.get<Reminder[]>(KEY) ?? [];
        timer = setInterval(check, 15_000);
        addPanel({ id: "reminders", icon: "alarm", name: "Reminders", Component: RemindersPanel });
    },

    stop() {
        clearInterval(timer);
        removePanel("reminders");
    }
});
