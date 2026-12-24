/*
 * Vencord, a modification for Discord's desktop app
 * Changed for Fatal: DMs, a shortcut and a result message
 * Copyright (c) 2022 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import "./style.css";
import "@utils/lunarRoot";

import { addServerListElement, removeServerListElement, ServerListRenderPosition } from "@api/ServerList";
import { definePluginSettings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { Devs } from "@utils/constants";
import { matchesShortcut } from "@utils/shortcut";
import definePlugin, { OptionType } from "@utils/types";
import { ActiveJoinedThreadsStore, ChannelStore, FluxDispatcher, GuildChannelStore, GuildReadStateStore, GuildStore, ReadStateStore, showToast, Tooltip, useEffect, useState, useStateFromStores } from "@webpack/common";

const settings = definePluginSettings({
    includeDms: {
        type: OptionType.BOOLEAN,
        description: "Also mark DMs and group chats as read",
        default: true
    },
    shortcut: {
        type: OptionType.STRING,
        description: "Keyboard shortcut while Discord is focused, such as Ctrl+Alt+R. Leave empty for none",
        default: "Ctrl+Alt+R"
    }
});

export function readAll() {
    const ids = new Set<string>();

    for (const guild of Object.values(GuildStore.getGuilds())) {
        const { SELECTABLE, VOCAL } = GuildChannelStore.getChannels(guild.id);
        const threads = Object.values(ActiveJoinedThreadsStore.getActiveJoinedThreadsForGuild(guild.id))
            .flatMap(threadChannels => Object.values(threadChannels));

        for (const { channel } of [...SELECTABLE, ...VOCAL, ...threads] as { channel: { id: string; }; }[])
            ids.add(channel.id);
    }

    if (settings.store.includeDms)
        for (const channel of ChannelStore.getSortedPrivateChannels()) ids.add(channel.id);

    const channels = [...ids]
        .filter(id => ReadStateStore.hasUnread(id))
        .map(id => ({ channelId: id, messageId: ReadStateStore.lastMessageId(id), readStateType: 0 }));

    if (channels.length)
        FluxDispatcher.dispatch({ type: "BULK_ACK", context: "APP", channels });

    showToast({
        text: channels.length ? `Marked ${channels.length} ${channels.length === 1 ? "channel" : "channels"} as read` : "Nothing unread",
        variant: "success"
    });
}

function onKeyDown(e: KeyboardEvent) {
    if (!matchesShortcut(e, settings.store.shortcut)) return;
    e.preventDefault();
    readAll();
}

function ReadAllButton() {
    const [done, setDone] = useState(false);
    const unread = useStateFromStores([GuildReadStateStore], () => GuildReadStateStore.hasAnyUnread());

    useEffect(() => {
        if (!done) return;
        const id = setTimeout(() => setDone(false), 1400);
        return () => clearTimeout(id);
    }, [done]);

    return (
        <Tooltip text="Mark everything as read" position="right">
            {props => (
                <button
                    {...props}
                    className={`lunar-tile lunar-read-all${done ? " lunar-read-all-done" : unread ? " lunar-read-all-unread" : ""}`}
                    aria-label="Mark everything as read"
                    onClick={() => {
                        readAll();
                        setDone(true);
                    }}
                >
                    <span>{done ? "Done" : "Read all"}</span>
                </button>
            )}
        </Tooltip>
    );
}

export default definePlugin({
    name: "ReadAllNotificationsButton",
    description: "Marks every server and DM as read with one button or shortcut",
    tags: ["Notifications", "Shortcuts"],
    authors: [Devs.kemo],
    dependencies: ["ServerListAPI"],
    enabledByDefault: true,
    settings,

    renderReadAllButton: ErrorBoundary.wrap(ReadAllButton, { noop: true }),

    start() {
        addServerListElement(ServerListRenderPosition.Above, this.renderReadAllButton);
        document.addEventListener("keydown", onKeyDown);
    },

    stop() {
        removeServerListElement(ServerListRenderPosition.Above, this.renderReadAllButton);
        document.removeEventListener("keydown", onKeyDown);
    }
});
