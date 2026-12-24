/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { showNotification } from "@api/Notifications";
import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";
import { ChannelStore, GuildStore, NavigationRouter, SelectedChannelStore, UserStore } from "@webpack/common";

const settings = definePluginSettings({
    keywords: {
        type: OptionType.STRING,
        description: "Words or phrases to watch for, separated by commas",
        default: ""
    },
    ignoreBots: {
        type: OptionType.BOOLEAN,
        description: "Ignore messages from bots",
        default: true
    }
});

export default definePlugin({
    name: "KeywordAlerts",
    description: "Notifies you when a message contains one of your words",
    tags: ["Notifications", "Chat"],
    authors: [{ name: "Fatal", id: 0n }],
    settings,

    flux: {
        MESSAGE_CREATE({ message, optimistic }: any) {
            if (optimistic || !message?.content || !settings.store.keywords) return;

            const { author, content, channel_id, id } = message;
            if (!author || author.id === UserStore.getCurrentUser()?.id || author.bot && settings.store.ignoreBots) return;
            if (document.hasFocus() && SelectedChannelStore.getChannelId() === channel_id) return;

            const text = content.toLowerCase();
            const word = settings.store.keywords.split(",").map(w => w.trim().toLowerCase()).find(w => w && text.includes(w));
            if (!word) return;

            const channel = ChannelStore.getChannel(channel_id);
            const guild = channel?.guild_id ? GuildStore.getGuild(channel.guild_id) : null;

            showNotification({
                title: `${author.global_name ?? author.username} said "${word}"${guild ? ` in ${guild.name}` : ""}`,
                body: content.slice(0, 300),
                onClick: () => NavigationRouter.transitionTo(`/channels/${channel?.guild_id ?? "@me"}/${channel_id}/${id}`)
            });
        }
    }
});
