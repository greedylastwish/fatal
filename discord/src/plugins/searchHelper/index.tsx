/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { copyToClipboard } from "@utils/clipboard";
import { addPanel, removePanel } from "@utils/lunarDock";
import definePlugin, { OptionType } from "@utils/types";
import { showToast, useState } from "@webpack/common";

const settings = definePluginSettings({ saved: { type: OptionType.CUSTOM, default: [] as string[] } });
const HAS = ["link", "embed", "file", "video", "image", "sound", "sticker", "poll"];
const quote = (s: string) => /\s/.test(s) ? `"${s.replace(/"/g, "")}"` : s;

function Panel() {
    const { saved } = settings.use(["saved"]);
    const [q, setQ] = useState({ words: "", from: "", in: "", mentions: "", after: "", before: "", has: [] as string[], pinned: false });
    const text = [
        q.words.trim(), q.from.trim() && `from: ${quote(q.from.trim())}`, q.in.trim() && `in: ${quote(q.in.trim().replace(/^#/, ""))}`, q.mentions.trim() && `mentions: ${quote(q.mentions.trim())}`,
        ...q.has.map(h => `has: ${h}`), q.after && `after: ${q.after}`, q.before && `before: ${q.before}`, q.pinned && "pinned: true"
    ].filter(Boolean).join(" ");
    const wrong = !!q.after && !!q.before && q.after >= q.before;
    const use = async (t: string) => {
        await copyToClipboard(t);
        // Discord's own search box takes it from there
        const box = document.querySelector<HTMLElement>('[class*="searchBar_"] [role="combobox"], [class*="search_"] [role="combobox"], [class*="searchBar_"] [contenteditable="true"]');
        box?.focus();
        showToast({ text: box ? "Copied. Press Ctrl+V in the search box, then Enter" : "Copied. Press Ctrl+F, then Ctrl+V and Enter", variant: "success" });
    };
    const field = (key: "words" | "from" | "in" | "mentions" | "after" | "before", label: string, hint: string, type = "text") => (
        <label><small>{label}</small><input className="lunar-input" type={type} placeholder={hint} value={q[key]} onChange={e => setQ({ ...q, [key]: e.currentTarget.value })} /></label>
    );
    return (
        <div className="lunar-stack">
            {field("words", "Words", "birthday")}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>{field("from", "From", "username")}{field("in", "In", "channel")}{field("after", "After", "", "date")}{field("before", "Before", "", "date")}</div>
            {field("mentions", "Mentions", "username")}
            <div className="lunar-chips" style={{ margin: 0 }}>
                {HAS.map(h => <button key={h} className="lunar-chip" aria-pressed={q.has.includes(h)} onClick={() => setQ({ ...q, has: q.has.includes(h) ? q.has.filter(x => x !== h) : [...q.has, h] })}>{h}</button>)}
                <button className="lunar-chip" aria-pressed={q.pinned} onClick={() => setQ({ ...q, pinned: !q.pinned })}>pinned</button>
            </div>
            {wrong && <small>After has to be earlier than Before.</small>}
            <div className="lunar-line"><button className="lunar-button lunar-button-main" disabled={!text || wrong} onClick={() => use(text)}>Copy this search</button><button className="lunar-button" disabled={!text || saved.includes(text)} onClick={() => { settings.store.saved = [text, ...saved].slice(0, 30); }}>Save</button></div>
            {saved.map(s => <div key={s} className="lunar-item"><button onClick={() => use(s)}><b>{s}</b></button><button className="lunar-x" aria-label={`Forget ${s}`} onClick={() => { settings.store.saved = saved.filter(x => x !== s); }}>✕</button></div>)}
        </div>
    );
}

export default definePlugin({
    name: "SearchHelper",
    description: "Builds Discord searches from simple boxes: who, where, when and what's attached. Saves the ones you use often",
    tags: ["Utility", "Chat"],
    authors: [{ name: "Fatal", id: 0n }],
    settings,
    start: () => addPanel({ id: "search", icon: "search", name: "Search helper", Component: Panel }),
    stop: () => removePanel("search")
});
