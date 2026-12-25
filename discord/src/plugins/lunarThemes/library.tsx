/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./library.css";

import { useSettings } from "@api/Settings";
import { FormSwitch } from "@components/FormSwitch";
import { ColorField, Range } from "@components/lunar/colors";
import { Motif } from "@components/lunar/motif";
import { addEntries, Entry } from "@components/lunar/finder";
import { LunarIcon } from "@components/lunar/icons";
import { Picker } from "@components/lunar/picker";
import { Fold, usePlace, useTrail } from "@components/lunar/places";
import { SettingsTab } from "@components/settings/tabs/BaseTab";
import { LivePreview } from "@plugins/lunarPersonal/preview";
import { copyToClipboard } from "@utils/clipboard";
import { contrast } from "@utils/lunarColor";
import { motifName, MOTIFS } from "@utils/lunarMotifs";
import { chooseFile, saveFile } from "@utils/web";
import { showToast, useEffect, useMemo, useRef, useState } from "@webpack/common";

import { check, codeFor, copyOf, differences, Look, lookCode, looks, lookNow, MOVES, PATTERNS, put, readLook, readTheme, remove, saveLooks, SHAPES, TRIMS, TYPEFACES, wear } from "./own";
import { Section, SECTIONS, Stage } from "./stage";
import { SELECTS } from "./select";
import { passes, Picks, tagFor, tagsOf } from "./tags";
import { Filters, fits, TagList, TagSearch } from "./tagsearch";
import { allThemes, anyNew, byId, isNew, kindOf, OWN, spot, Theme, THEMES } from "./themes";
import { withUndo } from "./undo";
import { pictureUrl, usePictures, WallPicker } from "./wall";

export function choose(store: any, theme: Theme) {
    withUndo(`Theme changed to ${theme.name}`, () => {
        store.theme = theme.id;
        store.plain = false;
        // These themes are all about their picture
        if (theme.picture) store.backdrop = "own";
    });
}

const GROUPS = [["All", "Every mood", ""], ["Made by me", "Made by me", ""], ["Fatal", "Fatal", "The house theme"], ["Dark", "Dark and gothic", ""], ["Crimson", "Crimson", "Blood red"], ["Melancholic", "Melancholic", "Rain, smoke and empty platforms"], ["Fantasy", "Fantasy", ""], ["Celestial", "Celestial", "Moons, stars and space"], ["Dreamy", "Dreamy", ""], ["Cinematic", "Cinematic", ""], ["Cyberpunk", "Cyberpunk", ""], ["Winter", "Winter", ""], ["Scenery", "Scenery", ""], ["Animals", "Animals", ""], ["Cute", "Cute and pastel", ""], ["Abstract", "Abstract", ""], ["Minimal", "Minimal", ""]] as const;
const groupName = (id: string) => GROUPS.find(g => g[0] === id)?.[1] ?? id;
/** "Frieren — Frieren: Beyond Journey's End" is a character and where they're from */
const split = (name: string) => name.split(" — ") as [string, string?];
const SORTS = [["all", "All themes"], ...anyNew ? [["new", "Recently added"] as const] : [], ["used", "Recently used"], ["name", "A to Z"], ["series", "By series"]] as const;
const kindName = { moving: "A video, in the colors above", still: "A picture, in the colors above", plain: "A soft glow in its colors, or your own picture" };

/** What the stage needs from the person's own settings, so a preview matches what they'd get */
const stageProps = (store: any, theme: Theme) => ({
    theme, clear: store.clear ?? 82, layout: store.layout, fonts: store.fonts ?? true, trims: store.trim ?? true,
    // Applying a theme that has a picture turns pictures on
    backdrop: theme.picture ? "own" : store.backdrop,
    picture: (theme.picture || store.backdrop === "own") && pictureUrl(theme.id, theme.picture ? { ...store, backdrop: "own" } : store)
});

/** Everything a theme changes, in words. It's read from the same values that draw it, so it can't drift from what you get */
function changes(theme: Theme, store: any): [string, string][] {
    const shape = (store.layout && store.layout !== "theme" ? store.layout : theme.layout) as Theme["layout"], floats = theme.drift[0].map(m => motifName(m) ?? m).filter(m => m !== "dot");
    return [
        ["Panels", `${SHAPES[shape][0]}. ${SHAPES[shape][1]}${shape === theme.layout ? "" : " (your setting)"}`],
        ["What's open", `${SELECTS[theme.select][0]}. ${SELECTS[theme.select][1]}`],
        ["Background", theme.drawn && !theme.picture ? "A drawn scene of its own" : kindName[kindOf(theme)]],
        ["Font", store.fonts === false ? "Yours. Theme fonts are off" : TYPEFACES[theme.font ?? ""] ?? "Its own"],
        ["Edge of the chat", store.trim === false ? "Off in your settings" : TRIMS[theme.trim]],
        ["Drifting by", store.drift === "none" ? "Off in your settings" : floats.length ? `${capital([...new Set(floats)].map(m => PLURAL[m] ?? `${m}${/(sh|ch|s)$/.test(m) ? "es" : "s"}`).join(", "))}. ${MOVES[theme.drift[1]]}` : "A few small dots"],
        ["Text contrast", (r => `${r.toFixed(1)} to 1, ${r >= 7 ? "very easy to read" : r >= 4.5 ? "easy to read" : "hard to read"}`)(contrast(theme.text, theme.surface[1]))],
        ["Also colors", "Menus, buttons, switches, links, mentions, scrollbars, statuses and profiles"]
    ];
}
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const PLURAL: Record<string, string> = { flake: "snowflakes", lily: "lilies", leaf: "leaves", maple: "maple leaves", cross: "crosses", torii: "gates", bit: "ones and zeros", streak: "falling rain or light", fish: "fish", berry: "strawberries", butterfly: "butterflies", candy: "sweets", flame: "flames", blade: "blades", spark: "sparks" };

function Tabs<T extends string>({ list, now, pick, label }: { list: readonly (readonly [T, string])[]; now: T; pick(v: T): void; label: string; }) {
    return (
        <div className="lunar-tabs" role="tablist" aria-label={label}>
            {list.map(([id, name], i) => (
                <button
                    key={id} role="tab" aria-selected={id === now} tabIndex={id === now ? 0 : -1} onClick={() => pick(id)}
                    onKeyDown={e => {
                        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                        if (!by) return;
                        const next = (i + by + list.length) % list.length;
                        pick(list[next][0]);
                        (e.currentTarget.parentElement!.children[next] as HTMLElement).focus();
                    }}
                >{name}</button>
            ))}
        </div>
    );
}

/** A name you can change on the spot */
function NameField({ value, set, label }: { value: string; set(v: string): void; label: string; }) {
    return <input key={value} className="lunar-name" aria-label={label} defaultValue={value} maxLength={40} spellCheck={false} onBlur={e => { const v = e.currentTarget.value.trim(); v ? v !== value && set(v) : e.currentTarget.value = value; }} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />;
}

// ---------- Library ----------
const CARD = 206, GAP = 12, FOOT = 46;
/**
 * Only the rows near the screen exist. With hundreds of themes, the rest is empty space of the right height,
 * so the list costs the same however long it gets, and pictures that scroll away are let go of
 */
function Shelf({ list, card, again }: { list: Theme[]; card(t: Theme): any; again: string; }) {
    const ref = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ cols: 3, row: 170 }), [view, setView] = useState({ from: 0, to: 8 });
    useEffect(() => {
        const el = ref.current!;
        let box = el.parentElement, frame = 0;
        while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
        const measure = () => {
            const width = el.clientWidth, cols = Math.max(1, Math.floor((width + GAP) / (CARD + GAP)));
            const row = Math.round(((width - GAP * (cols - 1)) / cols) * 9 / 16) + FOOT + GAP;
            setSize(s => s.cols === cols && s.row === row ? s : { cols, row });
            look(row);
        };
        const look = (row: number) => {
            const top = (box?.getBoundingClientRect().top ?? 0) - el.getBoundingClientRect().top, high = box?.clientHeight ?? innerHeight;
            const from = Math.max(0, Math.floor(top / row) - 2), to = Math.ceil((top + high) / row) + 2;
            setView(v => v.from === from && v.to === to ? v : { from, to });
        };
        const moved = () => { frame ||= requestAnimationFrame(() => { frame = 0; measure(); }); };
        const watch = new ResizeObserver(moved);
        watch.observe(el);
        (box ?? window).addEventListener("scroll", moved, { passive: true });
        measure();
        return () => { cancelAnimationFrame(frame); watch.disconnect(); (box ?? window).removeEventListener("scroll", moved); };
    }, []);
    const rows = Math.ceil(list.length / size.cols), from = Math.min(view.from, Math.max(0, rows - 1)), to = Math.min(rows, Math.max(view.to, from + 1));
    const cards = useMemo(() => list.slice(from * size.cols, to * size.cols).map(card), [again, from, to, size.cols]);
    return <div ref={ref} className="lunar-shelf" style={{ height: Math.max(0, rows * size.row - GAP) }}><div style={{ transform: `translateY(${from * size.row}px)`, gridTemplateColumns: `repeat(${size.cols}, minmax(0, 1fr))`, gridAutoRows: size.row - GAP }}>{cards}</div></div>;
}

function Library({ store, edit, start }: { store: any; edit(t: Theme): void; start?: string; }) {
    const [tags, setTags] = useState<string[]>([]);
    const [picks, setPicks] = useState<Picks>({});
    const [sort, setSort] = useState("all");
    const [query, setQuery] = useState(start ?? ""), [q, setQ] = useState((start ?? "").toLowerCase());
    const [look, setLook] = useState(store.theme as string);
    const [section, setSection] = useState<Section>("chat");
    const [pinned, setPinned] = useState<string>();
    const pictures = usePictures();
    useEffect(() => setLook(store.theme), [store.theme]);
    useEffect(() => { if (start !== undefined) { setQuery(start); setTags([]); setPicks({}); } }, [start]);
    useEffect(() => { const t = setTimeout(() => setQ(query.trim().toLowerCase()), 120); return () => clearTimeout(t); }, [query]);

    const showing: boolean = store.preview ?? true;
    const stars: string[] = store.stars ?? [];
    const theme = byId(look), inUse = store.theme === theme.id && !store.plain;
    const everything = allThemes();
    // Everything the tags leave, before any typed words
    const tagged = useMemo(() => everything.filter(t => passes(t, picks) && fits(tagsOf(t, store), tags)), [picks, tags.join(), stars.join(), store.tags, everything.length, store.redrawn]);
    const list = useMemo(() => {
        // "-red" being typed is on its way to becoming a tag
        const parts = q[0] === "-" ? [] : q.split(/\s+/).filter(Boolean);
        const shown = parts.length ? tagged.filter(t => { const own = tagsOf(t, store), text = `${t.name} ${t.blurb}`.toLowerCase(); return parts.every(w => text.includes(w) || own.some(x => x.startsWith(tagFor(w)))); }) : [...tagged];
        const from = (t: Theme) => split(t.name)[1] ?? "~", worn: string[] = store.recent ?? [];
        if (sort === "used") return shown.filter(t => worn.includes(t.id)).sort((a, b) => worn.indexOf(a.id) - worn.indexOf(b.id));
        return (sort === "new" ? shown.filter(isNew) : shown).sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "series" ? from(a).localeCompare(from(b)) || a.name.localeCompare(b.name) : Number(OWN.includes(b)) - Number(OWN.includes(a)) || spot(a.id) - spot(b.id));
    }, [tagged, sort, q, (store.recent ?? []).join()]);

    const card = (t: Theme) => {
        const [name, from] = split(t.name), picture = stageProps(store, t).picture, starred = stars.includes(t.id);
        return (
            <div key={t.id} className="lunar-pic" data-look={t.id === look || undefined} style={{ "--ta": t.accent[0] } as any}>
                <button aria-pressed={t.id === look} aria-label={`Preview ${t.name}`} onClick={() => { setLook(t.id); if (!showing) choose(store, t); }} onDoubleClick={() => choose(store, t)}>
                    <i style={{ background: `radial-gradient(90% 90% at 12% 0, ${t.accent[0]}88, transparent), radial-gradient(90% 90% at 100% 100%, ${t.accent[1]}77, transparent), ${t.surface[0]}` }}>{picture && <img src={picture} alt="" decoding="async" draggable={false} />}</i>
                    <span><b>{name}</b><small>{from ?? groupName(t.group)}</small></span>
                </button>
                {(store.theme === t.id || kindOf(t) === "moving") && <em>{store.theme === t.id && !store.plain && <b>In use</b>}{kindOf(t) === "moving" && <LunarIcon name="play" size={13} />}</em>}
                <button className="lunar-pic-star" aria-pressed={starred} aria-label={`${starred ? "Remove from" : "Add to"} favorites: ${t.name}`} onClick={() => { store.stars = starred ? stars.filter(x => x !== t.id) : [...stars, t.id]; }}><LunarIcon name="star" size={17} /></button>
            </div>
        );
    };

    const other = pinned && pinned !== theme.id ? byId(pinned) : undefined;
    const [name, from] = split(theme.name);
    const loved = tags.includes("favorites"), filtered = !!query || !!tags.length || Object.values(picks).some(Boolean);
    const clearAll = () => { setQuery(""); setTags([]); setPicks({}); };
    return (
        <>
            <div className="lunar-wear" role="radiogroup" aria-label="How Discord looks">
                {([[false, "Fatal", "Your theme and everything in Personalize"], [true, "Discord's own look", "Plain Discord. Your theme and settings are kept"]] as const).map(([v, title, about]) => (
                    <button key={title} role="radio" aria-checked={!!store.plain === v} onClick={() => { store.plain = v; }}><b>{title}</b><small>{about}</small></button>
                ))}
            </div>
            <div className="lunar-browse" data-alone={!showing || undefined}>
                <div>
                    <div className="lunar-tagged">
                        <TagSearch all={everything} store={store} tags={tags} setTags={setTags} query={query} setQuery={setQuery} left={list} />
                        <Filters all={everything} picks={picks} set={setPicks} />
                    </div>
                    <div className="lunar-sortline">
                        <span aria-live="polite" data-part={list.length !== everything.length || undefined}>{list.length !== everything.length && `${list.length} of ${everything.length} themes`}</span>
                        {filtered && <button className="lunar-mini" onClick={clearAll}>Clear</button>}
                        <button className="lunar-mini" aria-pressed={loved} onClick={() => setTags(loved ? tags.filter(t => t !== "favorites") : [...tags, "favorites"])}><LunarIcon name="star" size={15} />Favorites</button>
                        <button className="lunar-mini" aria-expanded={showing} onClick={() => { store.preview = !showing; }}><LunarIcon name={showing ? "hidden" : "image"} size={15} />{showing ? "Hide preview" : "Preview"}</button>
                        <button className="lunar-mini" onClick={() => { const t = list[Math.floor(Math.random() * list.length)]; if (t) choose(store, t); }} disabled={!list.length} title="Puts on one of these at random">Surprise me</button>
                        <div><Picker label="Sort by" options={SORTS.map(([value, label]) => ({ label, value: value as string }))} value={sort} set={setSort} /></div>
                    </div>
                    <Shelf list={list} card={card} again={[list.map(t => t.id).join(), look, store.theme, stars.join(), pictures, store.redrawn, store.plain, showing].join("|")} />
                    {!list.length && <div className="lunar-empty"><b>{tags.includes("favorites") && !stars.length ? "No favorites yet" : sort === "used" && !(store.recent ?? []).length ? "Nothing here yet" : "No themes match"}</b><p>{tags.includes("favorites") && !stars.length ? "Press the star on a theme to keep it here." : sort === "used" && !(store.recent ?? []).length ? "Themes you switch away from show up here, newest first." : tags.length > 1 ? "Take one of the tags off, or try a different one." : "Try another tag or a shorter word."}</p><button className="lunar-button" onClick={() => { clearAll(); setSort("all"); }}>Show every theme</button></div>}
                </div>
                {showing && <aside className="lunar-look-at" aria-label="Preview">
                    <figure><Stage {...stageProps(store, theme)} section={section} />{other && <figcaption>{name}</figcaption>}</figure>
                    {other && <figure><Stage {...stageProps(store, other)} section={section} /><figcaption>{split(other.name)[0]}</figcaption></figure>}
                    <Tabs list={SECTIONS} now={section} pick={setSection} label="Part of Discord" />
                    <h2>{name}</h2>
                    <small>{from ?? groupName(theme.group)}{kindOf(theme) === "moving" ? " · Moves" : ""}{theme.light ? " · Light" : ""}</small>
                    <p>{theme.blurb}</p>
                    <TagList key={theme.id} theme={theme} store={store} tags={tags} pick={t => setTags(tags.includes(t) ? tags.filter(x => x !== t) : [...tags, t])} />
                    <button className="lunar-button lunar-button-main" disabled={inUse} onClick={() => choose(store, theme)}>{inUse ? "In use" : "Use this theme"}</button>
                    <Fold title="Theme options" about="Compare, edit, copy colors">
                        <div className="lunar-tools">
                            <button className="lunar-mini" onClick={() => edit(theme.id.startsWith("own") ? theme : copyOf(theme))}>{theme.id.startsWith("own") ? "Edit" : "Make my own version"}</button>
                            <button className="lunar-mini" aria-pressed={pinned === theme.id} onClick={() => setPinned(pinned === theme.id ? undefined : theme.id)}>{pinned === theme.id ? "Now pick another" : "Compare"}</button>
                            {other && <button className="lunar-mini" onClick={() => setPinned(undefined)}>Stop comparing</button>}
                            {!inUse && <button className="lunar-mini" onClick={() => setLook(store.theme)}>Show the one in use</button>}
                        </div>
                        <dl className="lunar-facts">
                            <div><dt>Colors</dt><dd>{[...theme.accent, ...theme.surface].map((c, i) => <button key={i} title={`Copy ${c}`} aria-label={`Copy ${c}`} style={{ background: c }} onClick={() => { copyToClipboard(c); showToast({ text: `Copied ${c}`, variant: "success" }); }} />)}</dd></div>
                            {changes(theme, store).slice(0, -1).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}
                        </dl>
                    </Fold>
                </aside>}
            </div>
        </>
    );
}

// ---------- Editor ----------
function MotifPick({ label, about, value, most, set }: { label: string; about: string; value: string[]; most: number; set(v: string[]): void; }) {
    const now = value.map(v => motifName(v) ?? "dot");
    const press = (m: string) => set(most === 1 ? [m] : now.includes(m) ? now.length > 1 ? now.filter(x => x !== m) : now : [...now, m].slice(-most));
    return (
        <div role="group" aria-label={label}>
            <b className="lunar-label">{label}<small>{about}</small></b>
            <div className="lunar-motifs">{Object.keys(MOTIFS).map(m => <button key={m} aria-label={m} title={m} aria-pressed={now.includes(m)} onClick={() => press(m)}><Motif name={m} size={22} /></button>)}</div>
        </div>
    );
}

const PARTS = [["colors", "Colors"], ["text", "Text"], ["shape", "Shape"], ["effects", "Effects"]] as const;
const FIELDS = {
    colors: [["surface", 0, "Behind everything", "The darkest or lightest layer"], ["surface", 1, "Panels", "Channel list and chat"], ["surface", 2, "Raised parts", "Menus, cards and server icons"], ["accent", 0, "Main color", "Buttons, links and what's selected"], ["accent", 1, "Second color", "Blends with the main color"], ["accent", 2, "Highlight", "Small touches and floating things"]],
    text: [["text", -1, "Text", "Messages, names and titles"], ["muted", -1, "Quieter text", "Times, hints and channels"]]
} as const;
const AREA: Record<string, Section> = { surface0: "lists", surface1: "chat", surface2: "controls", accent0: "controls", accent1: "profile", accent2: "profile", text: "chat", muted: "lists" };

function Editor({ start, store, done }: { start: Theme; store: any; done(saved?: Theme): void; }) {
    const [theme, setTheme] = useState(start);
    const [part, setPart] = useState<typeof PARTS[number][0]>("colors");
    const [section, setSection] = useState<Section>("chat");
    const [open, setOpen] = useState("");
    const [leaving, setLeaving] = useState(false);
    const stage = useRef<HTMLDivElement>(null);
    const saved = OWN.find(t => t.id === start.id);
    const same = (a: Theme, b: Theme) => JSON.stringify(check(a, a.id)) === JSON.stringify(check(b, b.id));
    const dirty = !saved || !same(saved, theme);
    const set = (change: Partial<Theme>) => { setLeaving(false); setTheme(t => ({ ...t, ...change })); };
    const read = (k: string, i: number) => i < 0 ? (theme as any)[k] as string : (theme as any)[k][i] as string;
    const write = (k: string, i: number, hex: string) => set(i < 0 ? { [k]: hex } : { [k]: (theme as any)[k].map((c: string, n: number) => n === i ? hex : c) } as any);
    // While you drag, only this preview's own color moves
    const live = (k: string, i: number) => (hex: string) => (stage.current?.firstElementChild as HTMLElement)?.style.setProperty({ surface0: "--back", surface1: "--panel", surface2: "--raised", accent0: "--a", accent1: "--b", accent2: "--c", text: "--ink", muted: "--soft" }[k + (i < 0 ? "" : i)]!, hex);
    const pick = (title: string, about: string, k: keyof Theme, from: Record<string, any>, value = theme[k] as string, make = (v: any): Partial<Theme> => ({ [k]: v })) => (
        <label className="lunar-field"><span>{title}<small>{about}</small></span><Picker label={title} options={Object.entries(from).map(([value, label]) => ({ value, label: Array.isArray(label) ? label[0] : label, hint: Array.isArray(label) ? label[1] : undefined }))} value={value} set={v => set(make(v))} /></label>
    );
    const readable = contrast(theme.text, theme.surface[1]);
    const save = () => {
        const good = check(theme, theme.id)!;
        put(good);
        setLeaving(false);
        showToast({ text: `Saved ${good.name}`, variant: "success" });
        return good;
    };

    return (
        <div className="lunar-editor">
            <div className="lunar-group lunar-inspect">
                <div className="lunar-inspect-head">
                    <span className="lunar-mark"><Motif name={theme.mark} size={26} /></span>
                    <input className="lunar-name" aria-label="Theme name" value={theme.name} maxLength={40} onChange={e => set({ name: e.currentTarget.value })} />
                    <span className="lunar-state" data-dirty={dirty || undefined} role="status">{dirty ? "Not saved yet" : "Saved"}</span>
                </div>
                <Tabs list={SECTIONS} now={section} pick={setSection} label="Part of Discord" />
                <div ref={stage}><Stage {...stageProps({ ...store, layout: "theme" }, theme)} section={section} /></div>
                {readable < 4.5 && <div className="lunar-tip" role="alert">Text is hard to read on these panels ({readable.toFixed(1)} to 1). 4.5 or more is comfortable.</div>}
                <div className="lunar-tools">
                    <button className="lunar-button lunar-button-main" onClick={() => { const t = save(); if (store.theme !== t.id) choose(store, t); }}>Save and use</button>
                    <button className="lunar-button" disabled={!dirty} onClick={save}>Save</button>
                    <button className="lunar-button" disabled={same(theme, start)} onClick={() => setTheme(start)}>Undo all changes</button>
                    <button className="lunar-button" onClick={() => dirty && !same(theme, start) && !leaving ? setLeaving(true) : done()}>{leaving ? "Leave without saving?" : "Close"}</button>
                </div>
            </div>
            <Tabs list={PARTS} now={part} pick={p => { setPart(p); setOpen(""); }} label="What to change" />
            <div className="lunar-group">
                {(part === "colors" || part === "text") && FIELDS[part].map(([k, i, label, about]) => {
                    const id = k + (i < 0 ? "" : i);
                    return <ColorField key={id} label={label} about={about} open={open === id} onOpen={o => { setOpen(o ? id : ""); if (o) setSection(AREA[id]); }} value={read(k, i)} live={live(k, i)} set={hex => write(k, i, hex)} reset={() => write(k, i, i < 0 ? (start as any)[k] : (start as any)[k][i])} />;
                })}
                {part === "colors" && <FormSwitch title="Light theme" description="Turn this on when the panels are lighter than the text" value={!!theme.light} hideBorder onChange={v => set({ light: v || undefined })} />}
                {part === "text" && pick("Font", "For all of Discord", "font", TYPEFACES, theme.font ?? "", v => ({ font: v || undefined }))}
                {part === "shape" && <>{pick("Panels and corners", SHAPES[theme.layout][1], "layout", SHAPES)}{pick("What's open", SELECTS[theme.select][1], "select", SELECTS)}{pick("Top of the chat", "A strip of decoration", "trim", TRIMS)}</>}
                {part === "effects" && <>
                    {pick("Pattern", "Behind the panels when there's no picture", "pattern", PATTERNS)}
                    {pick("Drifting shapes move", "Which way they go", "drift", MOVES, theme.drift[1], v => ({ drift: [theme.drift[0], v] }))}
                    <MotifPick label="Drifting shapes" about="Up to four. They take the theme's three colors" value={theme.drift[0]} most={4} set={v => set({ drift: [v, theme.drift[1]] })} />
                    <MotifPick label="Mark" about="On the home button and in the startup animation" value={[theme.mark]} most={1} set={v => set({ mark: v[0] })} />
                </>}
            </div>
        </div>
    );
}

// ---------- Your own themes and looks ----------
const download = (name: string, text: string) => saveFile(new File([text], `${name.replace(/[^\w -]/g, "").trim() || "Fatal"}.json`, { type: "application/json" }));

function Mine({ store, edit }: { store: any; edit(t: Theme): void; }) {
    usePictures();
    const [code, setCode] = useState("");
    const [gone, setGone] = useState<{ name: string; back(): void; }>();
    const [compare, setCompare] = useState("");
    const kept = looks();
    const change = (id: string, v: Partial<Look>) => saveLooks(kept.map(l => l.id === id ? { ...l, ...v } : l));
    const id = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
    const newName = (base: string) => { let n = 1, name = base; while (kept.some(l => l.name === name)) name = `${base} ${++n}`; return name; };

    const bring = (text: string) => {
        const theme = !/^\s*(?:FATAL|LUNAR):/.test(text) && readTheme(text);
        if (theme) {
            put(theme);
            showToast({ text: `Added the theme ${theme.name}`, variant: "success" });
            return setCode("");
        }
        const values = readLook(text);
        if (!values) return showToast({ text: "That isn't a Fatal theme or look. Copy the whole code and try again", variant: "critical" });
        saveLooks([{ id: id(), name: newName("From a friend"), at: Date.now(), values }, ...looks()]);
        showToast({ text: "Added the look. It isn't on until you press Use", variant: "success" });
        setCode("");
    };

    return (
        <>
            {gone && <div className="lunar-tip" role="status">Deleted {gone.name}. <button className="lunar-mini" onClick={() => { gone.back(); setGone(undefined); }}>Bring it back</button></div>}
            <div className="lunar-group">
                <div className="lunar-inspect-head"><div><h3>My looks</h3><small>A look is everything at once: theme, colors, fonts, outlines, pointer and trails.</small></div><button className="lunar-button lunar-button-main" onClick={() => saveLooks([{ id: id(), name: newName("My look"), at: Date.now(), values: lookNow() }, ...kept])}>Save how it looks now</button></div>
                {!kept.length && <p className="lunar-quiet">Nothing saved yet. Set Discord up the way you like, then save it here to come back to it any time.</p>}
                {[...kept].sort((a, b) => Number(!!b.star) - Number(!!a.star)).map(l => {
                    const diff = differences(l.values), t = byId(l.values.LunarThemes?.theme as string);
                    return (
                        <div key={l.id} className="lunar-look">
                            <Stage {...stageProps({ ...store, ...l.values.LunarThemes }, t)} mini />
                            <div>
                                <NameField label="Name of this look" value={l.name} set={name => change(l.id, { name })} />
                                <small>{t.name} · saved {new Date(l.at).toLocaleDateString()}{diff.length ? ` · ${diff.length} ${diff.length === 1 ? "thing" : "things"} different from now` : " · this is on now"}</small>
                                <div className="lunar-tools">
                                    <button className="lunar-mini" disabled={!diff.length} onClick={() => withUndo(`Look changed to ${l.name}`, () => wear(l.values))}>Use</button>
                                    <button className="lunar-mini" aria-pressed={!!l.star} onClick={() => change(l.id, { star: !l.star })}>{l.star ? "Favorite" : "Add to favorites"}</button>
                                    <button className="lunar-mini" disabled={!diff.length} aria-expanded={compare === l.id} onClick={() => setCompare(compare === l.id ? "" : l.id)}>Compare</button>
                                    <button className="lunar-mini" disabled={!diff.length} onClick={() => { const before = kept; change(l.id, { values: lookNow(), at: Date.now() }); setGone({ name: `the old version of ${l.name}`, back: () => saveLooks(before) }); }}>Save changes to it</button>
                                    <button className="lunar-mini" onClick={() => saveLooks([{ ...l, id: id(), name: newName(`${l.name} copy`), star: false }, ...kept])}>Duplicate</button>
                                    <button className="lunar-mini" onClick={() => { copyToClipboard(lookCode(l.values)); showToast({ text: "Copied. Anyone with Fatal can use it", variant: "success" }); }}>Copy code</button>
                                    <button className="lunar-mini" onClick={() => { const before = kept; saveLooks(kept.filter(x => x.id !== l.id)); setGone({ name: l.name, back: () => saveLooks(before) }); }}>Delete</button>
                                </div>
                                {compare === l.id && !!diff.length && <table className="lunar-diff"><thead><tr><th>What</th><th>Now</th><th>{l.name}</th></tr></thead><tbody>{diff.map(([what, a, b], i) => <tr key={i}><td>{what}</td><td>{a}</td><td>{b}</td></tr>)}</tbody></table>}
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="lunar-group">
                <div className="lunar-inspect-head"><div><h3>My themes</h3><small>Your own colors and shapes. They show up in the library too.</small></div><button className="lunar-button lunar-button-main" onClick={() => edit(copyOf(byId(store.theme), "My theme"))}>Make a theme</button></div>
                {!OWN.length && <p className="lunar-quiet">Nothing here yet. A new theme starts from the one you're using.</p>}
                {OWN.map(t => (
                    <div key={t.id} className="lunar-look">
                        <Stage {...stageProps(store, t)} mini />
                        <div>
                            <NameField label="Theme name" value={t.name} set={name => put({ ...t, name })} />
                            <small>{t.blurb}{store.theme === t.id ? " · in use" : ""}</small>
                            <div className="lunar-tools">
                                <button className="lunar-mini" disabled={store.theme === t.id} onClick={() => choose(store, t)}>Use</button>
                                <button className="lunar-mini" onClick={() => edit(t)}>Edit</button>
                                <button className="lunar-mini" onClick={() => put(copyOf(t))}>Duplicate</button>
                                <button className="lunar-mini" onClick={() => { copyToClipboard(codeFor(t)); showToast({ text: "Copied. Anyone with Fatal can add it", variant: "success" }); }}>Copy code</button>
                                <button className="lunar-mini" onClick={() => { const { id, group, ...rest } = t; download(t.name, JSON.stringify(rest, null, 2)); }}>Save as file</button>
                                <button className="lunar-mini" onClick={() => { const was = store.theme; remove(t.id); setGone({ name: t.name, back: () => { put(t); if (was === t.id) store.theme = was; } }); }}>Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="lunar-group">
                <div><h3>Add from a code or file</h3><small>From a friend, or one you saved earlier. Pictures aren't included in codes.</small></div>
                <div className="lunar-wall-link">
                    <input className="lunar-input" aria-label="Theme or look code" placeholder="FATALTHEME:… or FATAL:…" value={code} onChange={e => setCode(e.currentTarget.value)} onKeyDown={e => { if (e.key === "Enter" && code.trim()) bring(code); }} />
                    <button className="lunar-button lunar-button-main" disabled={!code.trim()} onClick={() => bring(code)}>Add</button>
                    <button className="lunar-button" onClick={async () => { const f = await chooseFile(".json"); if (f) bring(await f.text()); }}>Open a file</button>
                </div>
            </div>
        </>
    );
}

const PAGES = [["library", "Browse"], ["mine", "My themes"], ["background", "My background"], ["tune", "Options"]] as const;
type PageId = typeof PAGES[number][0];
const opt = (name: string, about: string, section: PageId, words = ""): Entry => [name, about, `Themes, ${PAGES.find(p => p[0] === section)![1]}`, { page: "lunar_themes", section, text: name }, words];
addEntries(() => [
    ["Browse themes", `Every theme, by tag, character or series`, "Themes", { page: "lunar_themes", section: "library" }, "wallpaper background tags color mood"],
    ["Make a theme", "Your own colors, shape and font", "Themes, My themes", { page: "lunar_themes", section: "mine" }, "create editor custom"],
    ["Add from a code or file", "A theme or look from a friend", "Themes, My themes", { page: "lunar_themes", section: "mine", text: "Add from a code or file" }, "import"],
    ["Save how it looks now", "Keeps everything as a look you can come back to", "Themes, My themes", { page: "lunar_themes", section: "mine", text: "My looks" }, "export preset"],
    ["My own background", "A picture, GIF or video of yours behind Discord", "Themes, My background", { page: "lunar_themes", section: "background" }, "wallpaper upload dim blur"],
    opt("See-through panels", "How much of the background shows through", "tune", "transparent clear opacity"), opt("Shape", "Corners, panels and message style", "tune", "layout islands glass bubbles neon"),
    opt("Decoration on top of the chat", "Icicles, lace or beads", "tune"), opt("Theme fonts", "Most themes bring a font", "tune"),
    opt("Profiles use my theme", "People's own colors stay on their cards and buttons", "tune", "profile colors"), opt("Matching statuses", "Online, idle and other dots in the theme's colors", "tune"),
    ["Discord's own look", "Turns off all of Fatal's styling and keeps your settings", "Themes", { page: "lunar_themes", section: "library", text: "Discord's own look" }, "default base plain vanilla normal original off reset"],
    opt("Hide the ads above my name", "Discord's Quest ads. Needs a restart", "tune", "quest promotion"),
    opt("Floating things", "Petals, stars and such drifting by. Fewer is lighter", "tune", "particles performance animation"),
    opt("Startup animation", "Plays when Discord opens", "tune", "intro opening"),
    ...[...OWN, ...THEMES].map((t): Entry => [split(t.name)[0], split(t.name)[1] ?? t.blurb, "Themes", { page: "lunar_themes", section: "library", find: split(t.name)[0] }, `theme ${t.group}`])
]);

export function makeThemesTab(def: any, open: () => void) {
    return function ThemesTab() {
        const store = useSettings(["plugins.LunarThemes.*"]).plugins.LunarThemes as any;
        const [page, setPage] = useState<PageId>("library");
        const [find, setFind] = useState<string>();
        const [editing, setEditing] = useState<Theme>();
        const done = () => { setEditing(undefined); setPage("mine"); };
        usePlace("lunar_themes", p => { setEditing(undefined); setFind(p.find); if (p.section) setPage(p.section as PageId); });
        useTrail(editing ? [["My themes", done], ["Editor"]] : []);
        if (editing) return <SettingsTab><Editor key={editing.id} start={editing} store={store} done={done} /></SettingsTab>;
        const switches = (list: [string, string, string?][]) => list.map(([key, title, about]) => <FormSwitch key={key} title={title} description={about ?? def[key].description} value={store[key] ?? true} hideBorder onChange={v => { store[key] = v; }} />);
        const select = (key: string, title: string, about?: string, usual?: string) => (
            <label key={key} className="lunar-field"><span>{title}<small>{about ?? def[key].description}</small></span><Picker label={title} options={def[key].options} value={store[key] ?? usual ?? def[key].options.find((o: any) => o.default)?.value} set={v => { store[key] = v; }} /></label>
        );
        const normal = (keys: string[], what: string) => <div><button className="lunar-mini" onClick={() => withUndo(`${what} is back to normal`, () => { for (const k of keys) store[k] = def[k].default ?? def[k].options?.find((o: any) => o.default)?.value; })}>Back to normal</button></div>;
        return (
            <SettingsTab>
                <Tabs list={PAGES} now={page} pick={p => { setPage(p); setFind(undefined); }} label="Themes" />
                {page === "library" && <Library store={store} edit={setEditing} start={find} />}
                {page === "mine" && <Mine store={store} edit={setEditing} />}
                {page === "background" && <><LivePreview /><WallPicker store={store} theme={byId(store.theme)} /></>}
                {page === "tune" && <div className="lunar-narrow">
                    <LivePreview />
                    <div className="lunar-group">
                        <h3>Panels</h3>
                        <Range title="See-through panels" value={store.clear ?? 82} min={-1} max={100} show={v => v < 0 ? "The theme decides" : v === 100 ? "Completely clear" : `${v}%`} set={v => { store.clear = v; }} />
                        {select("layout", "Shape", "The style of the panels and messages")}
                    </div>
                    <Fold title="What themes may change" icon="palette" about="Fonts and decoration">
                        {switches([["trim", "Decoration on top of the chat", "Icicles, lace or beads, on themes that have them"], ["fonts", "Theme fonts", "Most themes bring a font. One you pick yourself always wins"]])}
                        {normal(["trim", "fonts"], "What themes may change")}
                    </Fold>
                    <Fold title="People and profiles" icon="face" about="Profile colors, statuses and ads">
                        {switches([["profiles", "Profiles use my theme", "Your theme is the backdrop. Cards, buttons and the status bubble keep that person's own colors"], ["statuses", "Matching statuses", "Online, idle and other dots in the theme's colors"], ["hideAds", "Hide the ads above my name", "Discord's Quest ads. Changes after a restart"]])}
                        {normal(["profiles", "statuses", "hideAds"], "People and profiles")}
                    </Fold>
                    <Fold title="Motion and startup" icon="sparkle" about="Floating things and the intro">
                        {select("drift", "Floating things", "Petals, stars and such drifting by. None is the lightest on your PC")}
                        {switches([["intro", "Startup animation", "Plays when Discord opens"]])}
                        {select("opening", "Which startup animation", "Black screen, sword and logo, or the theme's own", "fatal")}
                        <div className="lunar-tools"><button className="lunar-button" onClick={open}>Play it now</button></div>
                        {normal(["drift", "intro", "opening"], "Motion and startup")}
                    </Fold>
                </div>}
            </SettingsTab>
        );
    };
}
