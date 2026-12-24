/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./stage.css";

import { Motif } from "@components/lunar/motif";
import { useMemo } from "@webpack/common";

import { pattern, solid, statusColors, trim } from "./css";
import { textOn } from "@utils/lunarRoot";

import { scene } from "./scenes";
import { Theme } from "./themes";

/** Turns "a:b;c:d" into a style object */
const styleOf = (css: string) => Object.fromEntries(css.split(/;(?![^(]*\))/).map(rule => {
    const at = rule.indexOf(":");
    return [rule.slice(0, at).trim(), rule.slice(at + 1)];
}).filter(([k]) => k));

export const SECTIONS = [["chat", "Chat"], ["lists", "Channels"], ["profile", "Profile"], ["controls", "Buttons and menus"]] as const;
export type Section = typeof SECTIONS[number][0];

interface StageProps {
    theme: Theme;
    section?: Section;
    /** A tiny one for the library */
    mini?: boolean;
    /** The theme's picture, if it's on this PC */
    picture?: string | false;
    /** How see-through panels are, from the person's own settings */
    clear?: number;
    backdrop?: string;
    layout?: string;
    fonts?: boolean;
    trims?: boolean;
}

/**
 * A small Discord drawn only from a theme's own values: the same colors, shape, trim, font and background it will have.
 * It's plain HTML with nothing running, so a page full of them costs next to nothing
 */
export function Stage({ theme, section = "chat", mini, picture, clear = 82, backdrop = "own", layout, fonts = true, trims = true }: StageProps) {
    const shape = layout && layout !== "theme" ? layout : theme.layout;
    const look = useMemo(() => {
        const { accent: [a, b, c], surface: [back, panel, raised], text, muted, light } = theme;
        const tile = pattern(theme);
        const drawn = backdrop === "moving" || backdrop === "still" || theme.drawn && ["own", "aurora"].includes(backdrop);
        const status = statusColors(theme);
        return {
            "--a": a, "--b": b, "--c": c, "--back": back, "--panel": panel, "--raised": raised, "--ink": text, "--soft": muted,
            "--main": solid(a === "#ffffff" ? b : a), "--on-line": status.online, "--idle": status.idle, "--dnd": status.dnd,
            "--so": a, "--son": textOn(a), "--sr": raised, "--veil": light ? "rgb(0 0 0 / 10%)" : "rgb(255 255 255 / 10%)", "--alpha": `${clear < 0 ? 70 : 100 - clear}%`,
            fontFamily: fonts && theme.font || undefined,
            background: picture ? `url("${picture}") center / cover, ${back}` : `${tile ? `${tile}, ` : ""}${drawn ? scene(theme) : `radial-gradient(90% 80% at 10% 0, ${a}77, transparent), radial-gradient(90% 90% at 100% 100%, ${b}77, transparent)`} center / cover, ${back}`
        } as any;
    }, [theme, picture, clear, backdrop, fonts]);
    const top = useMemo(() => trims && theme.trim !== "none" ? styleOf(trim(theme)) : undefined, [theme, trims]);

    const message = (who: string, color: string, text: any) => (
        <div className="ls-msg"><i style={{ background: color }} /><div><b style={{ color }}>{who}</b>{!mini && <time>1:24 PM</time>}<p>{text}</p></div></div>
    );
    const rail = <div className="ls-rail"><i className="ls-home"><Motif name={theme.mark} size={17} /></i><i /><i data-here /><i />{!mini && <i />}</div>;

    let inside: any;
    if (section === "lists") inside = (
        <>
            {rail}
            <div className="ls-panel ls-list ls-wide">
                <small>Text channels</small>
                <span># welcome</span><span data-new># announcements<em>3</em></span><span data-on># general</span><span># pictures</span>
                <small>Voice channels</small>
                <span>Lounge</span><span className="ls-in"><i style={{ background: "var(--a)" }} />mira</span><span className="ls-in"><i style={{ background: "var(--b)" }} />sam</span>
            </div>
            <div className="ls-panel ls-list ls-wide">
                <small>Online</small>
                {([["mira", "--on-line", "Listening to music"], ["sam", "--idle", "Away"], ["kex", "--dnd", "Do not disturb"]] as const).map(([n, s, t], i) => <span key={n} className="ls-person"><i style={{ background: ["var(--a)", "var(--b)", "var(--c)"][i] }}><u style={{ background: `var(${s})` }} /></i><span>{n}<small>{t}</small></span></span>)}
            </div>
        </>
    );
    else if (section === "profile") inside = (
        <div className="ls-panel ls-profile">
            <div className="ls-banner" />
            <i className="ls-face" />
            <b>mira</b><small>mira.moon · she/her</small>
            <p>sleepy most of the time ✧</p>
            <div className="ls-roles"><span><u style={{ background: "var(--a)" }} />Moderator</span><span><u style={{ background: "var(--b)" }} />Artist</span></div>
            <div className="ls-input">Message @mira</div>
        </div>
    );
    else if (section === "controls") inside = (
        <>
            <div className="ls-panel ls-controls">
                <div><button className="ls-button" tabIndex={-1}>Save changes</button><button className="ls-button ls-second" tabIndex={-1}>Cancel</button></div>
                <div className="ls-setting"><span>Show activity<small>Friends see what you play</small></span><i className="ls-switch" data-yes /></div>
                <div className="ls-setting"><span>Play sounds<small>For new messages</small></span><i className="ls-switch" /></div>
                <div className="ls-input">Search</div>
                <p>A <a>link</a>, a <mark>@mention</mark> and <code>some code</code></p>
            </div>
            <div className="ls-menu"><span>Profile</span><span data-on>Message</span><span>Add friend</span><hr /><span style={{ color: "var(--dnd)" }}>Block</span></div>
        </>
    );
    else inside = (
        <>
            {rail}
            {!mini && <div className="ls-panel ls-list"><small>Direct messages</small><span>Friends</span><span data-on>mira</span><span>sam</span><span data-new>kex<em>2</em></span></div>}
            <div className="ls-panel ls-chat">
                {top && <div style={{ position: "absolute", top: 0, left: 0, right: 0, ...top }} />}
                {message("mira", "var(--a)", mini ? "" : <>did you see the <a>new theme</a>?</>)}
                {message("you", "var(--b)", mini ? "" : "yes!! it looks so good")}
                {!mini && message("mira", "var(--a)", <><mark>@you</mark> use this one</>)}
                <div className="ls-input">{mini ? "" : "Message @mira"}</div>
            </div>
        </>
    );
    return <div className={`lunar-stage sel-s lunar-stage-${shape} ${mini ? "lunar-stage-mini" : ""}`} data-section={section} data-select={theme.select} style={look} aria-hidden="true">{inside}</div>;
}
