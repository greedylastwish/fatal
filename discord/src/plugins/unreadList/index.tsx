/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin from "@utils/types";
import { ChannelStore, FluxDispatcher, GuildChannelStore, GuildStore, NavigationRouter, ReadStateStore, useReducer, UserStore } from "@webpack/common";

interface Unread { id: string; guild: string; name: string; where: string; pings: number; last: string; }

/** Looked up only when the panel opens. Watching every channel all the time would slow Discord down */
function find(): Unread[] {
    const out: Unread[] = [];
    const add = (id: string, guild: string, name: string, where: string) => {
        if (ReadStateStore.hasUnread(id)) out.push({ id, guild, name, where, pings: (ReadStateStore as any).getMentionCount?.(id) ?? 0, last: ReadStateStore.lastMessageId(id) ?? "0" });
    };
    for (const channel of ChannelStore.getSortedPrivateChannels() as any[]) {
        const user = channel.recipients?.length === 1 && UserStore.getUser(channel.recipients[0]) as any;
        add(channel.id, "@me", channel.name || user && (user.globalName ?? user.username) || "Group chat", "Direct message");
    }
    for (const guild of Object.values(GuildStore.getGuilds()) as any[])
        for (const { channel } of GuildChannelStore.getChannels(guild.id).SELECTABLE as any[]) add(channel.id, guild.id, `#${channel.name}`, guild.name);
    return out.sort((a, b) => b.pings - a.pings || b.last.length - a.last.length || (a.last < b.last ? 1 : -1));
}

function Panel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const list = find();
    const read = (items: Unread[]) => {
        FluxDispatcher.dispatch({ type: "BULK_ACK", context: "APP", channels: items.map(u => ({ channelId: u.id, messageId: u.last, readStateType: 0 })) });
        setTimeout(refresh, 150);
    };
    if (!list.length) return <p className="lunar-empty">You're all caught up.</p>;
    const quiet = list.filter(u => !u.pings);
    return (
        <div className="lunar-stack">
            {!!quiet.length && <div><button className="lunar-chip" onClick={() => read(quiet)}>Mark {quiet.length} without pings as read</button></div>}
            {list.slice(0, 50).map(u => (
                <div key={u.id} className="lunar-item">
                    <button onClick={() => NavigationRouter.transitionTo(`/channels/${u.guild}/${u.id}`)}><b>{!!u.pings && <kbd>{u.pings}</kbd>}{u.name}</b><small>{u.where}</small></button>
                    <button className="lunar-x" aria-label={`Mark ${u.name} as read`} title="Mark as read" onClick={() => read([u])}>✓</button>
                </div>
            ))}
            {list.length > 50 && <p className="lunar-empty">And {list.length - 50} more.</p>}
        </div>
    );
}

export default definePlugin({
    name: "UnreadList",
    description: "Every unread chat in one list, with pings first. Open one or mark it as read without visiting it",
    tags: ["Utility", "Chat"],
    authors: [{ name: "Fatal", id: 0n }],
    start: () => addPanel({ id: "unread", icon: "inbox", name: "Unread", Component: Panel }),
    stop: () => removePanel("unread")
});
