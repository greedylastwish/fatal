/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import * as DataStore from "@api/DataStore";
import { copyToClipboard } from "@utils/clipboard";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin from "@utils/types";
import { saveFile } from "@utils/web";
import { ChannelStore, GuildStore, Menu, NavigationRouter, showToast, useReducer, useState } from "@webpack/common";

interface Bookmark { id: string; link: string; text: string; who: string; where: string; at: number; folder?: string; }

const KEY = "LunarBookmarks", MOST = 1000;
let list: Bookmark[] = [];

const save = () => DataStore.set(KEY, list);
function toggle(message: any) {
    const had = list.some(b => b.id === message.id);
    if (had) list = list.filter(b => b.id !== message.id);
    else {
        const channel = ChannelStore.getChannel(message.channel_id);
        const guild = channel?.guild_id && GuildStore.getGuild(channel.guild_id);
        list = [{
            id: message.id, link: `/channels/${channel?.guild_id ?? "@me"}/${message.channel_id}/${message.id}`, at: Date.now(),
            text: (message.content || (message.attachments?.length ? "A picture or file" : "A message")).slice(0, 300),
            who: message.author?.globalName ?? message.author?.username ?? "Someone",
            where: guild ? `#${channel.name} in ${guild.name}` : channel?.name || "Direct message"
        }, ...list].slice(0, MOST);
    }
    save();
    showToast({ text: had ? "Bookmark removed" : "Bookmarked. Find it under the moon in your server list", variant: "success" });
}

const menu: NavContextMenuPatchCallback = (children, { message }) => {
    if (!message) return;
    children.push(<Menu.MenuItem id="lunar-bookmark" key="lunar-bookmark" label={list.some(b => b.id === message.id) ? "Remove bookmark" : "Bookmark message"} action={() => toggle(message)} />);
};

function Panel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const [query, setQuery] = useState("");
    const [gone, setGone] = useState<Bookmark[]>();
    const [folder, setFolder] = useState("");
    const [moving, setMoving] = useState("");
    const folders = [...new Set(list.map(b => b.folder).filter(Boolean) as string[])].sort();
    const q = query.trim().toLowerCase();
    const found = list.filter(b => (!folder || b.folder === folder) && (!q || `${b.text} ${b.who} ${b.where}`.toLowerCase().includes(q)));
    if (!list.length && !gone) return <p className="lunar-empty">No bookmarks yet. Right-click a message and choose Bookmark message.</p>;
    return (
        <div className="lunar-stack">
            <input className="lunar-input" type="search" aria-label="Search bookmarks" placeholder={`Search ${list.length} ${list.length === 1 ? "bookmark" : "bookmarks"}`} value={query} onChange={e => setQuery(e.currentTarget.value)} />
            {!!folders.length && <div className="lunar-chips" style={{ margin: 0 }}>{["", ...folders].map(f => <button key={f} className="lunar-chip" aria-pressed={folder === f} onClick={() => setFolder(f)}>{f || "All"}</button>)}</div>}
            {gone && <button className="lunar-chip" onClick={() => { list = gone; save(); setGone(undefined); }}>Bring back the one you removed</button>}
            {!found.length && <p className="lunar-empty">Nothing matches.</p>}
            {found.slice(0, 60).map(b => (
                <div key={b.id} className="lunar-item">
                    <button title={b.text} onClick={() => NavigationRouter.transitionTo(b.link)}><b>{b.text}</b><small>{b.folder ? `${b.folder} · ` : ""}{b.who} · {b.where} · {new Date(b.at).toLocaleDateString()}</small></button>
                    <span>
                        <button className="lunar-x" aria-label="Move to a folder" title="Move to a folder" aria-expanded={moving === b.id} onClick={() => setMoving(moving === b.id ? "" : b.id)}>🗀</button>
                        <button className="lunar-x" aria-label="Copy the link" title="Copy the link" onClick={() => { copyToClipboard(`https://discord.com${b.link}`); showToast({ text: "Link copied", variant: "success" }); }}>⧉</button>
                        <button className="lunar-x" aria-label="Remove" title="Remove" onClick={() => { setGone(list); list = list.filter(x => x !== b); save(); refresh(); }}>✕</button>
                    </span>
                    {moving === b.id && <input className="lunar-input" style={{ gridColumn: "1 / -1" }} autoFocus list="lunar-folders" aria-label="Folder name" placeholder="Folder name, or empty for none" defaultValue={b.folder ?? ""} maxLength={30} onKeyDown={e => { if (e.key !== "Enter") return; b.folder = e.currentTarget.value.trim() || undefined; save(); setMoving(""); }} />}
                </div>
            ))}
            <datalist id="lunar-folders">{folders.map(f => <option key={f} value={f} />)}</datalist>
            {!!list.length && <div><button className="lunar-chip" onClick={() => saveFile(new File([JSON.stringify(list, null, 2)], "Fatal bookmarks.json", { type: "application/json" }))}>Save them as a file</button></div>}
            {found.length > 60 && <p className="lunar-empty">Showing the newest 60. Search to find older ones.</p>}
        </div>
    );
}

export default definePlugin({
    name: "Bookmarks",
    description: "Right-click a message to bookmark it. They're listed in the dock with search, and stay on your PC",
    tags: ["Utility", "Chat"],
    authors: [{ name: "Fatal", id: 0n }],
    contextMenus: { message: menu },

    async start() {
        addPanel({ id: "bookmarks", icon: "bookmark", name: "Bookmarks", Component: Panel });
        list = await DataStore.get<Bookmark[]>(KEY) ?? [];
    },
    stop: () => removePanel("bookmarks")
});
