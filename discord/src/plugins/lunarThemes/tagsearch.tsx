/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { LunarIcon } from "@components/lunar/icons";
import { Picker } from "@components/lunar/picker";
import { useMemo, useRef, useState } from "@webpack/common";

import { countTags, DOT, factsOf, NONE, passes, Picks, SELECTORS, tagFor, tagsOf } from "./tags";
import type { Theme } from "./themes";

/** "-dark" leaves dark ones out */
export const fits = (own: string[], tags: string[]) => tags.every(t => t[0] === "-" ? !own.includes(t.slice(1)) : own.includes(t));
const plain = (t: string) => t.replace(/^-/, "");
const Dot = ({ tag }: { tag: string; }) => DOT[tag] ? <i className="lunar-tag-dot" style={{ background: DOT[tag] }} /> : null;

/** One box for both: words that are tags become chips, anything else looks through names, series and descriptions */
export function TagSearch({ all, store, tags, setTags, query, setQuery, left }: { all: Theme[]; store: any; tags: string[]; setTags(t: string[]): void; query: string; setQuery(q: string): void; left: Theme[]; }) {
    const [open, setOpen] = useState(false), [at, setAt] = useState(0);
    const input = useRef<HTMLInputElement>(null);
    const every = useMemo(() => countTags(all, store), [all.length, store.stars, store.tags]);
    // Only tags that still lead somewhere with what's picked already
    const now = useMemo(() => countTags(left, store), [left, every]);
    const not = query.trimStart().startsWith("-"), word = query.trim().replace(/^-/, "").toLowerCase();
    const found = useMemo(() => {
        if (!word) return [];
        const same = tagFor(word), score = (t: string) => t === same ? 0 : t.startsWith(word) ? 1 : t.split(" ").some(p => p.startsWith(word)) ? 2 : 9;
        return [...(not ? every : now).keys()].filter(t => score(t) < 9 && !tags.map(plain).includes(t)).sort((a, b) => score(a) - score(b) || now.get(b)! - now.get(a)!).slice(0, 7);
    }, [word, not, now, tags.join()]);

    const add = (tag: string) => { setTags([...tags.filter(t => plain(t) !== tag), not ? `-${tag}` : tag]); setQuery(""); setAt(0); input.current?.focus(); };
    const key = (e: any) => {
        if (e.key === "Backspace" && !query && tags.length) return setTags(tags.slice(0, -1));
        if (e.key === "Escape" && (query || open)) { e.stopPropagation(); e.preventDefault(); setQuery(""); return setOpen(false); }
        if (!found.length) return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setAt((at + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length); }
        else if (e.key === "Enter" || e.key === "Tab" || e.key === "," || e.key === " " && (tagFor(word) === found[0] && !found.some(t => t.startsWith(`${word} `)))) { e.preventDefault(); add(found[Math.min(at, found.length - 1)]); }
    };
    return (
        <div className="lunar-tagbox" onClick={e => e.target === e.currentTarget && input.current?.focus()}>
            <LunarIcon name="search" size={18} />
            {tags.map(t => <button key={t} className="lunar-tag" aria-pressed data-not={t[0] === "-" || undefined} aria-label={`Remove ${plain(t)}`} onClick={() => setTags(tags.filter(x => x !== t))}><Dot tag={plain(t)} />{t[0] === "-" ? `not ${plain(t)}` : t}<LunarIcon name="close" size={13} /></button>)}
            <input ref={input} type="text" role="combobox" aria-expanded={open && !!found.length} aria-label="Search themes by character, anime or tag" placeholder={tags.length ? "Add another tag" : `Search ${all.length} themes: a character, an anime, or a tag like bunny`} value={query} spellCheck={false}
                onFocus={() => setOpen(true)} onBlur={() => setTimeout(setOpen, 140, false)} onChange={e => { setQuery(e.currentTarget.value); setAt(0); setOpen(true); }} onKeyDown={key} />
            {open && !!found.length && <ul role="listbox">{found.map((t, i) => <li key={t} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onMouseDown={e => { e.preventDefault(); add(t); }}><Dot tag={t} /><b>{not ? `not ${t}` : t}</b><small /><em>{now.get(t) ?? 0}</em></li>)}</ul>}
        </div>
    );
}

const title = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Five dropdowns, each saying what it filters. The numbers are what you'd be left with */
export function Filters({ all, picks, set, extra }: { all: Theme[]; picks: Picks; set(p: Picks): void; extra?: any; }) {
    return (
        <div className="lunar-selects">
            {SELECTORS.filter(s => !s.after || picks[s.after] && picks[s.after] !== NONE).map(s => {
                const n = new Map<string, number>();
                for (const t of all) if (passes(t, picks, s.id)) for (const v of s.of(factsOf(t), t)) n.set(v, (n.get(v) ?? 0) + 1);
                const chosen = picks[s.id] ?? "";
                const list = [...n.keys()].sort((a, b) => s.order ? s.order.indexOf(a) - s.order.indexOf(b) : s.id === "series" ? Number(b === NONE) - Number(a === NONE) || a.localeCompare(b) : n.get(b)! - n.get(a)!);
                if (chosen && !n.has(chosen)) list.unshift(chosen);
                return (
                    <label key={s.id}><span>{s.label}</span>
                        <Picker label={s.label} value={chosen} set={v => set({ ...picks, ...s.id === "series" ? { character: "" } : {}, [s.id]: v })} options={[{ label: s.all, value: "" }, ...list.map(v => ({ label: title(v), value: v, dot: DOT[v], count: n.get(v) ?? 0 }))]} />
                    </label>
                );
            })}
            {extra}
        </div>
    );
}

/** A theme's tags in the preview. Pressing one searches for it, and you can add your own */
export function TagList({ theme, store, tags, pick }: { theme: Theme; store: any; tags: string[]; pick(tag: string): void; }) {
    const [adding, setAdding] = useState(false);
    const mine: string[] = store.tags?.[theme.id] ?? [];
    const save = (list: string[]) => { const { [theme.id]: _, ...rest } = store.tags ?? {}; store.tags = list.length ? { ...rest, [theme.id]: list } : rest; };
    const put = (text: string) => { const t = text.trim().toLowerCase().replace(/^-+/, "").replace(/\s+/g, " ").slice(0, 24); if (t && !tagsOf(theme, store).includes(t)) save([...mine, t]); setAdding(false); };
    return (
        <div className="lunar-tags lunar-tags-own" role="group" aria-label="Tags">
            {tagsOf(theme, store).filter(t => t !== "favorites").map(t => {
                const button = <button className="lunar-tag" aria-pressed={tags.includes(t)} onClick={() => pick(t)}><Dot tag={t} />{t}</button>;
                return mine.includes(t)
                    ? <span key={t} className="lunar-tag-mine">{button}<button aria-label={`Take off ${t}`} onClick={() => save(mine.filter(x => x !== t))}><LunarIcon name="close" size={12} /></button></span>
                    : <span key={t}>{button}</span>;
            })}
            {adding ? <input autoFocus className="lunar-tag-new" maxLength={24} placeholder="Your tag" aria-label="Your own tag" onBlur={e => put(e.currentTarget.value)} onKeyDown={e => { if (e.key === "Enter") put(e.currentTarget.value); if (e.key === "Escape") { e.stopPropagation(); setAdding(false); } }} />
                : <button className="lunar-tag lunar-tag-add" onClick={() => setAdding(true)}>Add a tag</button>}
        </div>
    );
}
