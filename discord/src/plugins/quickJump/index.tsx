/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import * as DataStore from "@api/DataStore";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin from "@utils/types";
import { ChannelStore, GuildStore, NavigationRouter, SelectedChannelStore, showToast, useReducer, UserStore } from "@webpack/common";

const KEY = "LunarQuickJump";
let spots: (string | null)[] = Array(9).fill(null);

function nameOf(id: string) {
    const channel = ChannelStore.getChannel(id);
    if (!channel) return ["A chat you can't see now", ""];
    const guild = channel.guild_id && GuildStore.getGuild(channel.guild_id);
    if (guild) return [`#${channel.name}`, guild.name];
    const user = channel.recipients?.length === 1 && UserStore.getUser(channel.recipients[0]) as any;
    return [channel.name || (user && (user.globalName ?? user.username)) || "Group chat", "Direct message"];
}

function jump(i: number) {
    const id = spots[i];
    const channel = id && ChannelStore.getChannel(id);
    if (!channel) return showToast({ text: id ? "You can't see that chat anymore" : `Nothing on ${i + 1} yet. Set it from the moon in your server list`, variant: "critical" });
    NavigationRouter.transitionTo(`/channels/${channel.guild_id ?? "@me"}/${id}`);
}
function put(i: number, id: string | null) {
    spots = spots.map((s, k) => k === i ? id : s);
    DataStore.set(KEY, spots);
}

function onKey(e: KeyboardEvent) {
    // The digit row, and not AltGr, which types symbols on some keyboards
    const digit = /^Digit([1-9])$/.exec(e.code)?.[1];
    if (!digit || !e.ctrlKey || !e.altKey || e.shiftKey || e.getModifierState("AltGraph")) return;
    e.preventDefault();
    e.stopPropagation();
    jump(Number(digit) - 1);
}

function Panel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const here = SelectedChannelStore.getChannelId();
    return (
        <div className="lunar-stack">
            <small>Press Ctrl+Alt and a number to go there.</small>
            {spots.map((id, i) => {
                const [name, where] = id ? nameOf(id) : ["Empty", "Go to a chat, then press Set"];
                return (
                    <div key={i} className="lunar-item">
                        <button disabled={!id} onClick={() => jump(i)}><b><kbd>{i + 1}</kbd>{name}</b><small>{where}</small></button>
                        <span>
                            {here && id !== here && <button className="lunar-x" aria-label={`Put this chat on ${i + 1}`} onClick={() => { put(i, here); refresh(); }}>Set</button>}
                            {id && <button className="lunar-x" aria-label={`Clear ${i + 1}`} onClick={() => { put(i, null); refresh(); }}>✕</button>}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

export default definePlugin({
    name: "QuickJump",
    description: "Put up to nine chats on Ctrl+Alt+1 to 9 and jump to them from anywhere in Discord",
    tags: ["Shortcuts", "Utility"],
    authors: [{ name: "Fatal", id: 0n }],

    async start() {
        document.addEventListener("keydown", onKey, true);
        addPanel({ id: "quickjump", icon: "compass", name: "Quick jump", Component: Panel });
        const saved = await DataStore.get<(string | null)[]>(KEY);
        if (Array.isArray(saved)) spots = spots.map((_, i) => saved[i] ?? null);
    },
    stop() {
        document.removeEventListener("keydown", onKey, true);
        removePanel("quickjump");
    }
});
