/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { showIn } from "@utils/lunarScroll";
import { openNotificationLogModal } from "@api/Notifications/notificationLog";
import { isPluginEnabled, plugins } from "@api/PluginManager";
import { definePluginSettings, Settings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { openPluginModal } from "@components/settings/tabs/plugins/PluginModal";
import { freeNow } from "@plugins/lunarBoost";
import { toggleFocusMode } from "@plugins/focusMode";
import { readAll } from "@plugins/readAllNotificationsButton";
import { copyWithToast } from "@utils/discord";
import { relaunch } from "@utils/native";
import "@utils/lunarRoot";
import { LunarIcon } from "@components/lunar/icons";
import { choose } from "@plugins/lunarThemes/library";
import { byId } from "@plugins/lunarThemes/themes";
import { matchesShortcut } from "@utils/shortcut";
import { openFatal } from "@components/lunar/window";
import definePlugin, { OptionType } from "@utils/types";
import { Modal, openModal, showToast, useEffect, useMemo, useRef, useState } from "@webpack/common";

const settings = definePluginSettings({
    shortcut: {
        type: OptionType.STRING,
        description: "Keyboard shortcut, such as Ctrl+Shift+E",
        default: "Ctrl+Shift+E"
    }
});

export interface Command {
    icon: string;
    name: string;
    hint?: string;
    plugin?: string;
    run(): void;
}

const page = (key: string) => () => openFatal(key);

const COMMANDS: Command[] = [
    { icon: "gear", name: "Open Fatal", hint: "Themes, plugins and everything else", run: () => openFatal() },
    { icon: "check", name: "Mark everything as read", plugin: "ReadAllNotificationsButton", run: readAll },
    {
        icon: "broom", name: "Free memory", plugin: "LunarBoost",
        run: () => freeNow()
            .then(mb => showToast({ text: mb ? `Freed ${mb} MB` : "Nothing left to free right now", variant: "success" }))
            .catch(() => showToast({ text: "Couldn't free memory", variant: "critical" }))
    },
    { icon: "archive", name: "Open the message archive", plugin: "MessageArchive", run: page("lunar_archive") },
    { icon: "chart", name: "See your stats", plugin: "YourStats", run: page("lunar_stats") },
    { icon: "target", name: "Toggle focus mode", plugin: "FocusMode", run: toggleFocusMode },
    { icon: "bell", name: "Open the notification log", run: openNotificationLogModal },
    { icon: "puzzle", name: "Open plugins", run: page("vencord_plugins") },
    { icon: "palette", name: "Change theme", plugin: "LunarThemes", run: page("lunar_themes") },
    { icon: "code", name: "Import CSS", run: page("vencord_themes") },
    { icon: "code", name: "Edit QuickCSS", run: () => VencordNative.quickCss.openEditor() },
    { icon: "link", name: "Copy a link to this channel", run: () => copyWithToast(`https://discord.com${location.pathname}`) },
    { icon: "undo", name: "Turn all cursor effects off or on", plugin: "LunarPersonal", run: () => { const s = Settings.plugins.LunarPersonal as any; s.noCursor = !s.noCursor; } },
    { icon: "star", name: "Next favorite theme", plugin: "LunarThemes", run: nextFavorite },
    { icon: "calm", name: "Calm mode on or off", plugin: "LunarPersonal", run: () => { const s = Settings.plugins.LunarPersonal as any; s.calm = !s.calm; } },
    { icon: "brush", name: "Personalize", plugin: "LunarPersonal", run: page("lunar_personal") },
    { icon: "refresh", name: "Restart Discord", run: relaunch }
];
/** The ones whose plugin is on */
export const commands = () => COMMANDS.filter(c => !c.plugin || isPluginEnabled(c.plugin));

function nextFavorite() {
    const s = Settings.plugins.LunarThemes as any, stars: string[] = s.stars ?? [];
    if (!stars.length) return showToast({ text: "Star some themes first, on the Themes page", variant: "critical" });
    choose(s, byId(stars[(stars.indexOf(s.theme) + 1) % stars.length]));
}

function Palette({ onClose }: { onClose(): void; }) {
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState(0);
    const list = useRef<HTMLDivElement>(null);

    const found = useMemo(() => {
        const q = query.trim().toLowerCase();
        const fitting = commands().filter(c => c.name.toLowerCase().includes(q));
        if (!q) return fitting;

        const settingsFor = Object.values(plugins)
            .filter(p => !p.hidden && !p.required && p.name.toLowerCase().includes(q.replaceAll(" ", "")))
            .slice(0, 12)
            .map((p): Command => ({ icon: "gear", name: p.name, hint: isPluginEnabled(p.name) ? "On" : "Off", run: () => openPluginModal(p) }));
        return [...fitting, ...settingsFor];
    }, [query]);

    useEffect(() => {
        showIn(list.current?.querySelector("[aria-selected=true]"), "nearest");
    }, [selected]);

    const run = (c?: Command) => {
        if (!c) return;
        onClose();
        // Let the palette close first, so it doesn't take the next window with it
        setTimeout(c.run, 100);
    };

    return (
        <div className="lunar-palette">
            <input
                autoFocus
                placeholder="Type a command or plugin name"
                aria-label="Command"
                value={query}
                onChange={e => {
                    setQuery(e.currentTarget.value);
                    setSelected(0);
                }}
                onKeyDown={e => {
                    if (e.key === "ArrowDown") setSelected(s => Math.min(found.length - 1, s + 1));
                    else if (e.key === "ArrowUp") setSelected(s => Math.max(0, s - 1));
                    else if (e.key === "Enter") run(found[selected]);
                    else return;
                    e.preventDefault();
                }}
            />
            <div ref={list} role="listbox" aria-label="Commands">
                {found.map((c, i) => (
                    <div
                        key={c.name}
                        role="option"
                        aria-selected={i === selected}
                        onMouseMove={() => setSelected(i)}
                        onClick={() => run(c)}
                    >
                        <span><LunarIcon name={c.icon} size={20} /></span>{c.name}{c.hint && <small>{c.hint}</small>}
                    </div>
                ))}
                {!found.length && <p>Nothing matches.</p>}
            </div>
        </div>
    );
}

function openPalette() {
    openModal(props => (
        <ErrorBoundary>
            <Modal {...props} size="md" title="Fatal">
                <Palette onClose={props.onClose} />
            </Modal>
        </ErrorBoundary>
    ), { modalKey: "lunar-palette" });
}

function onKeyDown(e: KeyboardEvent) {
    if (!matchesShortcut(e, settings.store.shortcut) || document.querySelector(".lunar-palette")) return;
    e.preventDefault();
    e.stopPropagation();
    openPalette();
}

export default definePlugin({
    name: "LunarPalette",
    description: "A quick menu for Fatal. Press the shortcut, type a few letters and hit Enter",
    tags: ["Shortcuts", "Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        document.addEventListener("keydown", onKeyDown, true);
    },

    stop() {
        document.removeEventListener("keydown", onKeyDown, true);
    }
});
