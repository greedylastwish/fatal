/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./demos.css";

import { Motif } from "@components/lunar/motif";

import { iconStyle, LINES, PACKS, PARTS } from "./parts";
import { Tiles } from "./tiles";

/** A small drawing of what each choice does. The styles for each one are in demos.css */
function Demo({ part, look }: { part: string; look: string; }) {
    const rows = (n: number, body: (i: number) => any) => Array.from({ length: n }, (_, i) => <div key={i} data-on={i === 1 || undefined}>{body(i)}</div>);
    const inside: Record<string, () => any> = {
        arrange: () => null, gaps: () => null,
        select: () => <div className="sel-s" data-select={look || undefined} style={{ "--so": "var(--lunar-a)", "--son": "var(--lu-on)", padding: 0, display: "contents" } as any}>{["Friends", "general", "pictures"].map((t, i) => <div key={t} data-on={i === 1 || undefined}>{t}</div>)}</div>,
        hover: () => ["Friends", "general", "pictures"].map((t, i) => <div key={t} data-on={i === 1 || undefined}>{t}</div>),
        dividers: () => <><p>good night</p><div><span>December 23</span></div><p>morning!</p></>,
        headers: () => <><b>Text channels</b><span># general</span><b>Voice channels</b><span>Lounge</span></>,
        input: () => <div>Message #general</div>, badges: () => <><div><u>3</u></div><div><u>12</u></div></>, window: () => <><i /><i /><i /></>,
        servers: () => rows(5, () => null), icons: () => rows(3, i => "LMS"[i]),
        channels: () => rows(4, i => <><i>#</i>{["welcome", "general", "art", "music"][i]}</>),
        members: () => rows(3, i => <><i /><span>{["mira", "sam", "kex"][i]}<small>Playing</small></span></>),
        messages: () => rows(3, i => <><i /><span>{["hey!", "this one", "nice"][i]}</span></>),
        profiles: () => <div><u /><i /><b>mira</b><small>she/her</small></div>,
        menus: () => rows(3, i => ["Reply", "Copy text", "Pin"][i]), tips: () => <><span>Mute</span><b>Mic</b></>,
        scroll: () => <><p>{"Lines of text ".repeat(9)}</p><i /></>, status: () => rows(3, () => <i />),
        emoji: () => <><p>good night <i><Motif name="moon" size="1em" /></i></p><b><Motif name="bunny" size="1em" /></b></>, notes: () => <div><i /><span><b>Reminder</b><small>Drink some water</small></span></div>,
        motion: () => <><b>Menu</b><div>Opens</div></>
    };
    if (part === "arrange" || part === "gaps") return <div className="lp-wire" data-look={part === "arrange" ? look : undefined} data-gap={part === "gaps" ? look : undefined} aria-hidden="true"><i /><i /><i /><i /><i /></div>;
    return <div className={`lunar-demo lunar-demo-${part}`} data-look={look} aria-hidden="true">{inside[part]()}</div>;
}

const INTRO: Record<string, string> = {
    Layout: "Where things are and how much room they get. Whatever a layout moves or resizes is drawn in your color.",
    Details: "The small things: dividers, badges, scrollbars, menus. They work with every theme, and you can mix them freely."
};
export function PartsPage({ page, chosen, set, find }: { page: string; chosen: Record<string, string>; set(v: Record<string, string>): void; find?: string; }) {
    const list = Object.entries(PARTS).filter(([, p]) => p.page === page);
    const used = list.some(([id]) => chosen[id]);
    const [where, which] = find?.split("/") ?? [];
    return (
        <>
            <div className="lunar-group"><header><h2>{page === "Layout" ? "Layouts" : page}</h2><p>{INTRO[page]}</p></header>{used && <div><button className="lunar-button" onClick={() => set(Object.fromEntries(Object.entries(chosen).filter(([k]) => PARTS[k]?.page !== page)))}>Put this page back to normal</button></div>}</div>
            {list.map(([id, { title, about, looks }]) => (
                <section key={id} className="lunar-group" aria-label={title}>
                    <header><h3>{title}</h3><p>{about}</p></header>
                    <Tiles
                        label={title} size={id === "arrange" || id === "gaps" ? "large" : "medium"} value={chosen[id] ?? ""} find={where === id ? which || "" : undefined}
                        list={[["", id === "select" ? "Theme's own" : "Normal", id === "select" ? "Changes with the theme" : "Discord's own"], ...looks].map(([look, name, about]) => ({ id: look, name, about, preview: <Demo part={id} look={look} /> }))}
                        set={look => { const { [id]: _, ...rest } = chosen; set(look ? { ...rest, [id]: look } : rest); }}
                    />
                </section>
            ))}
        </>
    );
}

export function IconsPage({ pack, setPack, find }: { pack: string; setPack(v: string): void; find?: string; }) {
    return (
        <>
            <div className="lunar-group">
                <header><h2>Icons</h2><p>For calls, the message box, your account and the top bar. All eighteen are drawn on the same grid, and a pack only changes the line, so nothing looks out of place. Fatal finds the buttons by their English names, so Discord has to be in English.</p></header>
                <Tiles
                    label="Icon pack" size="large" value={pack === "emoji" ? "solid" : pack} set={setPack} find={find}
                    list={[{ id: "", name: "Normal", about: "Discord's own icons", preview: <span className="lp-icons-own">No changes</span> }, ...Object.entries(PACKS).map(([id, [name, about]]) => ({ id, name, about, preview: <div className="lp-icons" aria-hidden="true">{LINES.map((_, i) => <i key={i} style={iconStyle(i, id)} />)}</div> }))]}
                />
            </div>
        </>
    );
}
