/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { definePluginSettings } from "@api/Settings";
import { hasFlag, setFlag } from "@utils/lunarRoot";
import { matchesShortcut } from "@utils/shortcut";
import definePlugin, { OptionType } from "@utils/types";
import { showToast } from "@webpack/common";

const settings = definePluginSettings({
    shortcut: {
        type: OptionType.STRING,
        description: "Keyboard shortcut, such as Ctrl+Alt+F",
        default: "Ctrl+Alt+F"
    },
    keepServers: {
        type: OptionType.BOOLEAN,
        description: "Leave the server list visible",
        default: false,
        onChange: () => setFlag("focus-servers", settings.store.keepServers)
    }
});

export function toggleFocusMode() {
    const on = !hasFlag("focus");
    setFlag("focus", on);
    setFlag("focus-servers", settings.store.keepServers);
    showToast({ text: on ? `Focus mode is on. Press ${settings.store.shortcut} to leave` : "Focus mode is off", variant: "success" });
}

function onKeyDown(e: KeyboardEvent) {
    if (!matchesShortcut(e, settings.store.shortcut)) return;
    e.preventDefault();
    toggleFocusMode();
}

export default definePlugin({
    name: "FocusMode",
    description: "Hides the server, channel and member lists so only the chat is left",
    tags: ["Appearance", "Shortcuts"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        document.addEventListener("keydown", onKeyDown);
    },

    stop() {
        document.removeEventListener("keydown", onKeyDown);
        setFlag("focus", false);
    }
});
