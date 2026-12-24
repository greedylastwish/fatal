/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";
import { useEffect, useReducer } from "@webpack/common";

const READY: [string, string, string][] = [
    ["12 hour", "h:mm A", "MMM D, h:mm A"], ["24 hour", "HH:mm", "D MMM, HH:mm"], ["With seconds", "h:mm:ss A", "MMM D, h:mm:ss A"],
    ["Full date", "ddd h:mm A", "dddd, MMMM D YYYY, h:mm A"], ["ISO", "HH:mm:ss", "YYYY-MM-DD HH:mm"], ["How long ago", "[ago]", "[ago]"]
];
const change = () => redo();

function Editor() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const s = settings.use(["today", "older"]);
    useEffect(() => {
        const timer = setInterval(refresh, 1000);
        return () => clearInterval(timer);
    }, []);
    const now = new Date(), old = new Date(now.getTime() - 9 * 86_400_000);
    return (
        <div className="lunar-stack">
            <div className="lunar-time-demo"><span><b>mira</b> <time>{write(now, s.today)}</time><br />sent just now</span><span><b>sam</b> <time>{write(old, s.older)}</time><br />sent last week</span></div>
            <div className="lunar-chips" style={{ margin: 0 }}>{READY.map(([name, today, older]) => <button key={name} className="lunar-chip" aria-pressed={s.today === today && s.older === older} onClick={() => { settings.store.today = today; settings.store.older = older; }}>{name}</button>)}</div>
            <small>Or write your own below: h or HH for hours, mm minutes, ss seconds, A for AM/PM, D day, ddd weekday, MMM month, YYYY year. Put words in [brackets]. [ago] writes how long ago it was.</small>
        </div>
    );
}

const settings = definePluginSettings({
    editor: { type: OptionType.COMPONENT, component: Editor },
    today: { type: OptionType.STRING, description: "Messages from today", default: "h:mm A", onChange: change },
    older: { type: OptionType.STRING, description: "Older messages", default: "MMM D, h:mm A", onChange: change }
});

const two = (n: number) => `${n}`.padStart(2, "0");
const names = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString([], o);
function ago(d: Date) {
    const s = Math.max(0, (Date.now() - d.getTime()) / 1000);
    for (const [unit, size] of [["y", 31_536_000], ["mo", 2_592_000], ["d", 86_400], ["h", 3600], ["min", 60]] as const) if (s >= size) return `${Math.floor(s / size)} ${unit} ago`;
    return "just now";
}
function write(d: Date, format: string) {
    const h = d.getHours();
    const parts: Record<string, () => string> = {
        YYYY: () => `${d.getFullYear()}`, YY: () => two(d.getFullYear() % 100), MMMM: () => names(d, { month: "long" }), MMM: () => names(d, { month: "short" }), MM: () => two(d.getMonth() + 1), M: () => `${d.getMonth() + 1}`,
        dddd: () => names(d, { weekday: "long" }), ddd: () => names(d, { weekday: "short" }), DD: () => two(d.getDate()), D: () => `${d.getDate()}`,
        HH: () => two(h), H: () => `${h}`, hh: () => two(h % 12 || 12), h: () => `${h % 12 || 12}`, mm: () => two(d.getMinutes()), ss: () => two(d.getSeconds()), A: () => h < 12 ? "AM" : "PM", a: () => h < 12 ? "am" : "pm"
    };
    return format.replace(/\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|M|dddd|ddd|DD|D|HH|H|hh|h|mm|ss|A|a/g, (all, words) => words === "ago" ? ago(d) : words !== undefined ? words : parts[all]());
}

/**
 * Discord writes the times itself. This only adds an attribute next to its text, and the stylesheet shows that
 * instead, so Discord's own page is never changed under its feet
 */
const PLACES = 'li[id^="chat-messages-"] time[datetime]';
let watcher: MutationObserver | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let minute: ReturnType<typeof setInterval> | undefined;

function mark(all: boolean) {
    const { today, older } = settings.store, day = new Date().toDateString();
    for (const el of document.querySelectorAll<HTMLTimeElement>(all ? PLACES : `${PLACES}:not([data-lunar-time])`)) {
        const d = new Date(el.dateTime);
        if (isNaN(d.getTime())) continue;
        // The short ones beside follow-up messages only have room for the time
        const short = /timestampVisibleOnHover|alt_/.test(el.parentElement?.className ?? "") || !!el.closest('[class*="timestampVisibleOnHover"], [class*="alt_"]');
        const text = write(d, short || d.toDateString() === day ? today : older);
        if (el.dataset.lunarTime !== text) el.dataset.lunarTime = text;
    }
}
const redo = () => { if (watcher) mark(true); };

export default definePlugin({
    name: "TimeFormat",
    description: "Write message times your way: 24 hour, with seconds, full dates or how long ago",
    tags: ["Chat", "Appearance"],
    authors: [{ name: "Fatal", id: 0n }],
    settings,

    start() {
        watcher = new MutationObserver(() => { timer ??= setTimeout(() => { timer = undefined; mark(false); }, 60); });
        watcher.observe(document.getElementById("app-mount") ?? document.body, { childList: true, subtree: true });
        mark(true);
        minute = setInterval(() => { if (!document.hidden && /\[ago\]/.test(settings.store.today + settings.store.older)) mark(true); }, 30_000);
    },
    stop() {
        watcher?.disconnect();
        watcher = undefined;
        clearTimeout(timer);
        timer = undefined;
        clearInterval(minute);
        for (const el of document.querySelectorAll<HTMLElement>("time[data-lunar-time]")) delete el.dataset.lunarTime;
    }
});
