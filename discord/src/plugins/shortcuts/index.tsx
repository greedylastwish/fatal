/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { Picker } from "@components/lunar/picker";
import { commands } from "@plugins/lunarPalette";
import definePlugin, { OptionType } from "@utils/types";
import { showToast, useState } from "@webpack/common";

interface Shortcut { keys: string; run: string; }

/** Turns a key press into text such as Ctrl+Shift+K, or nothing while only Ctrl and friends are down */
function keysOf(e: any) {
    if (["Control", "Shift", "Alt", "Meta"].includes(e.key)) return;
    const key = /^Key([A-Z])$/.exec(e.code)?.[1] ?? /^Digit(\d)$/.exec(e.code)?.[1] ?? (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key);
    return [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", key].filter(Boolean).join("+");
}
/** Ones Discord, Windows or typing need */
const TAKEN = new Set(["Ctrl+C", "Ctrl+V", "Ctrl+X", "Ctrl+Z", "Ctrl+Y", "Ctrl+A", "Ctrl+B", "Ctrl+I", "Ctrl+U", "Ctrl+K", "Ctrl+F", "Alt+F4", "Ctrl+R"]);
const allowed = (keys: string) => /^F([1-9]|1[0-2])$/.test(keys) || /(Ctrl|Alt)\+/.test(keys);

function Editor() {
    const { list } = settings.use(["list"]);
    const [recording, setRecording] = useState(-1);
    const all = commands();
    const put = (next: Shortcut[]) => { settings.store.list = next; };
    return (
        <div className="lunar-stack">
            {!list.length && <p className="lunar-empty">No shortcuts yet. Add one, pick what it does, then press the keys.</p>}
            {list.map((s, i) => {
                const twice = !!s.keys && list.some((x, k) => k !== i && x.keys === s.keys);
                return (
                    <div key={i} className="lunar-stack">
                        <div className="lunar-line">
                            <div><Picker label="What it does" options={all.map(c => ({ label: c.name, value: c.name }))} value={s.run} set={v => put(list.map((x, k) => k === i ? { ...x, run: v } : x))} /></div>
                            <button
                                className="lunar-chip" aria-pressed={recording === i} onClick={() => setRecording(recording === i ? -1 : i)} onBlur={() => setRecording(-1)}
                                onKeyDown={e => {
                                    if (recording !== i || e.key === "Tab") return;
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (e.key === "Escape") return setRecording(-1);
                                    const keys = keysOf(e);
                                    if (!keys) return;
                                    if (!allowed(keys)) return showToast({ text: "Start with Ctrl or Alt, or use a key from F1 to F12", variant: "critical" });
                                    if (TAKEN.has(keys)) return showToast({ text: `${keys} is already used by Discord or Windows`, variant: "critical" });
                                    put(list.map((x, k) => k === i ? { ...x, keys } : x));
                                    setRecording(-1);
                                }}
                            >{recording === i ? "Press the keys…" : s.keys || "Set keys"}</button>
                            <button className="lunar-x" aria-label="Remove this shortcut" onClick={() => put(list.filter((_, k) => k !== i))}>✕</button>
                        </div>
                        {twice && <small>Another shortcut uses the same keys. Only the first one runs.</small>}
                    </div>
                );
            })}
            <div><button className="lunar-button" onClick={() => put([...list, { keys: "", run: all[0].name }])}>Add a shortcut</button></div>
        </div>
    );
}

const settings = definePluginSettings({
    editor: { type: OptionType.COMPONENT, component: Editor },
    list: { type: OptionType.CUSTOM, default: [] as Shortcut[] }
});

function onKey(e: KeyboardEvent) {
    // AltGr counts as Ctrl+Alt and types symbols on some keyboards
    if (!settings.store.list.length || e.repeat || e.getModifierState("AltGraph") || !(e.ctrlKey || e.altKey || /^F\d/.test(e.key))) return;
    const keys = keysOf(e), found = keys && settings.store.list.find(s => s.keys === keys);
    const command = found && commands().find(c => c.name === found.run);
    if (!command) return;
    e.preventDefault();
    e.stopPropagation();
    command.run();
}

export default definePlugin({
    name: "CustomShortcuts",
    description: "Your own keyboard shortcuts for anything in Fatal's command menu, such as marking all as read, changing themes or focus mode",
    tags: ["Shortcuts", "Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    settings,
    start: () => document.addEventListener("keydown", onKey, true),
    stop: () => document.removeEventListener("keydown", onKey, true)
});
