/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { plugins as allPlugins } from "@api/PluginManager";
import { OptionType } from "@utils/types";
import { useEffect, useMemo, useRef, useState } from "@webpack/common";

import { LunarIcon } from "./icons";
import { jump, Place } from "./places";

/** What it's called, what it does, where it is, how to get there, and other words people might type */
export type Entry = [name: string, about: string, where: string, place: Place, words?: string];

const ways: (() => Entry[])[] = [];
/** Every page brings its own settings, so the search can't fall behind the pages */
export const addEntries = (list: () => Entry[]) => void ways.push(list);

const words = (name: string) => name.replace(/^Lunar(?=[A-Z])/, "Fatal").replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z](?!s(?![a-z]))[a-z])/g, "$1 $2");
function pluginEntries(): Entry[] {
    const list: Entry[] = [];
    for (const p of Object.values(allPlugins)) {
        if (p.hidden || p.name.endsWith("API") || p.required && !p.settings) continue;
        const place = { page: "vencord_plugins", find: p.name };
        list.push([words(p.name), p.description, "Plugins", place, `plugin ${p.name} ${p.tags?.join(" ") ?? ""}`]);
        // Ones with their own page in Personalize are listed from there
        if (/^(Lunar|CursorTrails|TypingAnimations|SeasonalDecor)/.test(p.name)) continue;
        for (const [key, o] of Object.entries(p.settings?.def ?? {}) as [string, any][])
            if (!o.hidden && o.type !== OptionType.COMPONENT && o.type !== OptionType.CUSTOM && o.description) list.push([o.displayName ?? words(key[0].toUpperCase() + key.slice(1)), o.description, `Plugins, ${words(p.name)}`, place]);
    }
    return list;
}

const SAME: Record<string, string> = { fps: "performance", lag: "performance", slow: "performance", ram: "performance", cpu: "performance", gpu: "performance", gif: "wallpaper moving", wallpaper: "background", mouse: "pointer", cursor: "pointer", avatar: "picture", colour: "color", radius: "roundness", border: "outline", opening: "intro", ads: "quest", transparent: "see-through", mute: "sounds" };

/** A word that begins with it, so "import" doesn't find "important" halfway through another word */
const starts = (text: string, part: string) => text.startsWith(part) || new RegExp(`[\\s:,/(-]${part.replace(/[^\p{L}\p{N}]/gu, "\\$&")}`, "u").test(text);

export function search(query: string, most = 40) {
    const parts = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!parts.length) return [];
    const seen = new Set<string>(), scored: [number, Entry][] = [];
    for (const e of [...ways.flatMap(w => w()), ...pluginEntries()]) {
        const name = e[0].toLowerCase(), all = `${name} ${e[1]} ${e[2]} ${e[4] ?? ""}`.toLowerCase();
        let score = 0;
        for (const part of parts) {
            const here = name.startsWith(part) ? 6 : name.split(/[\s:,-]+/).some(w => w.startsWith(part)) ? 5 : name.includes(part) ? 3 : starts(all, part) ? 2 : SAME[part]?.split(" ").some(w => starts(all, w)) ? 1 : 0;
            if (!here) { score = 0; break; }
            score += here;
        }
        const id = `${e[0]}|${e[2]}`;
        if (!score || seen.has(id)) continue;
        seen.add(id);
        // Fatal's own settings come before plugins, and shorter names before longer ones
        scored.push([score * 10 - (e[2].startsWith("Plugins") ? 8 : 0) - (e[2] === "Themes" ? 4 : 0) - e[0].length / 20, e]);
    }
    return scored.sort((a, b) => b[0] - a[0]).slice(0, most).map(s => s[1]);
}

/** Search over every setting Fatal has. Arrow keys and Enter work too */
export function Finder() {
    const [text, setText] = useState(""), [query, setQuery] = useState(""), [at, setAt] = useState(0), [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    useEffect(() => { const t = setTimeout(() => { setQuery(text); setAt(0); }, 110); return () => clearTimeout(t); }, [text]);
    useEffect(() => {
        if (!open) return;
        const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
        document.addEventListener("pointerdown", away, true);
        return () => document.removeEventListener("pointerdown", away, true);
    }, [open]);
    const hits = useMemo(() => open ? search(query) : [], [query, open]);
    const go = (e?: Entry) => {
        if (!e) return;
        setOpen(false);
        setText("");
        jump(e[3]);
    };
    return (
        <div ref={box} className="lunar-finder">
            <LunarIcon name="search" size={18} />
            <input
                type="text" role="combobox" aria-expanded={open && !!query} aria-controls="lunar-finder-list" aria-label="Search every setting" placeholder="Search every setting" spellCheck={false} value={text}
                onFocus={() => setOpen(true)} onChange={e => { setText(e.currentTarget.value); setOpen(true); }}
                onKeyDown={e => {
                    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        const next = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % (hits.length || 1);
                        setAt(next);
                        box.current?.querySelectorAll("li")[next]?.scrollIntoView({ block: "nearest" });
                    } else if (e.key === "Enter") go(hits[at]);
                    else if (e.key === "Escape" && (text || open)) { e.stopPropagation(); setText(""); setOpen(false); }
                }}
            />
            {!!text && <button aria-label="Clear" onClick={() => setText("")}><LunarIcon name="close" size={16} /></button>}
            {open && !!query.trim() && (
                <ul id="lunar-finder-list" role="listbox">
                    {hits.map((e, i) => (
                        <li key={`${e[0]}${e[2]}`} role="option" aria-selected={i === at} onMouseMove={() => i !== at && setAt(i)} onClick={() => go(e)}>
                            <div><b>{e[0]}</b><small>{e[1]}</small></div><span>{e[2]}</span>
                        </li>
                    ))}
                    {!hits.length && <li className="lunar-finder-none">Nothing for “{query.trim()}”. Try one word, such as background, outline or pings.</li>}
                </ul>
            )}
        </div>
    );
}
