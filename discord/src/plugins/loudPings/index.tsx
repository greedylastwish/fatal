/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { definePluginSettings } from "@api/Settings";
import { FormSwitch } from "@components/FormSwitch";
import { Motif } from "@components/lunar/motif";
import { ColorField } from "@components/lunar/colors";
import { currentTheme } from "@plugins/lunarThemes";
import { hasFlag, setFlag, setVar, textOn } from "@utils/lunarRoot";
import definePlugin, { OptionType } from "@utils/types";
import { ChannelStore, GuildReadStateStore, GuildStore, ReadStateStore, SortedGuildStore, UserGuildSettingsStore, useState } from "@webpack/common";

const RED = "#ff2e4c";
const change = () => apply();
const on = (description: string) => ({ type: OptionType.BOOLEAN, description, default: true, onChange: change } as const);

const settings = definePluginSettings({
    editor: { type: OptionType.COMPONENT, component: () => <PingOptions /> },
    loud: { ...on("Fill the whole row with color, not just the edge"), hidden: true },
    servers: { ...on("Servers and folders"), hidden: true },
    channels: { ...on("Channels and direct messages"), hidden: true },
    messages: { ...on("Messages that ping you, and the line above new ones"), hidden: true },
    pulse: { ...on("Pulse three times when a new ping arrives"), hidden: true },
    pingColor: { type: OptionType.STRING, description: "Color for pings", default: "", onChange: change, hidden: true },
    newColor: { type: OptionType.STRING, description: "Color for unread. Empty uses your theme's", default: "", onChange: change, hidden: true }
});

/** The choices with a sample. It's on the plugin's own page and in Personalize */
export function PingOptions() {
    const s = settings.use() as any;
    const [open, setOpen] = useState("");
    const demo = (name: string, state: "ping" | "new" | "") => ({ className: `lunar-ll-${name}`, ...state === "ping" ? { "data-lunar-ping": "3" } : state ? { "data-lunar-new": "" } : {} });
    const color = (key: "pingColor" | "newColor", label: string, about: string, usual: string) => (
        <ColorField
            label={label} about={about} value={s[key] || usual} open={open === key} onOpen={o => setOpen(o ? key : "")}
            live={hex => { for (const el of document.querySelectorAll<HTMLElement>(".lunar-ll")) el.style.setProperty(key === "pingColor" ? "--lunar-ping" : "--lunar-new", hex); }}
            set={hex => { for (const el of document.querySelectorAll<HTMLElement>(".lunar-ll")) el.removeAttribute("style"); settings.store[key] = hex; }}
            reset={() => { settings.store[key] = ""; }}
        />
    );
    return (
        <div className="lunar-stack">
            <div className="lunar-ll" aria-hidden="true">
                <div className="lunar-ll-rail">{(["ping", "new", ""] as const).map(k => <div key={k} {...demo("server", k)}><i className="lunar-ll-pill" /><b><Motif name={{ ping: "bunny", new: "moon", "": "cloud" }[k]} size={20} /></b>{k === "ping" && <u className="lunar-ll-badge">3</u>}</div>)}</div>
                <div className="lunar-ll-list">
                    <div {...demo("row", "ping")}><span># announcements</span><u className="lunar-ll-badge">3</u></div>
                    <div {...demo("row", "new")}><span># general</span></div>
                    <div {...demo("row", "")}><span># pictures</span></div>
                </div>
                <div className="lunar-ll-chat"><p>nothing special here</p><div className="lunar-ll-line"><span>NEW</span></div><p className="lunar-ll-message"><mark>@you</mark> come look at this</p></div>
            </div>
            {([["loud", "Fill the whole row"], ["servers", "Servers and folders"], ["channels", "Channels and DMs"], ["messages", "Messages that ping you"], ["pulse", "Pulse when a ping arrives"]] as const).map(([key, title]) => (
                <FormSwitch key={key} title={title} description={{ loud: "Off shows a colored edge and bold name only", servers: "A ring and a taller marker", channels: "Muted ones stay quiet", messages: "And the line above new messages", pulse: "Three times, then it stays still. Never in calm mode" }[key]} value={s[key]} hideBorder onChange={v => { settings.store[key] = v; }} />
            ))}
            {color("pingColor", "Pings", "Someone mentioned or messaged you", RED)}
            {color("newColor", "Unread", s.newColor ? "New messages without a ping" : "New messages without a ping · theme's own", currentTheme()?.accent[0] ?? "#c7d2fe")}
        </div>
    );
}

let running = false;
let watcher: MutationObserver | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
/** Pings each row had before, to know which ones just went up */
let before = new Map<string, number>();
let settled = false;

function apply() {
    const s = settings.store, hex = (v: string) => /^#[\da-f]{6}$/i.test(v) ? v : "";
    for (const key of ["loud", "servers", "channels", "messages"] as const) setFlag(`ping-${key}`, running && s[key]);
    const ping = hex(s.pingColor) || RED;
    setVar("--lunar-ping", running ? ping : null);
    setVar("--lunar-ping-text", running ? textOn(ping) : null);
    setVar("--lunar-new", running && hex(s.newColor) || null);
}

type State = [pings: number, unread: boolean];
const none: State = [0, false];

function channelState(id: string): State {
    const channel = ChannelStore.getChannel(id) as any;
    // Categories are in the same list
    if (!channel || channel.type === 4) return none;
    const pings = ReadStateStore.getMentionCount(id) || 0;
    if (pings || !ReadStateStore.hasUnread(id)) return [pings, false];
    if (UserGuildSettingsStore.isGuildOrCategoryOrChannelMuted(channel.guild_id ?? null, id)) return none;
    // Discord's own rule. It knows about servers set to only count pings
    return [0, channel.guild_id ? GuildReadStateStore.shouldCountChannelUnread(channel, 0) !== false : true];
}
const guildState = (id: string): State => [GuildReadStateStore.getMentionCount(id) || 0, GuildReadStateStore.hasUnread(id)];

function serverState(id: string): State {
    if (GuildStore.getGuild(id)) return guildState(id);
    if (ChannelStore.getChannel(id)) return channelState(id);
    const folder = SortedGuildStore.getGuildFolders().find(f => `${(f as any).folderId}` === id) as any;
    return folder ? folder.guildIds.map(guildState).reduce((a: State, b: State) => [a[0] + b[0], a[1] || b[1]], none) : none;
}

/** Discord decides what's unread. This only writes it on the rows, so the stylesheet can find them */
function mark() {
    timer = undefined;
    if (!running) return;
    // The lists can't be seen while settings cover them
    if (hasFlag("settings-open")) return void (timer = setTimeout(mark, 1500));
    const now = new Map<string, number>();
    for (const el of document.querySelectorAll<HTMLElement>('[data-list-item-id^="guildsnav___"], [data-list-item-id^="channels___"], [data-list-item-id^="private-channels-uid"]')) {
        const key = el.dataset.listItemId!, id = key.slice(key.lastIndexOf("___") + 3);
        const row = key.startsWith("guildsnav") ? el.closest<HTMLElement>('[class*="listItem_"]') : key.startsWith("channels") ? el : el.closest<HTMLElement>("li") ?? el;
        if (!row || !/^\d+$/.test(id)) continue;
        let [pings, unread] = none;
        try {
            [pings, unread] = key.startsWith("guildsnav") ? serverState(id) : channelState(id);
        } catch { /* That chat went away a moment ago */ }
        now.set(key, pings);
        pings ? row.dataset.lunarPing !== `${pings}` && (row.dataset.lunarPing = `${pings}`) : delete row.dataset.lunarPing;
        row.toggleAttribute("data-lunar-new", unread && !pings);
        if (settled && settings.store.pulse && pings > (before.get(key) ?? (before.size ? pings : 0))) {
            row.removeAttribute("data-lunar-fresh");
            void row.offsetWidth;
            row.setAttribute("data-lunar-fresh", "");
            setTimeout(() => row.removeAttribute("data-lunar-fresh"), 3000);
        }
    }
    // Rows that scrolled away keep their number, so they don't pulse again when they come back
    before = new Map([...before, ...now]);
}
const soon = () => { timer ??= setTimeout(mark, 400); };
const stores = () => [ReadStateStore, GuildReadStateStore, UserGuildSettingsStore, SortedGuildStore] as any[];

export default definePlugin({
    name: "LoudPings",
    hidden: true,
    description: "Makes pings, unread channels and unread servers hard to miss. Muted ones stay quiet, and you choose the colors",
    tags: ["Notifications", "Appearance"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        running = true;
        apply();
        for (const store of stores()) store?.addChangeListener?.(soon);
        watcher = new MutationObserver(soon);
        watcher.observe(document.getElementById("app-mount") ?? document.body, { childList: true, subtree: true });
        mark();
        // What was waiting before Discord opened doesn't all pulse at once
        setTimeout(() => { settled = true; }, 8000);
    },

    stop() {
        running = settled = false;
        for (const store of stores()) store?.removeChangeListener?.(soon);
        watcher?.disconnect();
        watcher = undefined;
        clearTimeout(timer);
        timer = undefined;
        before.clear();
        apply();
        for (const el of document.querySelectorAll<HTMLElement>("[data-lunar-ping], [data-lunar-new], [data-lunar-fresh]")) for (const name of ["ping", "new", "fresh"]) if (!el.closest(".lunar-ll")) el.removeAttribute(`data-lunar-${name}`);
    }
});
