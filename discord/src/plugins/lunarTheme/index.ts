/*
 * Fatal for Desktop, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { definePluginSettings } from "@api/Settings";
import { setFlag, whenPlain } from "@utils/lunarRoot";
import definePlugin, { OptionType, PluginNative } from "@utils/types";

const Native = VencordNative.pluginHelpers.LunarTheme as PluginNative<typeof import("./native")>;

const toggle = (description: string) => ({ type: OptionType.BOOLEAN as const, description, default: true, onChange: () => apply() });

const settings = definePluginSettings({
    menus: toggle("Rounder menus and windows that pop open"),
    chat: toggle("Rounder images, embeds, code blocks, replies and reactions"),
    scrollbars: toggle("Accent colored scrollbars"),
    appIcon: {
        type: OptionType.BOOLEAN,
        description: "Use the Fatal icon for Discord in the taskbar",
        default: true,
        restartNeeded: true
    },
    report: {
        type: OptionType.BOOLEAN,
        description: "Save a layout report next to Fatal's settings, to help fix styling. It lists the names of page elements, never messages, usernames or IDs, and is never sent anywhere",
        default: false
    }
});

const OPTIONS = ["menus", "chat", "scrollbars"] as const;
let running = false;
let chatReported = false;
let timer: ReturnType<typeof setTimeout> | undefined;

function apply() {
    for (const option of OPTIONS) setFlag(`theme-${option}`, running && settings.store[option]);
}

/** Describes an element's structure without any of its text or attribute values that could identify someone */
function describe(el: Element, depth: number): any {
    const id = el.getAttribute("data-list-item-id");
    return {
        tag: el.tagName.toLowerCase(),
        class: el.getAttribute("class") ?? undefined,
        role: el.getAttribute("role") ?? undefined,
        item: id?.split("___")[0].replace(/\d+/g, "#"),
        attributes: el.getAttributeNames().filter(n => n.startsWith("aria-") || n.startsWith("data-")),
        size: [el.clientWidth, el.clientHeight],
        children: depth ? [...el.children].slice(0, 5).map(c => describe(c, depth - 1)) : el.children.length
    };
}

function report() {
    const find: Record<string, string> = {
        servers: "nav [data-list-item-id^=guildsnav___]:not([aria-expanded])",
        folder: "nav [data-list-item-id^=guildsnav___][aria-expanded]",
        dm: "[data-list-item-id^=private-channels]",
        channel: "[data-list-item-id^=channels___]",
        member: "[data-list-item-id^=members-]",
        message: "li[id^=chat-messages-]",
        chatBox: "form [role=textbox]",
        panel: "section[aria-label]",
        folderInner: "[class*=folderButtonInner_] > *",
        settingsItem: "[data-settings-sidebar-item]",
        friend: "[class*=peopleListItem_]",
        serverPopup: ".lunar-server",
        callButtons: "[class*=toolbar_] [role=button]"
    };
    const found: Record<string, any> = {};
    for (const [name, selector] of Object.entries(find)) {
        let el = document.querySelector(selector);
        for (let i = 0; el?.parentElement && i < 3; i++) el = el.parentElement;
        found[name] = el ? describe(el, 7) : null;
    }
    last = { ...last, ...found };
    Native.saveReport(JSON.stringify(last, null, 1));
}

/** The shape of the first profile you open, so its cards and buttons can be matched to the right parts. No names, text or colors */
let last: Record<string, any> = {}, profileSeen = false, pickerSeen = false;
function onClick() {
    if (profileSeen && pickerSeen) return void document.removeEventListener("click", onClick, true);
    // The same for the sticker picker, once
    if (!pickerSeen) setTimeout(() => {
        const box = document.querySelector<HTMLElement>("#sticker-picker-tab-panel");
        if (!box || pickerSeen) return;
        pickerSeen = true;
        Native.saveReport(JSON.stringify(last = { ...last, stickers: describe(box, 12) }, null, 1));
    }, 1500);
    if (profileSeen) return;
    setTimeout(() => {
        const el = document.querySelector<HTMLElement>(".custom-user-profile-theme");
        if (!el || profileSeen) return;
        profileSeen = true;
        Native.saveReport(JSON.stringify(last = { ...last, profile: { ...describe(el, 14), set: [...el.style] } }, null, 1));
    }, 1500);
}

let forgetPlain: (() => void) | undefined;
export default definePlugin({
    name: "LunarTheme",
    hidden: true,
    required: true,
    description: "Rounder menus, images and reactions, themed scrollbars and Fatal's taskbar icon",
    tags: ["Appearance", "Customisation"],
    authors: [{ name: "Fatal", id: 0n }],
    enabledByDefault: true,
    settings,

    flux: {
        // The first report is usually from the friends page, so take one more in a chat
        CHANNEL_SELECT({ channelId }: any) {
            if (!channelId || chatReported || !settings.store.report) return;
            chatReported = true;
            setTimeout(report, 5000);
        }
    },

    start() {
        running = true;
        forgetPlain = whenPlain(on => { running = !on; apply(); });
        apply();
        if (settings.store.report) {
            timer = setTimeout(report, 25_000);
            document.addEventListener("click", onClick, true);
        }
    },

    stop() {
        forgetPlain?.();
        running = false;
        apply();
        clearTimeout(timer);
        document.removeEventListener("click", onClick, true);
    }
});
