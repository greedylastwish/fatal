/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import { definePluginSettings } from "@api/Settings";
import { managedStyleRootNode } from "@api/Styles";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin, { OptionType } from "@utils/types";
import { ChannelStore, GuildStore, Menu, showToast, useReducer } from "@webpack/common";

const settings = definePluginSettings({ hidden: { type: OptionType.CUSTOM, default: [] as string[], onChange: () => draw() } });
let style: HTMLStyleElement | undefined;
let showing = false;

function draw() {
    const ids = settings.store.hidden.filter(id => /^\d{5,25}$/.test(id));
    if (!style || !ids.length) return void style?.remove();
    const rows = ids.map(id => `[data-list-item-id="channels___${id}"]`).join(", ");
    style.textContent = showing ? `li:has(:is(${rows})) { opacity: 0.45; }` : `li:has(:is(${rows})) { display: none !important; }`;
    if (!style.isConnected) managedStyleRootNode.append(style);
}
function toggle(id: string) {
    const { hidden } = settings.store, had = hidden.includes(id);
    settings.store.hidden = had ? hidden.filter(x => x !== id) : [...hidden, id];
    showToast({ text: had ? "It's back in the list" : "Hidden for you only. Bring it back from the moon in your server list", variant: "success" });
}
const menu: NavContextMenuPatchCallback = (children, { channel }) => {
    if (!channel?.guild_id) return;
    children.push(<Menu.MenuItem id="lunar-hide-channel" key="lunar-hide-channel" label={settings.store.hidden.includes(channel.id) ? "Show in my list" : "Hide from my list"} action={() => toggle(channel.id)} />);
};

function Panel() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const { hidden } = settings.use(["hidden"]);
    if (!hidden.length) return <p className="lunar-empty">Nothing hidden. Right-click a channel and choose Hide from my list.</p>;
    return (
        <div className="lunar-stack">
            <div><button className="lunar-chip" aria-pressed={showing} onClick={() => { showing = !showing; draw(); refresh(); }}>{showing ? "Showing hidden channels" : "Show them for now"}</button></div>
            {hidden.map(id => {
                const c = ChannelStore.getChannel(id);
                return <div key={id} className="lunar-line"><div>{c ? `#${c.name}` : "A channel you can't see now"}<br /><small>{c && GuildStore.getGuild(c.guild_id)?.name}</small></div><button className="lunar-chip" onClick={() => toggle(id)}>Bring back</button></div>;
            })}
        </div>
    );
}

export default definePlugin({
    name: "HideChannels",
    description: "Right-click a channel to hide it from your own list. Nobody else sees a difference, and pings still reach you",
    tags: ["Servers", "Organisation"],
    authors: [{ name: "Fatal", id: 0n }],
    settings,
    contextMenus: { "channel-context": menu, "thread-context": menu },

    start() {
        style = document.createElement("style");
        draw();
        addPanel({ id: "hidden", icon: "hidden", name: "Hidden channels", Component: Panel });
    },
    stop() {
        style?.remove();
        style = undefined;
        removePanel("hidden");
    }
});
