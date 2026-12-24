/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Sofia Lima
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
import { openPrivateChannel } from "@utils/discord";
import definePlugin, { OptionType } from "@utils/types";
import { findStoreLazy } from "@webpack";
import { GuildStore, IconUtils, Popout, PresenceStore, React, RelationshipStore, Tooltip, useRef, UserStore, useState, useStateFromStores } from "@webpack/common";

const enum IndicatorType {
    SERVER = 1 << 0,
    FRIEND = 1 << 1,
    BOTH = SERVER | FRIEND,
}

const UserGuildJoinRequestStore = findStoreLazy("UserGuildJoinRequestStore");

const settings = definePluginSettings({
    mode: {
        description: "Mode",
        type: OptionType.SELECT,
        options: [
            { label: "Only online friend count", value: IndicatorType.FRIEND, default: true },
            { label: "Only server count", value: IndicatorType.SERVER },
            { label: "Both server and online friend counts", value: IndicatorType.BOTH },
        ]
    }
});

const STATUSES = [
    ["online", "Online", "var(--status-online, #3ba55d)"],
    ["idle", "Idle", "var(--status-idle, #f0b232)"],
    ["dnd", "Do Not Disturb", "var(--status-dnd, #f23f42)"],
    ["streaming", "Streaming", "var(--status-streaming, #593695)"]
] as const;

const VERBS: Record<number, string> = { 0: "Playing", 1: "Streaming", 2: "Listening to", 3: "Watching", 5: "Competing in" };

function activityOf(id: string) {
    const activities = PresenceStore.getActivities(id) ?? [];
    const playing = activities.find(a => a.type !== 4);
    if (playing) return `${VERBS[playing.type] ?? ""} ${playing.name}`.trim();
    return activities.find(a => a.type === 4)?.state ?? "";
}

/** Changes only when someone's status does, so the list doesn't redraw for every activity update */
const onlineFriends = () => RelationshipStore.getFriendIDs()
    .map(id => `${id}:${PresenceStore.getStatus(id) ?? "offline"}`)
    .filter(x => !x.endsWith(":offline") && !x.endsWith(":invisible"))
    .join(",");

function FriendsPopup({ close }: { close(): void; }) {
    const online = useStateFromStores([RelationshipStore, PresenceStore], onlineFriends);
    const friends = online ? online.split(",").map(x => x.split(":")) : [];

    return (
        <div className="lunar-popup lunar-friends">
            <div className="lunar-popup-title">{friends.length} {friends.length === 1 ? "friend" : "friends"} online</div>
            <div className="lunar-friends-list">
                {!friends.length && <div className="lunar-friends-empty">Nobody's around right now.</div>}
                {STATUSES.map(([status, label, color]) => {
                    const users = friends
                        .filter(f => f[1] === status)
                        .map(f => UserStore.getUser(f[0]))
                        .filter(Boolean)
                        .map(user => ({ user, name: RelationshipStore.getNickname(user.id) || (user as any).globalName || user.username }))
                        .sort((a, b) => a.name.localeCompare(b.name));

                    return !!users.length && (
                        <React.Fragment key={status}>
                            <div className="lunar-friends-group">{label} · {users.length}</div>
                            {users.map(({ user, name }) => {
                                const open = () => {
                                    close();
                                    openPrivateChannel(user.id);
                                };
                                return (
                                    <div
                                        key={user.id}
                                        className="lunar-row"
                                        role="button"
                                        tabIndex={0}
                                        title={`Message ${name}`}
                                        onClick={open}
                                        onKeyDown={e => { if (e.key === "Enter") open(); }}
                                    >
                                        <div className="lunar-friends-face">
                                            <img src={IconUtils.getUserAvatarURL(user, false, 64)} alt="" />
                                            <i style={{ background: color }} />
                                        </div>
                                        <div className="lunar-friends-text">
                                            <strong>{name}</strong>
                                            <small>{activityOf(user.id)}</small>
                                        </div>
                                    </div>
                                );
                            })}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
}

function FriendsIndicator() {
    const ref = useRef<HTMLButtonElement>(null);
    const [show, setShow] = useState(false);
    const online = useStateFromStores([RelationshipStore, PresenceStore], onlineFriends);
    const count = online ? online.split(",").length : 0;
    const label = `${count} ${count === 1 ? "friend" : "friends"} online`;

    return (
        <Popout
            position="right"
            align="top"
            spacing={12}
            shouldShow={show}
            onRequestClose={() => setShow(false)}
            targetElementRef={ref}
            renderPopout={() => (
                <ErrorBoundary noop>
                    <FriendsPopup close={() => setShow(false)} />
                </ErrorBoundary>
            )}
        >
            {() => (
                <Tooltip text={label} position="right" shouldShow={!show}>
                    {props => (
                        <button
                            {...props}
                            ref={ref}
                            className="lunar-tile lunar-count"
                            aria-label={`${label}. Show who`}
                            aria-haspopup="dialog"
                            onClick={() => setShow(v => !v)}
                        >
                            <i /><span>{count}</span>
                        </button>
                    )}
                </Tooltip>
            )}
        </Popout>
    );
}

function ServersIndicator() {
    const guildCount = useStateFromStores([GuildStore, UserGuildJoinRequestStore], () => {
        const guildJoinRequests: string[] = UserGuildJoinRequestStore.computeGuildIds();
        const guilds = GuildStore.getGuilds();

        // Filter only pending guild join requests
        return GuildStore.getGuildCount() + guildJoinRequests.filter(id => guilds[id] == null).length;
    });

    return (
        <Tooltip text={`${guildCount} servers`} position="right">
            {props => (
                <div {...props} className="lunar-tile lunar-count" style={{ cursor: "default" }}>
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
                        <path d="M4 3h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm0 10h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z" />
                    </svg>
                    <span>{guildCount}</span>
                </div>
            )}
        </Tooltip>
    );
}

export default definePlugin({
    name: "ServerListIndicators",
    description: "Add online friend count or server count in the server list",
    tags: ["Servers", "Appearance"],
    authors: [Devs.Rini],
    dependencies: ["ServerListAPI"],
    settings,

    renderIndicator: () => {
        const { mode } = settings.store;
        return <ErrorBoundary noop>
            <div>
                {!!(mode & IndicatorType.FRIEND) && <FriendsIndicator />}
                {!!(mode & IndicatorType.SERVER) && <ServersIndicator />}
            </div>
        </ErrorBoundary>;
    },

    start() {
        addServerListElement(ServerListRenderPosition.Above, this.renderIndicator);
    },

    stop() {
        removeServerListElement(ServerListRenderPosition.Above, this.renderIndicator);
    }
});
